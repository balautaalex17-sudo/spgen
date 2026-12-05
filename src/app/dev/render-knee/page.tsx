"use client";

import dynamic from "next/dynamic";

const BoneRender = dynamic(() => import("./scene").then((m) => m.BoneRender), { ssr: false });

// Internal: renders the bones of each body zone on a transparent background. work/goal/render-bones.mjs
// captures them to public/renders/<zone>-bones.png for the patient screen's diagnosis card.
export default function Page() {
  return (
    <div className="flex gap-4 p-4" style={{ background: "transparent" }}>
      <BoneRender view="genunchi" />
      <BoneRender view="umar" />
      <BoneRender view="spate" />
      <BoneRender view="glezna" />
    </div>
  );
}
