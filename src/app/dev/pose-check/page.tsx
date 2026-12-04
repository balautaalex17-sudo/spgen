"use client";

import dynamic from "next/dynamic";

const PoseCheck = dynamic(() => import("./scene").then((m) => m.PoseCheck), { ssr: false });

export default function Page() {
  return <PoseCheck />;
}
