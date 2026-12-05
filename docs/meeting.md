# Video meetings (LiveKit)

A Google-Meet-style group call: one trainer and any number of patients in the same room, each signed in with their existing Supabase account. Open `/meeting/rehab-test-01`.

## How it works

```
browser ──POST /api/meeting/token { room }──▶ Next.js (meeting.controller → meeting.service)
                                               │ Supabase: who is signed in? profile name + role
                                               │ room allowed? signs a 2-hour LiveKit JWT (secret stays here)
browser ◀── { serverUrl, token, name, role } ──┘
browser ══ WebRTC audio/video ══▶ LiveKit Cloud  (media never touches our server)
```

- Identity = Supabase user id. Name and role come from `public.profiles`, are signed into the token (`name`, `attributes.role`), and the token forbids changing them (`canUpdateOwnMetadata: false`). Anything the client sends besides `room` is ignored.
- Access (hackathon rules, **not** production patient access): the user must be signed in and have a profile; the room must be in `MEETING_ROOMS` (default `rehab-test-01`); if `MEETING_ALLOWED_EMAILS` is set, only those emails.
- No new tables or migrations.

## Files

| File | Role |
| --- | --- |
| `src/server/meeting/meeting.types.ts` | `MeetingRole`, `MeetingJoin` |
| `src/server/meeting/livekit-token.ts` | Reads `LIVEKIT_*`, signs the join token |
| `src/server/meeting/meeting.service.ts` | Room/user checks; reuses `AuthRepository` + `ProfileRepository` |
| `src/server/meeting/meeting.controller.ts` | HTTP layer |
| `src/app/api/meeting/token/route.ts` | Re-exports the controller |
| `src/app/meeting/[room]/page.tsx` | Route (`rehab-test-01` prerendered, others on demand) |
| `src/app/meeting/[room]/_components/meeting-room.tsx` | Pre-join card, sign-in link, errors, `<LiveKitRoom>` |
| `src/app/meeting/[room]/_components/conference.tsx` | Grid, tiles, participant list, mic/camera/leave |
| `src/lib/meeting/meeting-api.ts` | Browser client for the token endpoint |
| `src/lib/meeting/roles.ts` | Role label from `participant.attributes.role` |
| `src/lib/meeting/use-local-camera.ts` | The camera track already being sent: the hook for MediaPipe later |
| `src/app/(auth)/_components/use-signed-in.ts` | *(modified)* after sign-in, goes back to `?next=/meeting/<room>` |

Dependencies: `livekit-client`, `@livekit/components-react`, `livekit-server-sdk`.

## Exercise supervision

The trainer picks the exercise in the header: **Genuflexiune pe un picior** (pistol squat), **Atingeri de umăr din plank** (shoulder taps), or **Fără supraveghere**. Every patient's browser then tracks its own camera with MediaPipe (the same model and scoring as `/demo`) and sends to the trainers only:

- its skeleton, about 12 times a second (lossy data message), drawn over the patient's video tile with the wrong joints in red;
- each finished rep or tap (reliable). A rep with a mistake flags the patient: red frame and note on the tile (what went wrong, which leg or hand, how many times), red name in the list, a count in the header and a short chime.

The trainer corrects the patient by voice, then presses the red **Corectat** button (on the tile or in the list) to lower the flag. The site never tells the patient what to fix; patients see the exercise, where to put the camera and their own skeleton. Messages are JSON on topic `supervise` (`src/lib/meeting/supervise.ts`); state and the patient's tracker are in `_components/supervision.tsx`. A too-shallow squat is not flagged. Limits are `/demo`'s (`SQUAT_LIMITS`, `TAP_LIMITS` in `src/lib/motion.ts`).

## Environment

```
LIVEKIT_URL=wss://<your-project>.livekit.cloud
LIVEKIT_API_KEY=API...
LIVEKIT_API_SECRET=...
MEETING_ROOMS=rehab-test-01          # optional
MEETING_ALLOWED_EMAILS=              # optional
```

