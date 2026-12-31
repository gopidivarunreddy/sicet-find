# SICET Find – Campus Lost, Found & ID Card Recovery Network

**Live Production App:** [https://sicet-find.web.app](https://sicet-find.web.app)

An offline-first Progressive Web App (PWA) built for **Sri Indu College of Engineering & Technology (SICET)**, Sheriguda, Ibrahimpatnam — designed to operate across a **50-acre campus with signal jammers and dead zones** on a strict **₹0 Firebase Spark Plan** budget.

---

## Problem Statement & Campus Solution

### The Problem at SICET
Students and faculty across the 50-acre SICET campus regularly misplace high-urgency academic essentials — College ID Cards before exams, Lab Records & Spiral Notebooks, Casio fx-991EX Scientific Calculators, Laptop Chargers, and Backpacks. Existing informal WhatsApp/noticeboard groups suffer from:
- **Signal Jammer Blackouts:** Exam halls and core academic blocks have heavy network jammers, causing standard web apps to spin endlessly or drop form submissions.
- **ID Card Privacy Risks:** Sharing raw photos of student ID cards exposes sensitive Roll Numbers, phone numbers, and home addresses publicly.
- **Unverified Handovers:** Anyone can falsely claim a found calculator or charger without ownership verification.
- **High Cloud Cost:** Storing uncompressed photos in paid cloud storage buckets or running Cloud Functions exceeds free-tier limits.

### The SICET Find Solution
- **Zero-Blocking Offline PWA:** Caches the full app shell, brand SVGs, and latest campus feed locally (`vite-plugin-pwa` + IndexedDB/localStorage) so the app opens in `<0.5s` inside jammer blocks, queues offline reports in a **Pending Sync Outbox**, and auto-syncs via `window.addEventListener('online', ...)` the moment signal returns.
- **Privacy-First ID Recovery:** Automatically applies a frosted privacy blur over ID card photos, masks Roll Numbers (`23E41A••••`) and phone numbers (`+91 ••••• 1223`) publicly, and extracts Roll Numbers via **Gemini Vision** (`gemini-2.0-flash`) when online.
- **Verified 4-Digit Handover OTP:** Owners answer the finder's verification question; once approved, a unique **4-digit Handover OTP** unlocks and must be entered by the finder/admin at in-person meetup to mark the item `Recovered`.

---

## Key Features

- **Dual-Theme Glassmorphism UI:** Instant top-bar toggle between **Midnight Crystal Glass** (dark obsidian with ambient orbs) and **Liquid Light Glass** (sun-readable outdoor campus mode).
- **Offline-First PWA & Jammer Outbox Auto-Sync:** Optimistic UI updates display offline Lost/Found submissions and claims immediately (`Queued Offline`), backed by dual-layer `IndexedDB` (`sicet-find-offline-db`) + `localStorage` persistence and automatic outbox draining on signal recovery.
- **Gemini Vision ID Card Scanner & Privacy Blur:** Extracts SICET Roll Numbers automatically from uploaded College ID cards when online with `VITE_GEMINI_API_KEY`, with seamless manual Roll Number entry offline or without an API key.
- **Weighted Smart Matching Engine:** 100% client-side matching across Lost vs. Found items weighted by **Category (30%)**, **Keywords / Exact Roll Number (30%)**, **SICET Campus Zone & Adjacent Zones (25%)**, and **Date Proximity (15%)**.
- **4-Digit Handover OTP & 5-Stage Recovery Timeline:** Tracks every report from `Reported → Matched → Claim Submitted → OTP Verified → Recovered`.
- **Read-Optimized ₹0 Firebase Spark Architecture:**
  - Zero Firebase Storage or Cloud Functions required.
  - Client-side HTML5 Canvas image compression (`maxWidth: 800px`, JPEG quality `0.65`, target `~40–100 KB`) stored cleanly without paid buckets.
  - Singleton `feedSummary/activeItems` document serving the latest 50 active items in **1 Firestore read**.
  - Firestore `persistentLocalCache` for multi-tab offline resilience.
- **Role-Based Admin & Moderation Dashboard:** Custom SVG analytics charts (Zone stacked bar, Category donut, Monthly Recovery area trend), Found/Lost report moderation, Claim & Smart Match inspection, User Role assignment (`student`, `faculty`, `admin`), and an immutable `adminLogs` Audit Trail.

---

## System Architecture

```mermaid
flowchart TD
    User["SICET Student / Faculty / Admin"] --> PWA["React 18 + TypeScript + Vite PWA (Midnight / Liquid Glass UI)"]
    PWA --> SW["vite-plugin-pwa Service Worker (Offline App Shell Cache)"]
    PWA --> Comp["HTML5 Canvas Compressor (<=800px JPEG, ~100 KB)"]
    Comp --> Scanner["Gemini Vision API (gemini-2.0-flash ID Roll No Extractor)"]
    Scanner --> Privacy["Privacy Mask & Frosted Blur Guard"]
    PWA --> Matcher["Weighted Smart Matching Engine (30% Cat / 30% Keywords / 25% Zone / 15% Date)"]
    PWA --> NetCheck{"Online / Signal Available?"}
    NetCheck -- "No (Signal Jammer / Dead Zone)" --> Outbox["IndexedDB + localStorage Pending Sync Outbox (Optimistic UI)"]
    Outbox -- "window 'online' event" --> Sync["Auto-Sync Engine"]
    NetCheck -- "Yes (Live Campus Sync)" --> Sync
    Sync --> Auth["Firebase Auth (Email/Password + Google Sign-In)"]
    Sync --> DB["Cloud Firestore (Spark Rs. 0 + persistentLocalCache)"]
    DB --> Summary["feedSummary/activeItems (1-Read Feed Cache)"]
    DB --> Rules["firestore.rules (RBAC, OTP Privacy & Immutable Audit Logs)"]
    PWA --> Hosting["Firebase Hosting (https://sicet-find.web.app)"]
```

---

## Tech Stack

| Layer | Technology | Purpose |
| --- | --- | --- |
| **Frontend** | React 18, TypeScript, React Router v6 | Type-safe SPA with role-aware workflows |
| **Styling & UI** | Tailwind CSS v3.4, Lucide Icons, Custom Local SVGs | Unified Midnight Crystal & Liquid Light Glass design system |
| **PWA & Offline** | `vite-plugin-pwa` (Workbox), IndexedDB, `localStorage` | `<0.5s` offline launch, Pending Sync Outbox, `online` auto-sync |
| **AI Scanner** | Gemini Vision REST (`gemini-2.0-flash`) | Automatic College ID Card Roll Number extraction |
| **Image Pipeline** | HTML5 Canvas API | Client-side JPEG compression (`<=800px`, `~100 KB`) |
| **Backend & Auth** | Firebase Authentication, Cloud Firestore (`STANDARD`) | Email/Password + Google Sign-In, RBAC rules, `1-read` feed summary |
| **Hosting** | Firebase Hosting (`sicet-find.web.app`) | Global CDN with SPA rewrites & immutable asset caching |

---

## Local Setup & Deployment

### 1. Clone & Install
```bash
git clone https://github.com/gopidivarunreddy/sicet-find.git
cd sicet-find
npm install
```

### 2. Configure Environment (Optional for Live Mode)
Copy `.env.example` to `.env` and fill in your Firebase Web App & Gemini API keys:
```bash
cp .env.example .env
```
> If `.env` is omitted or keys are empty, **SICET Find** automatically boots in **SICET Offline-Ready Demo Mode** pre-populated with realistic campus sample items and 1-click `Student`, `Faculty`, and `Admin` switchers.

### 3. Run Locally & Typecheck
```bash
npm run dev
npx tsc --noEmit
npm run build
```

### 4. Deploy to Firebase Hosting & Firestore
```bash
npx firebase-tools login
npx firebase-tools use sicet-find
npm run build && npx firebase-tools deploy --only hosting,firestore
```

---

## UI Screenshots

> Drop PNG/WebP captures into `docs/screenshots/` using the filenames below.

| Screen | Preview |
| --- | --- |
| **Landing Page (Midnight Crystal Glass)** | ![Landing Midnight Glass](docs/screenshots/landing-midnight.png) |
| **Landing Page (Liquid Light Glass – Sun-Readable)** | ![Landing Liquid Light Glass](docs/screenshots/landing-light.png) |
| **Frosted Auth Card (Email + Google Sign-In)** | ![Auth Screen](docs/screenshots/auth-glass.png) |
| **Found Reporting & AI ID Privacy Blur** | ![Found Report Form](docs/screenshots/report-found.png) |
| **Weighted Smart Match & 4-Digit Handover OTP** | ![Smart Match and OTP](docs/screenshots/smart-match-otp.png) |
| **Admin Overview, SVG Charts & Audit Trail** | ![Admin Dashboard](docs/screenshots/admin-dashboard.png) |
