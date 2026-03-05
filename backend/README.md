# Patient Visit Tracker – Backend

Production-grade Node.js + TypeScript API for the Patient Visit Tracker.

## Structure

- **API**: Versioned under `/api/v1` and `/api/v2` (scaffold).
- **Database**: Prisma + PostgreSQL via local package `@patient-tracker/db` (see `../models`).

## Prerequisites

- Node.js >= 18
- PostgreSQL
- (Optional) PM2 for production

## Setup

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Database**

   In `../models` set `DATABASE_URL` (e.g. in `.env`), then:

   ```bash
   cd ../models && npm run generate && npm run migrate && cd ../backend
   ```

3. **Environment**

   Copy `.env.example` to `.env` and adjust.

## Scripts

| Command        | Description                |
|----------------|----------------------------|
| `npm run dev`  | Run with tsx watch         |
| `npm run build`| Build models + backend     |
| `npm start`    | Run built app              |
| `npm run lint` | ESLint                     |
| `npm run typecheck` | TypeScript check     |
| `npm run format:check` | Prettier check      |

## PM2

- **Dev**: `pm2 start ecosystem.config.cjs` (single instance).
- **Prod**: `NODE_ENV=production pm2 start ecosystem.config.cjs` (cluster, graceful shutdown).

## API

- **Health**: `GET /health`, `GET /health/live`
- **v1**:  
  - `POST /api/v1/clinicians`, `GET /api/v1/clinicians`  
  - `POST /api/v1/patients`, `GET /api/v1/patients`  
  - `POST /api/v1/visits`, `GET /api/v1/visits?clinicianId=&patientId=` (reverse chronological)

Responses follow the standard envelope (success/error with `correlationId`).

## Git / quality

- Husky: pre-commit (lint-staged), pre-push (typecheck).
- Commitlint: prefixes `feature:`, `fix:`, `patch:` only.
- cspell: commit message spell check.
