import type { Participant } from "livekit-client";
import type { MeetingRole } from "./meeting-api";

export const MEETING_ROLE_LABEL: Record<MeetingRole, string> = { trainer: "Kinetoterapeut", patient: "Pacient" };

/** The role the server signed into the participant's token (attributes.role). Clients cannot change it. */
export function participantRole(p: Participant): MeetingRole {
  return p.attributes?.role === "trainer" ? "trainer" : "patient";
}
