"use client";

import { useLocalParticipant } from "@livekit/components-react";
import { Track } from "livekit-client";

/**
 * The camera track this browser is already sending to the meeting, or undefined while the camera is off.
 * Hook for later work (MediaPipe pose): feed `mediaStreamTrack` (e.g. via `new MediaStream([track])` into a
 * <video>, or a MediaStreamTrackProcessor) instead of calling getUserMedia a second time.
 * Must be used inside <LiveKitRoom>.
 */
export function useLocalCamera() {
  const { cameraTrack, isCameraEnabled } = useLocalParticipant();
  const track = cameraTrack?.source === Track.Source.Camera ? cameraTrack.videoTrack : undefined;
  return { enabled: isCameraEnabled, track, mediaStreamTrack: track?.mediaStreamTrack };
}
