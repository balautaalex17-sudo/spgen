// The 3D scene behind the replay viewer: the "You" mannequin replays a
// recorded rep and the see-through "Coach" mannequin shows the same moment
// done well. Both are posed from landmarks by the same code, so the
// difference between them is the difference in form, not in the retargeting.
import * as THREE from "three";
import type { GLTF } from "three/addons/loaders/GLTFLoader.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { clone as cloneSkinned } from "three/addons/utils/SkeletonUtils.js";
import { P, type Fault, type Pt, type Side } from "@/lib/motion";
import { Rig, orientation, toThree } from "@/lib/retarget";
import {
  armsStraight,
  coachTime,
  frameAt,
  mirrorWorld,
  worldAt,
  type Exercise,
  type RecordedRep,
} from "@/lib/replay";

const BG = 0x0f0f11;
const FAULT = 0xff5a4f;

export type Take = {
  exercise: Exercise;
  user: RecordedRep;
  coach: RecordedRep;
  /** The coach clip stands on the right leg; mirrored for a left-leg rep. */
  mirror: boolean;
  /** Turns the recorded rep to face the way the coach faces. */
  orient: THREE.Quaternion;
  plant: Plant;
};

/** What stays put on the floor: the standing foot (squat) or both feet, and where. */
export type Plant = { exercise: Exercise; side: Side | null; anchor: THREE.Vector3 };

/** Bones whose joint is marked red while a fault is happening. */
function faultJoints(f: Fault, side: Side): string[] {
  const s = side === "left" ? "L" : "R";
  const o = side === "left" ? "R" : "L";
  switch (f) {
    case "knee-drift":
    case "knee-in":
    case "too-deep":
      return [`shin_${s}`];
    case "pelvis-drop":
      return [`thigh_${o}`];
    case "trunk-lean":
      return ["neck"];
    default:
      return ["thigh_L", "thigh_R"];
  }
}

export class ReplayStage {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene = new THREE.Scene();
  readonly camera = new THREE.PerspectiveCamera(30, 16 / 10, 0.05, 40);
  readonly controls: OrbitControls;
  private you: Rig;
  private coach: Rig;
  private markers: THREE.Mesh[] = [];
  private owned: { dispose(): void }[] = [];
  view: Exercise | null = null;

  constructor(canvas: HTMLCanvasElement, youModel: GLTF, coachModel: GLTF) {
    const r = new THREE.WebGLRenderer({ canvas, antialias: true });
    r.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFShadowMap;
    this.renderer = r;

    const scene = this.scene;
    scene.background = new THREE.Color(BG);
    scene.fog = new THREE.Fog(BG, 5, 12);
    scene.add(new THREE.HemisphereLight(0xffffff, 0x2a2a2e, 1.5));
    const key = new THREE.DirectionalLight(0xffffff, 2.4);
    key.position.set(2.5, 5, 3.5);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    Object.assign(key.shadow.camera, { left: -2.5, right: 2.5, top: 2.5, bottom: -2.5, near: 0.5, far: 14 });
    key.shadow.bias = -0.0005;
    key.shadow.normalBias = 0.02;
    scene.add(key);
    const fill = new THREE.DirectionalLight(0xffffff, 0.6);
    fill.position.set(-3, 2, 2);
    scene.add(fill);

    // Large enough that its edge is lost in the fog.
    const floorGeo = new THREE.CircleGeometry(20, 64);
    const floorMat = new THREE.MeshStandardMaterial({ color: 0x19191c, roughness: 1 });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);
    const grid = new THREE.GridHelper(7, 14, 0x2c2c31, 0x232327);
    grid.position.y = 0.001;
    scene.add(grid);
    this.owned.push(floorGeo, floorMat, grid.geometry, grid.material as THREE.Material);

