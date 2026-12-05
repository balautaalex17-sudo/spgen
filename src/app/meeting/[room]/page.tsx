import type { Metadata } from "next";
import { Suspense } from "react";
import { MeetingRoom } from "./_components/meeting-room";

export const metadata: Metadata = { title: "Ședință live · Lobby" };

/** The test room is prerendered; other room codes render on request. Access is checked by /api/meeting/token. */
export function generateStaticParams() {
  return [{ room: "rehab-test-01" }];
}

export default function Page({ params }: PageProps<"/meeting/[room]">) {
  return (
    <Suspense fallback={<div className="fixed inset-0 bg-[#f9f7f8]" aria-busy />}>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: { params: Promise<{ room: string }> }) {
  const { room } = await params;
  return <MeetingRoom room={decodeURIComponent(room).toLowerCase()} />;
}
