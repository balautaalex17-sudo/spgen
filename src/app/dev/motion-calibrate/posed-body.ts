// The BodyParts3D 4.0 body (public/models/anatomy-male.glb) posed from 13 joint positions, so MediaPipe
// can be run on it doing an exercise. The model has no rig: joint centres come from its bones (femur,
// lower leg, humerus, forearm), the skin is split into rigid segments around them with a soft blend
// at the joints, and each segment is turned to follow the bone directions it is given (forward
// kinematics with the body's own bone lengths).
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";

/** synth.ts order: nose, shoulders L/R, elbows, wrists, hips, knees, ankles. x = person's left, y up, z forward. */
export type V3 = [number, number, number];

const v = (a: THREE.Vector3) => a.clone();
const avg = (pts: THREE.Vector3[]) => pts.reduce((s, p) => s.add(p), new THREE.Vector3()).multiplyScalar(1 / Math.max(1, pts.length));

/** World-space vertices of the first mesh named `name` (or a mesh under a node of that name). */
function points(root: THREE.Object3D, name: string): THREE.Vector3[] {
  let mesh: THREE.Mesh | null = null;
  root.traverse((o) => {
    if (mesh) return;
    const m = o as THREE.Mesh;
    if (m.isMesh && (o.name === name || o.parent?.name === name)) mesh = m;
  });
  if (!mesh) throw new Error(`no mesh ${name}`);
  const m = mesh as THREE.Mesh;
  const pos = m.geometry.getAttribute("position");
  const out: THREE.Vector3[] = [];
  for (let i = 0; i < pos.count; i += 3) out.push(new THREE.Vector3().fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld));
  return out;
}
const top = (p: THREE.Vector3[], d = 0.03) => {
  const y = Math.max(...p.map((q) => q.y));
  return avg(p.filter((q) => q.y > y - d));
};
const bottom = (p: THREE.Vector3[], d = 0.03) => {
  const y = Math.min(...p.map((q) => q.y));
  return avg(p.filter((q) => q.y < y + d));
};

type Seg = { id: number; a: THREE.Vector3; b: THREE.Vector3; r: number };
/** Segment ids: what moves together. */
const TRUNK = 0, THIGH_L = 1, SHANK_L = 2, THIGH_R = 3, SHANK_R = 4, UARM_L = 5, FARM_L = 6, UARM_R = 7, FARM_R = 8, HEAD = 9;

export class PosedBody {
  mesh: THREE.Mesh;
  /** Rest joints in our 13-point order, model space (metres, y up). */
  rest: THREE.Vector3[];
  /** Model axes: the person's left and forward. */
  left: THREE.Vector3;
  fwd: THREE.Vector3;
  private restPos: Float32Array;
  private seg: Uint8Array;
  private seg2: Uint8Array;
  private w1: Float32Array;
  private neck: THREE.Vector3;

