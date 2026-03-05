# Patient Visit Tracker – Frontend

React (Next.js 16) UI for scheduling and viewing patient visits.

## Setup

1. **Backend** must be running (see `../backend/README.md`). When running locally, start the backend on port **3001** so the frontend (port 3000) can proxy API requests:

   ```bash
   cd ../backend && PORT=3001 npm run dev
   ```

2. **Frontend**

   ```bash
   npm install
   cp .env.example .env.local   # optional: set NEXT_PUBLIC_API_URL if needed
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

## Features

- **Upcoming** – View upcoming and recent appointments.
- **Schedule visit** – Book a visit (clinician, patient, date, time, notes).
- **Clinicians** – List and add clinicians.
- **Patients** – List and add patients.
- **All visits** – Table of all visits with filters by clinician and patient.

## Tech

- Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4.
