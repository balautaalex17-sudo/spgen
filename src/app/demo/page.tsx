import type { Metadata } from "next";
import DemoClient from "./DemoClient";

export const metadata: Metadata = {
  title: "Motion tracking demo · spgen",
  description: "Live skeleton tracking for two kinetotherapy exercises.",
};

export default function DemoPage() {
  return <DemoClient />;
}