  constructor(root: THREE.Object3D) {
    root.updateMatrixWorld(true);
    const femurL = points(root, "femur_l"), femurR = points(root, "femur_r");
    const legL = points(root, "lower_leg_l"), legR = points(root, "lower_leg_r");
    const humL = points(root, "humerus_l"), humR = points(root, "humerus_r");
    const armL = points(root, "forearm_l"), armR = points(root, "forearm_r");
    const footL = points(root, "foot_l");
    const skull = points(root, "skull");
    const down = new THREE.Vector3(0, -0.022, 0);
    const hipL = top(femurL).add(down), hipR = top(femurR).add(down);
    const kneeL = avg([bottom(femurL), top(legL)]), kneeR = avg([bottom(femurR), top(legR)]);
    const ankL = bottom(legL).add(new THREE.Vector3(0, 0.012, 0)), ankR = bottom(legR).add(new THREE.Vector3(0, 0.012, 0));
    const shL = top(humL).add(down), shR = top(humR).add(down);
    const elL = avg([bottom(humL), top(armL)]), elR = avg([bottom(humR), top(armR)]);
    const wrL = bottom(armL), wrR = bottom(armR);
    this.left = new THREE.Vector3().subVectors(hipL, hipR).setY(0).normalize();
    // Toes point forward of the ankle.
    const toeL = avg(footL);
    this.fwd = new THREE.Vector3().subVectors(toeL, ankL).setY(0).normalize();
    const headTop = top(skull);
    const nose = avg(skull.filter((p) => p.clone().sub(headTop).dot(this.fwd) > 0.07 && p.y < headTop.y - 0.1));
    this.rest = [nose, shL, shR, elL, elR, wrL, wrR, hipL, hipR, kneeL, kneeR, ankL, ankR];

    // The skin, copied into model space so it can be deformed directly.
    let skinMesh: THREE.Mesh | null = null;
    root.getObjectByName("skin")?.traverse((o) => {
      if (!skinMesh && (o as THREE.Mesh).isMesh) skinMesh = o as THREE.Mesh;
    });
    const sm = skinMesh as unknown as THREE.Mesh;
    const src = sm.geometry.getAttribute("position");
    const n = src.count;
    this.restPos = new Float32Array(n * 3);
    const p = new THREE.Vector3();
    for (let i = 0; i < n; i++) {
      p.fromBufferAttribute(src, i).applyMatrix4(sm.matrixWorld);
      this.restPos.set([p.x, p.y, p.z], i * 3);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(this.restPos.slice(), 3));
    if (sm.geometry.index) geo.setIndex(Array.from(sm.geometry.index.array as ArrayLike<number>));
    geo.computeVertexNormals();
    this.mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: "#c99a7d", roughness: 0.75 }));

    // Capsules around the bones; each skin vertex follows the nearest (radius-scaled), blended with the next.
    const hm = avg([hipL, hipR]), smid = avg([shL, shR]);
    this.neck = v(smid).add(new THREE.Vector3(0, 0.05, 0));
    const dirOf = (a: THREE.Vector3, b: THREE.Vector3) => new THREE.Vector3().subVectors(b, a).normalize();
    const segs: Seg[] = [
      { id: TRUNK, a: v(hm).add(new THREE.Vector3(0, -0.06, 0)), b: v(smid).add(new THREE.Vector3(0, 0.06, 0)), r: 0.16 },
      { id: HEAD, a: v(smid).add(new THREE.Vector3(0, 0.07, 0)), b: v(headTop), r: 0.1 },
      { id: THIGH_L, a: hipL, b: kneeL, r: 0.085 },
      { id: SHANK_L, a: kneeL, b: ankL, r: 0.06 },
      { id: SHANK_L, a: ankL, b: v(ankL).add(this.fwd.clone().multiplyScalar(0.16)).add(new THREE.Vector3(0, -0.05, 0)), r: 0.05 },
      { id: THIGH_R, a: hipR, b: kneeR, r: 0.085 },
      { id: SHANK_R, a: kneeR, b: ankR, r: 0.06 },
      { id: SHANK_R, a: ankR, b: v(ankR).add(this.fwd.clone().multiplyScalar(0.16)).add(new THREE.Vector3(0, -0.05, 0)), r: 0.05 },
      { id: UARM_L, a: shL, b: elL, r: 0.055 },
      { id: FARM_L, a: elL, b: wrL, r: 0.045 },
      { id: FARM_L, a: wrL, b: v(wrL).add(dirOf(elL, wrL).multiplyScalar(0.19)), r: 0.045 },
      { id: UARM_R, a: shR, b: elR, r: 0.055 },
      { id: FARM_R, a: elR, b: wrR, r: 0.045 },
      { id: FARM_R, a: wrR, b: v(wrR).add(dirOf(elR, wrR).multiplyScalar(0.19)), r: 0.045 },
    ];
    this.seg = new Uint8Array(n);
    this.seg2 = new Uint8Array(n);
    this.w1 = new Float32Array(n);
    const ab = new THREE.Vector3(), ap = new THREE.Vector3(), c = new THREE.Vector3();
    for (let i = 0; i < n; i++) {
      p.fromArray(this.restPos, i * 3);
      let b1 = 9e9, b2 = 9e9, s1 = 0, s2 = 0;
      for (const s of segs) {
        ab.subVectors(s.b, s.a);
        ap.subVectors(p, s.a);
        const t = Math.max(0, Math.min(1, ap.dot(ab) / ab.lengthSq()));
        const q = c.copy(s.a).addScaledVector(ab, t).distanceTo(p) / s.r;
        if (q < b1) {
          if (s.id !== s1) {
            b2 = b1;
            s2 = s1;
          }
          b1 = q;
          s1 = s.id;
        } else if (q < b2 && s.id !== s1) {
          b2 = q;
          s2 = s.id;
        }
      }
      this.seg[i] = s1;
      this.seg2[i] = s2;
      // Soft only where two segments are about as near (around a joint).
      this.w1[i] = Math.min(1, 0.5 + (b2 - b1) * 1.5);
    }
  }

  /** synth coordinates (x left, y up, z forward) → model space. */
  toModel([x, y, z]: V3) {
    return new THREE.Vector3().addScaledVector(this.left, x).add(new THREE.Vector3(0, y, 0)).addScaledVector(this.fwd, z);
  }

  /** Pose the skin from 13 synth points (only their directions and the pelvis position are used). */
  pose(pts: V3[]): THREE.Vector3[] {
    const T = pts.map((q) => this.toModel(q));
    const R0 = this.rest;
    // Trunk frame: the hips-to-shoulders line first (so a sideways lean is kept), then the hip axis.
    const frame = (hl: THREE.Vector3, hr: THREE.Vector3, sl: THREE.Vector3, sr: THREE.Vector3) => {
      const y = new THREE.Vector3().subVectors(avg([sl.clone(), sr.clone()]), avg([hl.clone(), hr.clone()])).normalize();
      const across = new THREE.Vector3().subVectors(hl, hr);
      const x = across.sub(y.clone().multiplyScalar(across.dot(y))).normalize();
      const z = new THREE.Vector3().crossVectors(x, y);
      return new THREE.Matrix4().makeBasis(x, y, z);
    };
    const F0 = frame(R0[7], R0[8], R0[1], R0[2]);
    const F1 = frame(T[7], T[8], T[1], T[2]);
    const qTrunk = new THREE.Quaternion().setFromRotationMatrix(F1.clone().multiply(F0.clone().transpose()));
    const hm0 = avg([R0[7].clone(), R0[8].clone()]);
    const hm1 = avg([T[7].clone(), T[8].clone()]);
    const xf: { q: THREE.Quaternion; p0: THREE.Vector3; p1: THREE.Vector3 }[] = [];
    xf[TRUNK] = { q: qTrunk, p0: hm0, p1: hm1 };
    const out: THREE.Vector3[] = new Array(13);
    const place = (i: number) => (out[i] = xf[TRUNK].p1.clone().add(R0[i].clone().sub(hm0).applyQuaternion(qTrunk)));
    [0, 1, 2, 7, 8].forEach(place);
    // Head: with the trunk, except lying down, where it stays flat on the mat instead of following the trunk under it.
    const yT = avg([T[1].clone(), T[2].clone()]).sub(hm1).normalize();
    let qHead = qTrunk;
    if (Math.abs(yT.y) < 0.6) {
      const flat = new THREE.Vector3(yT.x, 0, yT.z).normalize();
      const Tl = T[7].clone().setY(0), Tr = T[8].clone().setY(0), mid = Tl.clone().add(Tr).multiplyScalar(0.5);
      const Fh = frame(Tl, Tr, mid.clone().add(flat), mid.clone().add(flat));
      qHead = new THREE.Quaternion().setFromRotationMatrix(Fh.multiply(F0.clone().transpose()));
    }
    const neck1 = hm1.clone().add(this.neck.clone().sub(hm0).applyQuaternion(qTrunk));
    xf[HEAD] = { q: qHead, p0: this.neck, p1: neck1 };
    /** Child segment: turned from its parent's orientation onto the target bone direction. */
    const chain = (id: number, parentQ: THREE.Quaternion, j0: number, j1: number) => {
      const d0 = R0[j1].clone().sub(R0[j0]).normalize().applyQuaternion(parentQ);
      const d1 = T[j1].clone().sub(T[j0]).normalize();
      const q = new THREE.Quaternion().setFromUnitVectors(d0, d1).multiply(parentQ);
      xf[id] = { q, p0: R0[j0], p1: out[j0] };
      out[j1] = out[j0].clone().add(R0[j1].clone().sub(R0[j0]).applyQuaternion(q));
      return q;
    };
    chain(SHANK_L, chain(THIGH_L, qTrunk, 7, 9), 9, 11);
    chain(SHANK_R, chain(THIGH_R, qTrunk, 8, 10), 10, 12);
    chain(FARM_L, chain(UARM_L, qTrunk, 1, 3), 3, 5);
    chain(FARM_R, chain(UARM_R, qTrunk, 2, 4), 4, 6);

    const pos = this.mesh.geometry.getAttribute("position") as THREE.BufferAttribute;
    const a = new THREE.Vector3(), b = new THREE.Vector3(), r = new THREE.Vector3();
    for (let i = 0; i < this.seg.length; i++) {
      r.fromArray(this.restPos, i * 3);
      const t1 = xf[this.seg[i]], t2 = xf[this.seg2[i]];
      a.copy(r).sub(t1.p0).applyQuaternion(t1.q).add(t1.p1);
      const w = this.w1[i];
      if (w < 1) {
        b.copy(r).sub(t2.p0).applyQuaternion(t2.q).add(t2.p1);
        a.multiplyScalar(w).addScaledVector(b, 1 - w);
      }
      pos.setXYZ(i, a.x, a.y, a.z);
    }
    pos.needsUpdate = true;
    this.mesh.geometry.computeVertexNormals();
    this.mesh.geometry.computeBoundingBox();
    return out;
  }
}

export async function loadPosedBody(url = "/models/anatomy-male.glb"): Promise<PosedBody> {
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const gltf = await loader.loadAsync(url);
  return new PosedBody(gltf.scene);
}
