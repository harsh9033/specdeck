# SpecDeck

SpecDeck is a full-stack vehicle specification comparison application with an integrated, JWT-protected Admin CMS. It is built for browsing and comparing structured technical specifications across a 100-vehicle catalog while allowing administrators to manage vehicle records directly in MongoDB Atlas.

Core surfaces:

- **Public catalog and comparison UI (`/`)**: Next.js React frontend for browsing, filtering, and comparing 100 seeded vehicles with persistent dark/light theme support.
- **Admin CMS (`/admin`, `/login`)**: Role-protected dashboard backed by JWT authentication for managing vehicle records in MongoDB.
- **API layer (`src/app/api/*`)**: Next.js route handlers responsible for reading vehicle data, verifying admin credentials, signing/validating JWTs, and handling CMS mutations.
- **CLI seeding scripts (`src/scripts/`)**: Standalone TypeScript scripts (`seed-100.ts`, `seed-admin.ts`) executed via `tsx` to initialize the `specdeck` database on MongoDB Atlas or a local MongoDB instance.

Live deployment: https://specdeck.vercel.app  
Repository: https://github.com/harsh9033/specdeck

## What SpecDeck does

1. A visitor opens `/` and loads the 100-vehicle catalog populated from the `specdeck.vehicles` collection in MongoDB Atlas.
2. The visitor filters vehicles and compares technical specifications side-by-side in either dark or light mode.
3. An administrator navigates to `/admin`. Unauthenticated requests are redirected to `/login`.
4. The administrator submits credentials on `/login` (pre-filled with demo credentials `admin@specdeck.in` / `admin123` for portfolio evaluation).
5. The authentication route validates the credentials against `specdeck.users` and issues a JWT signed with `JWT_SECRET`.
6. The authenticated session unlocks `/admin`, where the administrator creates, edits, or removes vehicle documents in `specdeck.vehicles`.
7. Subsequent requests to `/` reflect the updated catalog directly from MongoDB Atlas without requiring a rebuild.

## Technical flow

```text
Browser (/, /login, /admin)
        |
        v
Next.js App Router & API Routes (Vercel Serverless)
        |
        +---> Auth check (JWT verification via JWT_SECRET)
        |
        v
MongoDB Atlas (specdeck database)
        |
        +---> vehicles collection (100 vehicle docs + image URLs)
        +---> users collection (admin account records)

Local CLI (npx tsx)
        |
        +---> src/scripts/seed-100.ts   ---> specdeck.vehicles
        +---> src/scripts/seed-admin.ts ---> specdeck.users
