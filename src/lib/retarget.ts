// Poses the mannequin rig (public/models/mannequin-*.glb, built by
// blender/mannequin.py) from MediaPipe world landmarks. Each bone is turned
// so it points from one landmark to the next; bone lengths stay the rig's
// own, then the body is set down so its lowest point touches the floor.
import { Bone, Matrix4, Object3D, Quaternion, Vector3 } from "three";
import { P, type Pt } from "./motion.ts"; // explicit extension so Node can run it in tests

/** MediaPipe world (x to the person's left, y down, z away from the camera) to three.js (y up, z towards the viewer). */
export const toThree = (p: Pt) => new Vector3(p.x, -p.y, -p.z);

const mid = (a: Vector3, b: Vector3) => a.clone().add(b).multiplyScalar(0.5);
const span = (from: (v: Vector3[]) => Vector3, to: (v: Vector3[]) => Vector3) => (v: Vector3[]) =>
  to(v).sub(from(v));
const at = (i: number) => (v: Vector3[]) => v[i].clone();
const shoulders = (v: Vector3[]) => mid(v[P.lShoulder], v[P.rShoulder]);
const hips = (v: Vector3[]) => mid(v[P.lHip], v[P.rHip]);
const ears = (v: Vector3[]) => mid(v[7], v[8]);

/** Bone -> the landmark direction it should point along. Bones not listed follow their parent. */
const AIM: Record<string, (v: Vector3[]) => Vector3> = {
  spine: span(hips, shoulders),
  neck: span(shoulders, ears),
  head: span(shoulders, ears),
  upperarm_L: span(at(P.lShoulder), at(P.lElbow)),
  forearm_L: span(at(P.lElbow), at(P.lWrist)),
  hand_L: span(at(P.lWrist), (v) => mid(v[P.lIndex], v[17])),
  upperarm_R: span(at(P.rShoulder), at(P.rElbow)),
  forearm_R: span(at(P.rElbow), at(P.rWrist)),
  hand_R: span(at(P.rWrist), (v) => mid(v[P.rIndex], v[18])),
  thigh_L: span(at(P.lHip), at(P.lKnee)),
  shin_L: span(at(P.lKnee), at(P.lAnkle)),
  foot_L: span(at(P.lAnkle), at(P.lFoot)),
  thigh_R: span(at(P.rHip), at(P.rKnee)),
  shin_R: span(at(P.rKnee), at(P.rAnkle)),
  foot_R: span(at(P.rAnkle), at(P.rFoot)),
};

const UP = new Vector3(0, 1, 0);

/** Which way the body points, as an angle around the vertical axis. */
function heading(v: Vector3[], exercise: "squat" | "taps"): number {
  const d =
    exercise === "squat"
      ? v[P.lHip].clone().sub(v[P.rHip]) // facing: the hip line
      : shoulders(v).sub(mid(v[P.lAnkle], v[P.rAnkle])); // plank: feet to shoulders
  return Math.atan2(d.x, d.z);
}

/** Upward normal of the plane through both wrists and the toes (the floor, in a plank). */
function plankFloor(v: Vector3[]): Vector3 | null {
  const lw = v[P.lWrist];
  const n = new Vector3().subVectors(v[P.rWrist], lw).cross(mid(v[P.lFoot], v[P.rFoot]).sub(lw));
  if (n.lengthSq() < 1e-8) return null;
  n.normalize();
  if (n.y < 0) n.negate();
  return n.y > 0.7 ? n : null;
}

/**
 * Rotation for a recorded rep so it faces the same way as `like` (a coach
 * frame). MediaPipe's axes follow the camera, so a camera set at an angle
 * turns the whole body. For the plank it also tilts the hands-and-toes
 * plane to match the coach's, which undoes a camera looking down.
 */
export function orientation(world: Pt[], like: Pt[], exercise: "squat" | "taps"): Quaternion {
  const v = world.map(toThree);
  const lk = like.map(toThree);
  const level = new Quaternion();
  if (exercise === "taps") {
    const n = plankFloor(v);
    const target = plankFloor(lk);
    if (n && target) level.setFromUnitVectors(n, target);
  }
  const lv = v.map((p) => p.clone().applyQuaternion(level));
  const yaw = heading(lk, exercise) - heading(lv, exercise);
  return new Quaternion().setFromAxisAngle(UP, yaw).multiply(level);
}

// Points on the mesh surface that can touch the floor, in the rig's rest pose
// (three.js metres, feet on y = 0), with the radius of the part around them.
const CONTACTS: [bone: string, pos: [number, number, number], radius: number][] = [];
for (const [s, x] of [["L", 1], ["R", -1]] as const) {
  CONTACTS.push(
    [`foot_${s}`, [0.1 * x, 0, -0.055], 0], // heel
    [`foot_${s}`, [0.1 * x, 0, 0.15], 0], // ball of the foot
    [`foot_${s}`, [0.1 * x, 0.036, 0.168], 0], // tip of the toes
    [`hand_${s}`, [0.24 * x, 0.89, 0], 0.023], // wrist ball
    [`hand_${s}`, [0.245 * x, 0.8, 0], 0.02], // palm
    [`shin_${s}`, [0.1 * x, 0.5, 0], 0.048], // knee
  );
}

