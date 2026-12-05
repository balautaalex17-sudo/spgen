# Lobby (spgen)

Home physiotherapy with camera correction, built for PoliHack v.20. The patient follows a plan at home, the phone camera checks each rep, and the physiotherapist sees the patient's week.

- `/app`: the patient app (Overview, Plan, Marketplace, Meet, Help)
- `/terapeut`: the physiotherapist's view of one patient
- `/exercitiu/<slug>/camera`: an exercise with live pose correction (MediaPipe)
- `/autentificare`, `/inregistrare`: accounts (Supabase); after sign-up `/date-corporale`, `/alege-plan` (Basic or Pro) and `/start`
- `/profil`, `/programari`: the patient's plan and live sessions (Pro)
- `/meeting/<room>`: video meetings (LiveKit)

Patients, sessions and reviews shown are sample data and are labelled as such on screen.

## Run

```
npm install
npm run dev
```

Then open http://localhost:3000/app. Login needs `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in `.env.local` (see `.env.example`); the other screens work without them.

Stack: Next.js 16 (App Router), TypeScript, Tailwind 4, React Three Fiber, MediaPipe Tasks Vision, Supabase.

## Docs

- `DESIGN.md`: the look and where each screen's code lives
- `docs/design-taste.md`: design rules from picks and rejections
- `docs/refs/`: the pictures the patient screens copy
- `docs/research/`: hackathon, competitor and idea research
