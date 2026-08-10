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

As of this build, the app is wired end-to-end to your Neon Postgres database — no more
mock data. Every read/write below is a real Prisma query.

| Feature | Status |
|---|---|
| Auth (signup/login/logout, role-gated middleware) | **Real.** Signed HTTP-only session cookie (`src/lib/session.ts`), scrypt password hashing (`src/lib/password.ts`), `src/middleware.ts` redirects unauthenticated/wrong-role visitors |
| Doctor discovery + profile + booking | **Real.** Reads live `DoctorProfile` rows; booking creates a real `Appointment` |
| Patient dashboard | **Real.** Upcoming appointment, recent scans, recent completed visits, active prescriptions — all live queries |
| AI Skin Scanner | **Real UI + persistence.** Proxies to **your** `AI_MODEL_API_URL`; each result is saved to the `Scan` table for the logged-in patient (image stored as a base64 data URI in the DB for now — swap for Cloudinary/S3 once wired) |
| Health records — Skin Log | **Real**, from the `Scan` table |
| Health records — Account Settings | **Real.** Editable age/gender/allergies/chronic conditions/emergency contact, saved via `/api/patient/profile` |
| Health records — Medical Documents | **Placeholder.** No file storage connected yet; UI shows the intended layout with sample rows |
| Patient onboarding | **Real.** Saves the medical profile via `/api/patient/profile` instead of just clicking through |
| Doctor dashboard | **Real.** Schedule, pending requests, monthly earnings, rating — all from live `Appointment`/`DoctorProfile` data |
| Doctor consultation workspace | **Real.** Loads the real patient (allergies, conditions, latest AI scan); the prescription builder writes a real `Prescription`, `LabOrder`(s), and `Consultation` row, and marks the appointment `COMPLETED` |
| Patient consultation workspace | **Real data, UI-only live parts.** Loads the real appointment/doctor; shows the real visit summary + prescription once the doctor completes it. Chat/video panes are still local-state UI (see below) |
| E-Pharmacy — Prescriptions / Checkout / Tracking | **Real.** Checkout creates a real `Order` from an active prescription (flat placeholder pricing — see `src/app/api/orders/route.ts`); tracking reads real order status |
| Pharmacy portal | **Real.** Single-pharmacy-network demo: any pharmacy account sees the full order board (`PENDING → PROCESSING → DISPATCHED`) and can advance status, which patients see reflected in their own tracking view |
| Video calls | UI/controls built; **not** wired to Agora/Daily — swap the placeholder video tiles in `src/components/patient/consultation-client.tsx` and `src/components/doctor/consultation-client.tsx` for the real SDK |
| Chat | UI built with local component state; **not** wired to Socket.io — messages don't persist or reach the other party in real time yet |
| Payments | Checkout UI built and creates a real order; **no real payment processor** is charging a card |
| Image storage | Scan photos are stored as base64 in Postgres as a stopgap; move to Cloudinary/S3 once those credentials are wired (`CLOUDINARY_*` are already in your `.env`, just unused) |

### Seeding demo data

Since doctor/pharmacy accounts have to sign up before they appear anywhere, run:

```bash
npx prisma db seed
```

This creates 4 demo doctors and 1 demo pharmacy (`Green Cross Pharmacy`) so `/patient/doctors`
and the pharmacy portal have something in them immediately. Demo login password for all of
them: `Doctor123!` — change it before this goes further than a demo.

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
