# PKS Portal — Frontend (`pks-app`)

> **Academic Project Notice:** Built as part of a full-stack university exam project for the B.Sc. Web Development program at **SRH University Berlin**. This application is intended for local demonstration and evaluation and is **not deployed in production**.

A React + TypeScript web application for conducting and reviewing Parkinson's disease clinical study sessions. Experimenters can authenticate, onboard participants with consent capture, guide briefing/debriefing scripts, trigger exercise recordings, and inspect synchronized multi-channel sensor signal visualizations.

**Related Repository:** [pks-backend](https://github.com/chilapho/pks-backend) (NestJS authentication service & API gateway)

---

## Key Features

- **Guided 4-Step Experiment Workflow:** `Profile & Consent` → `Briefing` → `Exercise Recording` → `Debriefing`, with step progress tracking and unsaved-data confirmation guards.
- **Experiment Management:** Filterable, paginated experiment directory (patient number, age calculated from DOB, gender, participant status, creation date) backed by SWR caching and periodic revalidation.
- **Multi-Channel Signal Visualization:** Interactive Recharts visualizations for **Mouth Opening** (vertical/horizontal), **Sound Pressure** (`Pa`/`dB`), **Foot Speed** (`cm/s`), and **Step Lengths** (`cm`), featuring synchronized charts, brush zoom, and toggleable Average/Median reference lines.
- **Session Control:** Start, stop, restart, and annotate individual exercises while polling the backend until processed signal data is ready.

---

## Tech Stack

- **Framework & Build:** React 18, TypeScript (`strict` mode), Vite 5
- **Routing & Data Fetching:** Wouter, SWR
- **Data Visualization & Icons:** Recharts, Lucide React
- **Styling:** CSS3 with custom design tokens (`src/index.css`) and responsive breakpoints

---

## Architecture Overview

```text
[ pks-app (React/Vite :5173) ]
             │
             ▼ HTTP / REST
[ pks-backend (NestJS :3000) ]  ──▶  Local auth (/auth/login) & user store
             │
             ▼ Proxy (/experiments, /exercises)
[ Downstream Sensor & Experiment Service (:8080) ]
```

---

## Project Structure

```text
pks-app/
├── src/
│   ├── components/                # Reusable UI & visualization components
│   │   ├── Button/
│   │   ├── ConfirmModal/
│   │   ├── ExperimentFooter/
│   │   ├── FormField/
│   │   ├── Header/
│   │   ├── InfoField/
│   │   ├── KebabMenu/
│   │   ├── ParticipantProfileCard/
│   │   ├── ProgressBar/
│   │   ├── ScriptPanel/
│   │   ├── SearchableSelect/
│   │   ├── SignalChart/           # Recharts wrapper (sync, brush, avg/median lines)
│   │   ├── SkeletonLoader/
│   │   ├── StatusBadge/
│   │   └── SurfaceCard/
│   ├── lib/
│   │   ├── api.ts                 # API base URL and SWR JSON fetcher
│   │   └── types.ts               # TypeScript contracts derived from OpenAPI spec
│   ├── pages/
│   │   ├── Briefing/              # Study briefing script
│   │   ├── Debriefing/            # Summary & final save
│   │   ├── ExerciseDetail/        # Recorded signal analysis with reference lines
│   │   ├── Exercises/             # Exercise recording & polling view
│   │   ├── ExperimentDetail/      # Single experiment overview
│   │   ├── ExperimentList/        # Filterable, paginated experiment table
│   │   ├── Login/                 # Experimenter sign-in
│   │   └── ProfileConsent/        # Participant intake & consent form
│   ├── App.tsx                    # Routing, auth guard & experiment flow state
│   ├── App.css
│   ├── index.css                  # Design tokens & animations
│   ├── index.tsx
│   └── vite-env.d.ts
├── .env.example
├── index.html
├── package.json
└── vite.config.ts
```

---

## Getting Started (Local Development)

### Prerequisites
- **Node.js** v18+ and **npm** v9+
- Running [`pks-backend`](https://github.com/chilapho/pks-backend) at `http://localhost:3000`
- Running downstream experiment/sensor service at `http://localhost:8080` (required for `/experiments` and `/exercises` routes proxied by `pks-backend`)

### Environment Variables

Copy `.env.example` to `.env` if you need to override the backend API URL:

```bash
cp .env.example .env
```

| Variable | Default | Description |
| :--- | :--- | :--- |
| `VITE_API_BASE_URL` | `http://localhost:3000` | Base URL for `pks-backend` REST requests |

### Setup & Run

```bash
npm install
npm run dev
```

The app starts at `http://localhost:5173`.

### Demo Login Credentials (Local Exam Data)

| Role | Username | Password | Expected Behavior |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin` | `password` | Active account with full access |
| **Blocked User** | `blockeduser` | `password` | Rejected on protected backend routes by `BlockedGuard` |

### Available Scripts

```bash
npm run dev        # Start Vite dev server with HMR
npm run typecheck  # Run TypeScript type checking (tsc --noEmit)
npm run build      # Build production bundle into dist/
npm run preview    # Preview the built bundle locally
```

---

## Academic Scope & Known Limitations

- Built for local university exam evaluation; not hardened for clinical or production deployment.
- Exercise export (`ExerciseDetail`) is currently a UI placeholder.
