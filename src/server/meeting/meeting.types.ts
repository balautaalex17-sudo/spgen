/** How a participant shows up in a meeting. Derived on the server from public.profiles.role, never from the client. */
export const MEETING_ROLES = ["trainer", "patient"] as const;
export type MeetingRole = (typeof MEETING_ROLES)[number];

/** What POST /api/meeting/token returns: everything the browser needs to connect to LiveKit. */
export type MeetingJoin = {
  /** LiveKit Cloud websocket URL (wss://…). Public. */
  serverUrl: string;
  /** Short-lived JWT for this user and this room only. */
  token: string;
  room: string;
  /** The Supabase user id, used as the LiveKit identity. */
  identity: string;
  name: string;
  role: MeetingRole;
};
