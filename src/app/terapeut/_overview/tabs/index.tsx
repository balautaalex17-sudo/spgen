"use client";

// Tabs still drawn inside the old frame. Overview, Plan, Marketplace and Help are the copies in
// `../today/`; Meet is the only tab left here.
import type { View } from "../frame";
import type { OverviewModel } from "../model";
import { MeetTab } from "./meet";

export function TabView({ view, m }: { view: Exclude<View, "overview">; m: OverviewModel }) {
  return view === "meet" ? <MeetTab m={m} /> : null;
}
