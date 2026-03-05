# Patient Visit Tracker (Woundtech)

Full-stack app to track patient visits by clinicians: schedule appointments and view upcoming and past visits.

## Quick start

### 1. Database (PostgreSQL)

- Create a PostgreSQL database.
- Set `DATABASE_URL` in `backend/.env` (you can copy from `backend/.env.example`).

From the `backend/` folder:

```bash
cd backend
npm install
npm run db:generate   # Prisma client for the shared models package
npm run db:push       # or: npm run db:migrate
npm run db:seed       # mock patient data
```

### 2. Backend (API)

Run the API on **port 3001** so the frontend can proxy to it:

```bash
cd backend
PORT=3001 npm run dev
```

By default the backend exposes:

- `POST /api/v1/auth/register` – register a clinician (name, email, password)
- `POST /api/v1/auth/login` – clinician login, returns JWT
- `GET /api/v1/auth/me` – current clinician (requires `Authorization: Bearer <token>`)
- `GET/POST /api/v1/visits` and related endpoints – all scoped to the logged-in clinician

### 3. Frontend (UI)

```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:3000**.

First, go to `/auth` and register or log in as a clinician. After login you can use the tabs to:

- **Upcoming** – See upcoming and recent appointments for the logged-in clinician
- **Schedule visit** – Book a visit (select patient, pick date/time, address, notes)
- **Patients** – Add and list patients  
- **All visits** – Table of visits with patient filter and completion actions

## Structure

- `backend/` – Node.js + Express + TypeScript API (see `backend/README.md`)
- `frontend/` – Next.js 16 + React 19 + Tailwind (see `frontend/README.md`)
- `models/` – Prisma schema and DB package (see `models/README.md`)

## Env

- **models**: `DATABASE_URL` (PostgreSQL)
- **backend**: `PORT` (default 3000; use 3001 when running with frontend), `DATABASE_URL`, `JWT_SECRET`
- **frontend**: optional `NEXT_PUBLIC_API_URL` (default `http://localhost:3001` for rewrites)