export class Rig {
  root: Object3D;
  bones: Bone[];
  byName = new Map<string, Bone>();
  restQ = new Map<Bone, Quaternion>();
  restPos = new Map<Bone, Vector3>();
  hipsRestWorld = new Quaternion();
  contacts: { obj: Object3D; r: number }[] = [];

  private parentQ = new Quaternion();
  private worldQ = new Quaternion();
  private tmpV = new Vector3();
  private tmpS = new Vector3();
  private up = new Vector3(0, 1, 0);

  /** `root` is the loaded GLB scene; its skinned mesh's skeleton is used. */
  constructor(root: Object3D) {
    this.root = root;
    let bones: Bone[] = [];
    root.traverse((o) => {
      const sk = (o as { skeleton?: { bones: Bone[] } }).skeleton;
      if (sk && bones.length === 0) bones = sk.bones;
    });
    if (!bones.length) throw new Error("No skeleton in the mannequin model.");
    const depth = (b: Object3D) => {
      let d = 0;
      for (let p = b.parent; p; p = p.parent) d++;
      return d;
    };
    this.bones = [...bones].sort((a, b) => depth(a) - depth(b));
    for (const b of this.bones) {
      this.byName.set(b.name, b);
      this.restQ.set(b, b.quaternion.clone());
      this.restPos.set(b, b.position.clone());
    }
    root.updateMatrixWorld(true);
    this.bone("hips").getWorldQuaternion(this.hipsRestWorld);
    for (const [name, pos, r] of CONTACTS) {
      const bone = this.bone(name);
      const obj = new Object3D();
      obj.position.copy(bone.worldToLocal(root.localToWorld(new Vector3(...pos))));
      bone.add(obj);
      this.contacts.push({ obj, r });
    }
  }

  bone(name: string): Bone {
    const b = this.byName.get(name);
    if (!b) throw new Error(`Bone ${name} missing from the mannequin model.`);
    return b;
  }

  rest() {
    for (const b of this.bones) {
      b.quaternion.copy(this.restQ.get(b)!);
      b.position.copy(this.restPos.get(b)!);
    }
    this.root.updateMatrixWorld(true);
  }

  /** World rotation of `o`'s parent, read from its current matrix. */
  private parentWorld(o: Object3D, out: Quaternion) {
    if (o.parent) o.parent.matrixWorld.decompose(this.tmpV, out, this.tmpS);
    else out.identity();
    return out;
  }

  /**
   * Pose the rig from MediaPipe world landmarks, feet (or hands, in a plank)
   * on the floor. `orient` turns the landmarks first (see orientation()).
   */
  pose(world: Pt[], orient?: Quaternion) {
    const v = world.map(toThree);
    if (orient) for (const p of v) p.applyQuaternion(orient);
    this.root.updateMatrixWorld(true);

    // Pelvis: left-right from the hips, up from the hips to the shoulders.
    const hipsBone = this.bone("hips");
    const x = v[P.lHip].clone().sub(v[P.rHip]).normalize();
    const y = shoulders(v).sub(hips(v));
    y.sub(x.clone().multiplyScalar(y.dot(x))).normalize();
    const z = new Vector3().crossVectors(x, y);
    const basis = new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(x, y, z));
    this.worldQ.copy(basis).multiply(this.hipsRestWorld);
    hipsBone.quaternion.copy(this.parentWorld(hipsBone, this.parentQ).invert().multiply(this.worldQ));
    hipsBone.position.copy(this.restPos.get(hipsBone)!);
    hipsBone.updateWorldMatrix(false, false);

    // Every other bone: start from its rest rotation under the posed parent,
    // then swing its axis (local +Y runs along the bone) onto the target.
    const cur = new Vector3();
    const swing = new Quaternion();
    for (const b of this.bones) {
      if (b === hipsBone) continue;
      const restQ = this.restQ.get(b)!;
      const aim = AIM[b.name];
      this.parentWorld(b, this.parentQ);
      if (!aim) {
        b.quaternion.copy(restQ);
      } else {
        const want = aim(v);
        if (want.lengthSq() < 1e-10) {
          b.quaternion.copy(restQ);
        } else {
          this.worldQ.copy(this.parentQ).multiply(restQ);
          cur.copy(this.up).applyQuaternion(this.worldQ);
          swing.setFromUnitVectors(cur, want.normalize());
          this.worldQ.premultiply(swing);
          b.quaternion.copy(this.parentQ.invert().multiply(this.worldQ));
        }
      }
      b.updateWorldMatrix(false, false);
    }

    this.ground();
  }

  /** Lowest contact point onto y = 0 (moves the hips bone up or down). */
  ground() {
    this.root.updateMatrixWorld(true);
    let low = Infinity;
    const p = new Vector3();
    for (const c of this.contacts) low = Math.min(low, c.obj.getWorldPosition(p).y - c.r);
    const hipsBone = this.bone("hips");
    // The hips' parent is the rig node: unscaled and unrotated, so world y = local y.
    hipsBone.position.y -= low;
    this.root.updateMatrixWorld(true);
  }

  /** World position of the hip centre (between the two hip joints). */
  hipCentre(out = new Vector3()) {
    const a = this.bone("thigh_L").getWorldPosition(new Vector3());
    const b = this.bone("thigh_R").getWorldPosition(new Vector3());
    return out.copy(a).add(b).multiplyScalar(0.5);
  }

  /** World position of a bone's joint (its head). */
  joint(name: string, out = new Vector3()) {
    return this.bone(name).getWorldPosition(out);
  }
}
