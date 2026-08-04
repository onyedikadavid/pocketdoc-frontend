# PocketDoc

AI-assisted telehealth platform — patient, doctor, and pharmacy portals in one Next.js 15 app.

This build covers all three portals from the PRD/screen breakdown at working-prototype
depth: full navigation, mock data wired through real component state, a Prisma schema +
API routes structured for production, and a live proxy point for your own AI skin
classifier. It has **not** been run or built in this environment (no network access here),
so run through the steps below locally before you ship it.

## Stack

- Next.js 15 (App Router) + React 19 + TypeScript
- Tailwind CSS
- Framer Motion, Lucide icons
- Prisma + PostgreSQL
- API routes ready for your FastAPI/Flask AI model, Cloudinary/S3, Agora/Daily, Socket.io

## 1. Install

```bash
cd pocketdoc
npm install
```

## 2. Environment variables

Copy `.env.example` to `.env` and fill in:

```bash
cp .env.example .env
```

- `DATABASE_URL` — your PostgreSQL connection string
- `AI_MODEL_API_URL` — **this is the important one for you.** Point it at your deployed
  Python model service (FastAPI/Flask serving EfficientNetB0). The scanner screen posts
  to `/api/scan`, which proxies straight to this URL. See the contract documented in
  `src/app/api/scan/route.ts` — it expects:
  ```
  POST { image: "<base64>" }
  -> { predictions: [{ label, confidence }], triageLevel: "low" | "moderate" | "urgent" }
  ```
  If your model's request/response shape differs, adjust that one file.

## 3. Database

```bash
npx prisma migrate dev --name init
npx prisma generate
```

This creates all tables from `prisma/schema.prisma`: users, patient/doctor/pharmacy
profiles, scans, appointments, consultations, prescriptions, lab orders, orders, and
medical documents.

The `/api/doctors`, `/api/appointments`, `/api/prescriptions`, and `/api/orders` routes
are already wired to Prisma. The UI itself currently reads from
`src/lib/mock-data.ts` so you can see every screen fully populated before your database
has real rows — swap those imports for `fetch` calls to the API routes as you connect
real data.

## 4. Run

```bash
npm run dev
```

Visit `http://localhost:3000`.

## What's real vs. stubbed

| Feature | Status |
|---|---|
| All screens/navigation across Patient, Doctor, Pharmacy portals | Built, functional |
| AI Skin Scanner UI (upload, guidelines, processing, results) | Built, functional |
| AI Skin Scanner backend | Proxies to **your** `AI_MODEL_API_URL` — connect your model |
| Prisma schema | Complete, matches PRD entities |
| Doctor/appointment/prescription/order API routes | Written against Prisma, need a live `DATABASE_URL` |
| Auth (login/signup/role selection) | UI complete; forms currently redirect on submit — wire up real auth (NextAuth, Clerk, or your own) before going live |
| Video calls | UI/controls built; not wired to Agora/Daily — swap the placeholder video tiles in `src/app/patient/consultation/[id]/page.tsx` and `src/app/doctor/consultation/[id]/page.tsx` for the real SDK |
| Chat | UI built with local state; wire to Socket.io for real-time delivery |
| Payments | Checkout UI built; no real payment processor connected |
| Image storage | Scans currently preview from local file reads; connect Cloudinary/S3 for persistence |

## Structure

```
src/
  app/
    page.tsx                     # Landing page
    auth/role, login, signup     # Auth & role selection
    patient/                     # Dashboard, scanner, doctors, consultation, pharmacy, records
    doctor/                      # Dashboard, consultation workspace
    pharmacy/                    # Dashboard (queue, fulfillment, dispatch)
    api/                         # scan, doctors, appointments, prescriptions, orders
  components/
    ui/                          # Button, Card, Badge, Container
    layout/                      # Portal shells (patient/doctor/pharmacy nav)
    marketing/                   # Landing page navbar
    auth/                        # Photo-background auth layout
  lib/                           # prisma client, mock data, utils
  types/                         # Shared TypeScript types
prisma/schema.prisma
```

## Design system

- **Primary**: deep pine teal (`pine-700` `#12463C`) — trust, clinical calm
- **Accent**: coral (`coral-500` `#F2634B`) — primary CTAs, urgency
- **AI/tech accent**: indigo (`indigo-500` `#4F46E5`) — scanner, AI-specific UI
- **Doctor/Pharmacy portals**: deep navy (`navy-900` `#0B1F2A`) for a professional,
  focused workspace feel
- **Type**: Fraunces (display) + Inter (UI) + IBM Plex Mono (data/confidence scores)
