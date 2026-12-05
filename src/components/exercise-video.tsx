"use client";

import { useEffect, useRef, useState } from "react";
import type { ExerciseVideo } from "@/lib/data/exercise-videos";

/**
 * A YouTube demo clip through YouTube's own embedded player: muted, no controls, looping its
 * start-end segment (the player's own loop would restart at 0, so the segment end seeks back).
 * Under reduced motion it does not autoplay; the player shows its thumbnail and play button.
 */
export function ExerciseVideoPlayer({ video, label, className }: { video: ExerciseVideo; label: string; className?: string }) {
  const ref = useRef<HTMLIFrameElement>(null);
  const [src, setSrc] = useState<string | null>(null);

  // Built after mount: it needs the page's origin and the reduced-motion setting.
  useEffect(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const q = new URLSearchParams({
      autoplay: still ? "0" : "1",
      mute: "1",
      controls: "0",
      playsinline: "1",
      rel: "0",
      iv_load_policy: "3",
      disablekb: "1",
      cc_load_policy: "0",
      hl: "ro",
      start: String(video.start),
      end: String(video.end),
      enablejsapi: "1",
      origin: window.location.origin,
    });
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the URL depends on window, read once after mount
    setSrc(`https://www.youtube-nocookie.com/embed/${video.id}?${q}`);
  }, [video]);

  useEffect(() => {
    const send = (func: string, args: unknown[] = []) =>
      ref.current?.contentWindow?.postMessage(JSON.stringify({ event: "command", func, args }), "*");
    const onMessage = (e: MessageEvent) => {
      if (e.source !== ref.current?.contentWindow || typeof e.data !== "string") return;
      let msg: { event?: string; info?: { playerState?: number } };
      try {
        msg = JSON.parse(e.data);
      } catch {
        return;
      }
      // The clips' English captions would sit over the movement: drop them once the player is up.
      if (msg.event === "onReady" || (msg.event === "infoDelivery" && msg.info?.playerState === 1)) send("unloadModule", ["captions"]);
      // 0 = ended: back to the start of the segment.
      if (msg.event === "infoDelivery" && msg.info?.playerState === 0) {
        send("seekTo", [video.start, true]);
        send("playVideo");
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [video]);

  return (
    <div className={className}>
      {src && (
        <iframe
          ref={ref}
          src={src}
          title={label}
          allow="autoplay; encrypted-media; picture-in-picture"
          referrerPolicy="strict-origin-when-cross-origin"
          className="size-full border-0"
          onLoad={() => ref.current?.contentWindow?.postMessage(JSON.stringify({ event: "listening", id: video.id, channel: "widget" }), "*")}
        />
      )}
    </div>
  );
}
