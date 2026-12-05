"use client";

// The five tabs besides Overview. Each owns the centre column (x 305-663) and the right panel
// (x 663-1536) between the top bar and the timeline; the frame around them stays the copied screen.
import type { View } from "../frame";
import type { OverviewModel } from "../model";
import { HelpTab } from "./help";
import { MarketplaceTab } from "./marketplace";
import { MeetTab } from "./meet";
import { PlanTab } from "./plan";
import { PreventionTab } from "./prevention";

export function TabView({ view, m }: { view: Exclude<View, "overview">; m: OverviewModel }) {
  switch (view) {
    case "plan":
      return <PlanTab m={m} />;
    case "marketplace":
      return <MarketplaceTab m={m} />;
    case "prevention":
      return <PreventionTab m={m} />;
    case "help":
      return <HelpTab m={m} />;
    case "meet":
      return <MeetTab m={m} />;
  }
}
