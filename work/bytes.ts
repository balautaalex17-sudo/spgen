import { packFrames } from "../src/lib/pose/format";
import { synthFrame } from "../src/lib/recording/synth";
let total = 0;
for (let i = 0; i < 50; i++) {
  const f = [synthFrame("singleLegSquat", i * 0.2, { noise: 0.003 }), synthFrame("singleLegSquat", i * 0.2 + 0.1, { noise: 0.003 })];
  total += new TextEncoder().encode(JSON.stringify({ t: "pose", id: "p-1733344", seq: i, d: packFrames(f) })).length;
}
console.log("avg bytes/msg", total / 50, "bytes/s at 5 msg/s", (total / 50) * 5);
