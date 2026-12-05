"use client";

import dynamic from "next/dynamic";

const Calibrate = dynamic(() => import("./calibrate").then((m) => m.Calibrate), { ssr: false });

export default function Page() {
  return <Calibrate />;
}
