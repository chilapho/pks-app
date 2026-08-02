# PKS Portal (Frontend)

A web application designed for conducting, tracking, and analyzing Parkinson's research study sessions. It enables experimenters to manage participant profiles, record exercise data, visualize real-time biometric and motion signals, and manage experiment records.

---

## Project Structure

```text
pks-app/
├── public/                 # Static public assets
├── src/
│   ├── components/         # Reusable UI components
│   │   ├── Button/         # Styled button component
│   │   ├── ConfirmModal/   # Confirmation modal dialog
│   │   ├── ExperimentFooter/# Sticky footer navigation for experiment steps
│   │   ├── FormField/      # Form input & wrapper controls
│   │   ├── Header/         # Global application header & step progress bar
│   │   ├── InfoField/      # Key-value detail field display
│   │   ├── KebabMenu/      # Dropdown context menu
│   │   ├── ParticipantProfileCard/ # Reusable participant summary card
│   │   ├── ProgressBar/    # Experiment step wizard progress bar
│   │   ├── RealtimeGraph/  # Dynamic streaming signal chart
│   │   ├── SearchableSelect/# Custom searchable dropdown input
│   │   ├── SignalChart/    # Recharts data visualization wrapper
│   │   ├── SkeletonLoader/ # Loading state skeleton placeholders
│   │   └── StatusBadge/    # Status pill indicator
│   ├── lib/
│   │   ├── api.ts          # API base URL configuration & SWR fetcher
│   │   └── types.ts        # TypeScript data interfaces & types
│   ├── pages/              # Application views & route pages
│   │   ├── Briefing/       # Study briefing script page
│   │   ├── Debriefing/     # Study debriefing & save page
│   │   ├── ExerciseDetail/ # Detail view for a specific recorded exercise
│   │   ├── Exercises/      # Live exercise recording & signal view
│   │   ├── ExperimentDetail/# Detailed view of a past experiment
│   │   ├── ExperimentList/ # Filterable list of all experiments
│   │   ├── Login/          # User authentication page
│   │   └── ProfileConsent/ # Participant intake & data privacy consent
│   ├── App.tsx             # Main application layout, routing & state management
│   ├── App.css             # Shared global utility & layout styles
│   ├── index.css           # CSS design tokens, reset & keyframe animations
│   └── index.tsx           # React DOM root entry point
├── package.json            # Project dependencies & scripts
└── vite.config.ts          # Vite bundler configuration
```

---

## Frontend Login Credentials

To sign in to the application, start the backend server (`pks-backend` at `http://localhost:3000`) and use the following credentials on the login screen (`/login`):

| Role | Username | Password | Status | Access Level |
| :--- | :--- | :--- | :--- | :--- |
| **Admin** | `admin` | `password` | Active | Full access (Experiment creation, data entry, history) |
| **User** | `blockeduser` | `password` | Blocked | Restricted from logging in by backend auth guard |

---

## Getting Started

### Prerequisites
- **Node.js**: v18.0.0 or higher
- **npm**: v9.0.0 or higher
- **Backend API**: Ensure `pks-backend` is running on `http://localhost:3000`

### Installation

Install dependencies:
```bash
npm install
```

---

## Development & Production Commands

### Running in Development Mode
Start the Vite development server with Hot Module Replacement (HMR):
```bash
npm run dev
```
By default, the app runs at `http://localhost:5173`.

### Type Checking
Run the TypeScript type checker without emitting files:
```bash
npx tsc --noEmit
```

### Production Build
Compile TypeScript and build optimized static assets into the `dist/` folder:
```bash
npm run build
```

### Preview Production Build
Locally preview the production bundle generated in `dist/`:
```bash
npm run preview
```
