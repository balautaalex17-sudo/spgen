import "server-only";
import { AccessToken } from "livekit-server-sdk";
import type { MeetingRole } from "./meeting.types";

/**
 * LiveKit settings, read per call so a missing value is a clear 503 instead of a crash at import.
 * LIVEKIT_API_SECRET stays on the server: it is only used here, to sign tokens.
 */
export function livekitEnv(): { url: string; apiKey: string; apiSecret: string } | null {
  const url = process.env.LIVEKIT_URL;
  const apiKey = process.env.LIVEKIT_API_KEY;
  const apiSecret = process.env.LIVEKIT_API_SECRET;
  return url && apiKey && apiSecret ? { url, apiKey, apiSecret } : null;
}

const TOKEN_TTL = "2h";

/**
 * Signs a join token. Pure Web Crypto (jose), no Node APIs: checked under workerd (Cloudflare Workers) too.
 * The participant cannot change their own name, metadata or attributes, so the role shown to others is the one set here.
 */
export async function signJoinToken(
  env: { apiKey: string; apiSecret: string },
  p: { room: string; identity: string; name: string; role: MeetingRole },
): Promise<string> {
  const at = new AccessToken(env.apiKey, env.apiSecret, {
    identity: p.identity,
    name: p.name,
    ttl: TOKEN_TTL,
    attributes: { role: p.role },
    metadata: JSON.stringify({ role: p.role }),
  });
  at.addGrant({
    roomJoin: true,
    room: p.room,
    canPublish: true,
    canSubscribe: true,
    // Kept on for later: pose alerts will travel as LiveKit data messages.
    canPublishData: true,
    canUpdateOwnMetadata: false,
  });
  return at.toJwt();
}