    // You: solid, casts the only shadow.
    const you = cloneSkinned(youModel.scene);
    you.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) {
        o.castShadow = true;
        o.frustumCulled = false;
      }
    });

    // Coach: see-through. A depth-only copy is drawn first so only the
    // ghost's front surface shows, not its inside or its far limbs.
    const coach = cloneSkinned(coachModel.scene);
    const ghosts: THREE.SkinnedMesh[] = [];
    coach.traverse((o) => {
      if ((o as THREE.SkinnedMesh).isSkinnedMesh) ghosts.push(o as THREE.SkinnedMesh);
    });
    // Both are pushed back a hair so that where the two bodies coincide
    // (the planted foot) the solid "You" wins instead of flickering.
    const back = { polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 8 };
    const depthOnly = new THREE.MeshBasicMaterial({ colorWrite: false, ...back });
    this.owned.push(depthOnly);
    for (const m of ghosts) {
      for (const mat of Array.isArray(m.material) ? m.material : [m.material]) {
        Object.assign(mat, back, { transparent: true, depthWrite: false });
      }
      m.castShadow = false;
      m.frustumCulled = false;
      m.renderOrder = 2;
      const twin = new THREE.SkinnedMesh(m.geometry, depthOnly);
      twin.bind(m.skeleton, m.bindMatrix);
      twin.position.copy(m.position);
      twin.quaternion.copy(m.quaternion);
      twin.scale.copy(m.scale);
      twin.frustumCulled = false;
      twin.renderOrder = 1;
      m.parent?.add(twin);
    }

    this.you = new Rig(you);
    this.coach = new Rig(coach);
    scene.add(you, coach);
    you.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh) m.renderOrder = 0;
    });

    const markGeo = new THREE.SphereGeometry(0.05, 24, 16);
    const markMat = new THREE.MeshBasicMaterial({ color: FAULT, depthTest: false, transparent: true, opacity: 0.95 });
    this.owned.push(markGeo, markMat);
    for (let i = 0; i < 4; i++) {
      const m = new THREE.Mesh(markGeo, markMat);
      m.renderOrder = 10;
      m.visible = false;
      scene.add(m);
      this.markers.push(m);
    }

    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.enableDamping = true;
    this.controls.minDistance = 1.2;
    this.controls.maxDistance = 8;
    this.controls.maxPolarAngle = Math.PI / 2 - 0.03;
  }

  private coachWorld(coach: RecordedRep, t: number, mirror: boolean): Pt[] {
    const w = worldAt(coach, t);
    return mirror ? mirrorWorld(w) : w;
  }

  /**
   * The user frame to aim the body from: in the squat the one with the hips
   * furthest apart across the image (the clearest reading of the way the body
   * faces), in the plank the first with both hands on the floor.
   */
  private aimFrame(user: RecordedRep): Pt[] {
    const worlds = user.frames.map((f) => f.world);
    if (user.exercise === "taps") return worlds.find(armsStraight) ?? worlds[0];
    const apart = (w: Pt[]) => Math.abs(w[P.lHip].x - w[P.rHip].x);
    return worlds.reduce((a, b) => (apart(b) > apart(a) ? b : a));
  }

  /** The planted foot in the squat; both feet when no foot is lifted, and in the plank. */
  private anchorOf(rig: Rig, exercise: Exercise, side: Side | null): THREE.Vector3 {
    if (exercise === "squat" && side) return rig.joint(side === "left" ? "foot_L" : "foot_R");
    return rig.joint("foot_L").add(rig.joint("foot_R")).multiplyScalar(0.5);
  }

  /** Slides the rig along the floor so its anchor heads for plant.anchor (k = 1: all the way). */
  private place(rig: Rig, plant: Plant, k = 1) {
    const a = this.anchorOf(rig, plant.exercise, plant.side);
    rig.root.position.x += (plant.anchor.x - a.x) * k;
    rig.root.position.z += (plant.anchor.z - a.z) * k;
    rig.root.updateMatrixWorld(true);
  }

  /**
   * Where the anchor sits on the floor when the coach's hips are on the
   * origin in its first frame. Both mannequins keep their anchor there.
   */
  anchorTarget(coach: RecordedRep, exercise: Exercise, side: Side | null, mirror = false): THREE.Vector3 {
    this.coach.root.position.set(0, 0, 0);
    this.coach.pose(this.coachWorld(coach, 0, mirror));
    const a = this.anchorOf(this.coach, exercise, side);
    const h = this.coach.hipCentre();
    return new THREE.Vector3(a.x - h.x, 0, a.z - h.z);
  }

  /** k below 1 eases the slide along the floor (live view: no jump when the standing leg changes). */
  poseYou(world: Pt[], orient: THREE.Quaternion | undefined, plant: Plant, k = 1) {
    this.you.root.visible = true;
    this.you.pose(world, orient);
    this.place(this.you, plant, k);
  }

  hideYou() {
    this.you.root.visible = false;
    this.markFaults([], "right");
  }

  poseCoach(world: Pt[], plant: Plant) {
    this.coach.root.visible = true;
    this.coach.pose(world);
    this.place(this.coach, plant);
  }

  hideCoach() {
    this.coach.root.visible = false;
  }

  /** Red markers on the You joints at fault. `side`: standing leg (squat). */
  markFaults(faults: Fault[], side: Side) {
    const joints = [...new Set(faults.flatMap((f) => faultJoints(f, side)))];
    this.markers.forEach((m, i) => {
      m.visible = i < joints.length && this.you.root.visible;
      if (m.visible) this.you.joint(joints[i], m.position);
    });
  }

  /** Pairs a recorded rep with the matching coach rep and lines them up. */
  prepare(user: RecordedRep, coachReps: RecordedRep[]): Take {
    const same = coachReps.find((c) => c.side === user.side);
    const coach = same ?? coachReps[0];
    const mirror = !same;
    const orient = orientation(this.aimFrame(user), this.coachWorld(coach, 0, mirror), user.exercise);
    const side = user.exercise === "squat" ? user.side : null;
    const plant = { exercise: user.exercise, side, anchor: this.anchorTarget(coach, user.exercise, side, mirror) };
    return { exercise: user.exercise, user, coach, mirror, orient, plant };
  }

  /** Camera for the exercise, from the coach's first frame. */
  setView(exercise: Exercise, coach: RecordedRep, mirror = false) {
    const v = this.coachWorld(coach, 0, mirror).map(toThree);
    const up = new THREE.Vector3(0, 1, 0);
    const flat = (d: THREE.Vector3) => d.setY(0).normalize();
    const pos = new THREE.Vector3();
    const target = new THREE.Vector3();
    if (exercise === "squat") {
      const side = flat(v[23].clone().sub(v[24])); // right hip to left hip
      const facing = side.clone().cross(up);
      pos.copy(facing).multiplyScalar(3.6).addScaledVector(side, 1.2).setY(1.3);
      target.set(0, 0.82, 0);
    } else {
      const shoulders = v[11].clone().add(v[12]).multiplyScalar(0.5);
      const feet = v[27].clone().add(v[28]).multiplyScalar(0.5);
      const head = flat(shoulders.sub(feet));
      const side = head.clone().cross(up);
      pos.copy(head).multiplyScalar(2.3).addScaledVector(side, 1.7).setY(1.05);
      target.copy(head).multiplyScalar(0.1).setY(0.3);
    }
    this.camera.position.copy(pos);
    this.controls.target.copy(target);
    this.controls.update();
    this.view = exercise;
  }

  resize(w: number, h: number) {
    if (w < 1 || h < 1) return;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  /** Poses both mannequins at time t (seconds into the recorded rep). */
  show(take: Take, t: number, showCoach: boolean) {
    // Recorded squat frames already face the camera (RepRecorder turns misread ones back).
    this.poseYou(worldAt(take.user, t), take.orient, take.plant);
    if (showCoach) this.poseCoach(this.coachWorld(take.coach, coachTime(t, take.user, take.coach), take.mirror), take.plant);
    else this.hideCoach();
    this.markFaults(take.user.frames[frameAt(take.user, t)].faults, take.user.side);
  }

  render() {
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.controls.dispose();
    for (const o of this.owned) o.dispose();
    this.renderer.dispose();
  }
}
