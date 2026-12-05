// Prints the measured values the motion-extra thresholds are tuned on. Run: node scripts/motion-extra.probe.mjs
import { angle3 } from "../src/lib/motion.ts";
import { synthPoints, MOTION_CAMERA } from "../src/lib/recording/synth.ts";

const world = (motion, t, opts) => {
  const cam = MOTION_CAMERA[motion];
  return synthPoints(motion, t, opts).map(([X, Y, Z]) => (cam.view === "fata" ? { x: X, y: -Y, z: -Z } : { x: Z, y: -Y, z: X }));
};
const range = (f, motion, opts, secs) => {
  let lo = Infinity, hi = -Infinity;
  for (let t = 0; t <= secs; t += 1 / 30) {
    const v = f(world(motion, t, opts));
    lo = Math.min(lo, v);
    hi = Math.max(hi, v);
  }
  return `${lo.toFixed(1)} .. ${hi.toFixed(1)}`;
};
// 13-point order: 1/2 shoulders, 7/8 hips, 9/10 knees, 11/12 ankles; right side is nearer in side views.
const bridge = (w) => angle3(w[2], w[8], w[10]);
const tkeR = (w) => 180 - angle3(w[8], w[10], w[12]);
const tkeL = (w) => 180 - angle3(w[7], w[9], w[11]);
const lean = (w) => {
  const sm = { y: (w[1].y + w[2].y) / 2, z: (w[1].z + w[2].z) / 2 };
  const hm = { y: (w[7].y + w[8].y) / 2, z: (w[7].z + w[8].z) / 2 };
  return Math.abs((Math.atan2(sm.z - hm.z, hm.y - sm.y) * 180) / Math.PI);
};
console.log("bridge good", range(bridge, "gluteBridge", { repSeconds: 3.5 }, 3.5));
console.log("bridge low ", range(bridge, "gluteBridge", { repSeconds: 3.5, flaws: { hipsLow: 1 } }, 3.5));
console.log("tke R good ", range(tkeR, "tke", { repSeconds: 3 }, 3));
console.log("tke R bent ", range(tkeR, "tke", { repSeconds: 3, flaws: { kneeBent: 1 } }, 3));
console.log("tke L      ", range(tkeL, "tke", { repSeconds: 3 }, 3));
console.log("tke lean   ", range(lean, "tke", { repSeconds: 3 }, 3), "flaw", range(lean, "tke", { repSeconds: 3, flaws: { trunk: 1 } }, 3));