None of these is `NEXT_PUBLIC_`; the browser receives the URL only inside the token response. Missing values make the endpoint answer 503 `meeting_not_configured`.

## LiveKit Cloud setup (once, for the whole team)

1. Sign in at https://cloud.livekit.io and create one project (e.g. `lobby`).
2. Project → **Settings → API keys** → **Create key**. Copy the API key and the secret (the secret is shown once).
3. Copy the project URL (`wss://<project>.livekit.cloud`) from the project's overview page.
4. Share the three values with the team privately (password manager / DM), never in git.

## Deployment (Cloudflare Workers)

The app deploys as a Cloudflare Worker with OpenNext: `npm run deploy`, full steps in [cloudflare.md](cloudflare.md). The `LIVEKIT_*` values come from `.env.local` at build time. Nothing else is needed for meetings: HTTPS makes camera/mic work, and media goes browser ↔ LiveKit Cloud directly.

- Token signing runs in `workerd` without extra flags (checked with `livekit-server-sdk` 2.20.1 and with the full app built by OpenNext).
- Quick alternative without deploying: `npm run build && npm run start`, then `cloudflared tunnel --url http://localhost:3000` (`brew install cloudflared`) and share the printed `https://….trycloudflare.com` link; it lives as long as both commands run. If you run `next dev` behind a tunnel, add `allowedDevOrigins: ['*.trycloudflare.com']` to `next.config.ts`.

## Testing with three computers

1. Accounts: one trainer and two patients (sign up at `/inregistrare`, choosing the type; or reuse existing ones). Each needs a confirmed email.
2. Each person opens `https://<app url>/meeting/rehab-test-01` (the workers.dev link, or a tunnel link), presses **Intră în cont** if signed out (it comes back to the meeting after sign-in), then **Intră în ședință** and allows camera + microphone.
3. Check: everyone sees and hears everyone; tiles and the right-hand list show real names, the trainer tagged *Kinetoterapeut*, others *Pacient*; the list updates when someone leaves (**Ieși**) and comes back (**Intră din nou**); mic/camera buttons toggle for others too.
4. One account = one seat: the same account joining from a second tab kicks the first one out (LiveKit duplicate identity), with a message.

## Local development

`npm run dev` and open http://localhost:3000/meeting/rehab-test-01. Either point `.env.local` at the shared LiveKit Cloud project (then you are in the same rooms as the deployed app, since both use the same Supabase and LiveKit), or run LiveKit locally:

```bash
brew install livekit
```

```bash
livekit-server --dev
```

with `LIVEKIT_URL=ws://localhost:7880`, `LIVEKIT_API_KEY=devkey`, `LIVEKIT_API_SECRET=secret`.

Several accounts on one machine: each needs its own cookie jar, so use `localhost`, `p1.localhost`, `p2.localhost` (all port 3000; Next dev accepts `*.localhost`, but blocks `127.0.0.1`), or separate browser profiles. Opening it from another device on the LAN over plain `http://192.168…` will not get camera access (not a secure context): use the tunnel.

## Later: MediaPipe and alerts

- `useLocalCamera()` (inside `<LiveKitRoom>`) returns the `MediaStreamTrack` already being sent; run Pose Landmarker on it instead of opening the camera twice.
- Alerts: tokens already allow data messages (`canPublishData`); use `useDataChannel` / `room.localParticipant.publishData` with a topic such as `pose-alert`.
- Put analysis in its own module (e.g. `src/lib/meeting/pose/`) and render it as an overlay inside `Tile`; nothing in the call itself needs to change.

## Known limitations

- Room access is a test allowlist, not per-patient authorization or scheduling.
- Verified: three accounts in one browser on a local LiveKit server (join, names/roles, list updates, leave/rejoin, access checks); and on 2026-12-05 two people on separate computers through a tunnel with LiveKit Cloud (trainer + patient, video both ways, names and roles right). Not yet verified: three or more devices at once, and calls through the deployed Worker URL.
- Behind strict firewalls LiveKit falls back to TURN/TLS, which LiveKit Cloud provides; a self-hosted server would need TURN configured.
