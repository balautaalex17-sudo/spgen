// Data for the kineto (therapist) app. The group sessions and the demo clock live in src/lib/data/groups.ts, shared
// with the patient's Meet tab, so both sides show the same sessions; who booked a seat comes from /api/groups
// (src/lib/group-seats.ts). The schedule is sample data, labelled so on screen; the participants are real.
import { GROUP_NOW, GROUP_ROOM, GROUP_SESSIONS, NEXT_GROUP, type GroupSession } from "@/lib/data/groups";

export { ZONE_LABEL, isPast, startOf, type Person, type Zone } from "@/lib/data/groups";

/** The demo's clock: Saturday 5 December 2026, between the morning and the evening session. */
export const NOW = GROUP_NOW;
export const ROOM = GROUP_ROOM;

export type KinetoSession = GroupSession;
export const SESSIONS: KinetoSession[] = GROUP_SESSIONS;
/** The first session still ahead: today's 18:00 knee group. */
export const NEXT = NEXT_GROUP;
