"use client";

// Placeholder used while a tab is being built: the panel and head card only.
import { Hammer } from "lucide-react";
import { HeadCard, Panel } from "../frame";

export function StubTab({ title, sub }: { title: string; sub: string }) {
  return (
    <>
      <Panel label={title} />
      <HeadCard line="în lucru" title={title} sub={sub} badge={{ icon: <Hammer className="size-5" strokeWidth={1.5} />, label: "În lucru" }} />
    </>
  );
}
