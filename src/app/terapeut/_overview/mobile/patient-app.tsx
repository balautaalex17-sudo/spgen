"use client";

// /app picks its layout by width: phones (under 768 px) get MobileApp, everything wider the desktop stage.
// The server can't know the width, so nothing is drawn until the browser says which (one frame on the page colour).
import { useSyncExternalStore } from "react";
import { DemoSwitch } from "@/components/demo-switch";
import { DevPlanSwitcher } from "@/components/dev-plan-switcher";
import { PatientOverview } from "../overview";
import { T } from "../today/tokens";
import { MobileApp } from "./mobile-app";

const QUERY = "(max-width: 767px)";

function subscribe(cb: () => void) {
  const mq = window.matchMedia(QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

export function PatientApp() {
  const phone = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => null,
  );
  if (phone === null) return <div className="min-h-dvh" style={{ background: T.page }} />;
  return (
    <>
      {phone ? <MobileApp /> : <PatientOverview who="pacient" />}
      <DevPlanSwitcher />
      {phone && <DemoSwitch variant="float" />}
    </>
  );
}
