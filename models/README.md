# @patient-tracker/db

Reusable database package for Patient Visit Tracker. Uses Prisma with PostgreSQL.

## Setup

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Configure database**

   Create a `.env` in this folder (or set `DATABASE_URL` in the app that consumes this package):

   ```env
   DATABASE_URL="postgresql://user:password@localhost:5432/patient_tracker?schema=public"
   ```

3. **Generate Prisma client**

   ```bash
   npm run generate
   ```

4. **Run migrations**

   Development (creates migration files):

   ```bash
   npm run migrate
   ```

   Production (applies existing migrations):

   ```bash
   npm run migrate:deploy
   ```

## Usage

From the backend (or any consumer):

```ts
import { prisma } from '@patient-tracker/db';
const clinicians = await prisma.clinician.findMany();
```

## Schema

- **Clinician**: id (UUID), name, email (unique)
- **Patient**: id (UUID), name, email (optional, unique)
- **Visit**: id (UUID), visitDate, notes, address (optional), clinicianId, patientId, completedAt, completionNotes; relations to Clinician, Patient, VisitAttachment
- **VisitAttachment**: id (UUID), visitId, fileName, filePath, mimeType, kind (document|image); cascade delete with Visit

After pulling schema changes, run `npm run migrate` to create new columns and tables.
