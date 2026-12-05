# Abonamente: Basic și Pro

Ideile pentru planurile de abonament, ce există deja în cod și cum s-ar putea lega de aplicația pacientului `/app` fără să-i schimbăm designul. Scris pe 2026-12-05.

## Ideea

După ce își creează contul, pacientul trece prin trei pași:

1. **Contul**: email, parolă, PIN primit pe email.
2. **Datele corporale** (`/date-corporale`): sex, vârstă, masă corporală, înălțime.
3. **Alege planul** (`/alege-plan`): Basic sau Pro.

### Basic (gratuit)

- Pacientul alege zona care îl deranjează: genunchi, umăr, spate sau gleznă.
- Aplicația îi dă **6 exerciții** pentru acea zonă.
- Fiecare exercițiu are o **animație** care arată cum se face corect.
- Are acces și la restul aplicației: marketplace etc.

### Pro (59 lei / lună)

Tot ce are Basic, plus:

- **Verificare cu camera (motion tracking)**: o fereastră mică apare când începe fiecare exercițiu. Camera numără repetările și spune pe loc ce trebuie corectat. Imaginea rămâne pe dispozitiv.
- **Diagnosticul medicului**: pacientul scrie diagnosticul primit la consult și primește **8 exerciții țintite** pentru recuperare, fiecare cu animație și verificare cu camera.
- **Ședințe live online cu un fizioterapeut**, care îi verifică progresul recuperării. Fiecare ședință costă în plus **69 lei**.

### În ambele planuri

- Marketplace-ul și restul aplicației.
- Din **profil**, pacientul poate **schimba** sau **anula** planul.

### Plata

Nu e implementată. Prețurile apar pe ecran, dar planul pornește fără plată, iar ecranele spun asta. Plata cu cardul (de exemplu Stripe) e un pas separat. Când va exista, scrierea în `subscriptions` trebuie mutată pe server, cu cheia de service. Acum pacientul își poate scrie singur rândul, prin RLS.

## Ce există deja în cod

| Ce | Unde |
|---|---|
| Prețuri, texte, ce include fiecare plan | `src/lib/plans.ts` |
| Tabelele `subscriptions` și `live_sessions` (RLS) | `supabase/migrations/20261205020000_plans_and_sessions.sql` |
| Backend (repository → service → controller) | `src/server/plans/` |
| API | `/api/plan` (GET, PUT), `/api/plan/cancel`, `/api/plan/diagnosis`, `/api/sessions` (GET, POST), `/api/sessions/cancel` |
| Starea planului în browser | `src/lib/use-plan.ts` (`usePlanState`, `useActivePlan`, `useIsPro`) |
| Pagina de alegere a planului | `src/app/alege-plan/`, cardurile în `src/components/plans/plan-picker.tsx` |
| Recunoașterea diagnosticului din text | `src/lib/data/diagnosis-match.ts` |
| Programele: 6 pe zonă (Basic), 8 pe diagnostic (Pro) | `PROGRAMS`, `PREVENTION_PROGRAM`, `DIAGNOSES` în `src/lib/data/catalog.ts` |
| Fereastra mică de motion tracking | `src/app/(pacient)/exercitiu/_components/tracking-window.tsx` |
| Ecranele vechi pentru pacienți, legate de plan | `/start` (tabul cu diagnosticul e doar Pro), `/exercitiu/[slug]` (camera e doar Pro), `/programari`, `/profil` |

Redirecționarea după login: `Account.redirectTo` trimite pacientul la primul pas care lipsește (date corporale → plan), apoi la `/program`.

## Legarea de `/app` (de făcut, fără schimbări de design)

`/app` e aplicația nouă a pacientului, cu taburile Overview, Plan, Marketplace, Prevention, Help și Meet. Planurile **nu** sunt legate de ea: designul ei rămâne cum l-au făcut colegii. Când se decide, legătura s-ar putea face așa:

- **Plan**: arată programul planului în locul pacientului demonstrativ (Pro: cele 8 ale diagnosticului, Basic: cele 6 ale zonei). Butonul „Începe cu camera” deschide `TrackingWindow` în Pro. Fereastra trebuie randată cu `createPortal` în `<body>`, altfel scena scalată a lui `/app` o scalează și pe ea. În Basic, butonul duce spre Pro.
- **Prevention**: e deja fluxul din Basic (zonă → 3 întrebări → exerciții). Zona aleasă ar deveni planul pacientului.
- **Meet**: Pro programează ședințe reale prin `/api/sessions`. În Basic apare un mesaj că ședințele sunt în Pro.
- **Meniul contului**: un link spre profil, unde planul se schimbă sau se anulează.
- După login, pacientul ar ajunge în `/app` în loc de `/program`.

O variantă a fost făcută și verificată în commitul `4577bf7`, apoi scoasă la cererea echipei, ca să nu se schimbe designul lui `/app`. Poate fi folosită ca punct de plecare.

## De pus în Supabase

Rulează în SQL Editor, în ordine:

1. `supabase/migrations/20261205010000_body_profiles.sql`
2. `supabase/migrations/20261205020000_plans_and_sessions.sql`
