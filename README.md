```markdown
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

```

Client requests hit Next.js pages and API route handlers hosted on Vercel. Public catalog reads query `specdeck.vehicles` directly, while `/admin` routes and CMS mutations pass through JWT verification before reading or writing MongoDB Atlas. Initial data and admin credentials are provisioned out-of-band through TypeScript CLI scripts targeting the same `MONGODB_URI`.

## Why it is built this way

* Static vehicle comparison sites hardcode specs in JSON files, making updates require code edits and redeployments.
* Over-engineered CMS setups split the frontend, backend API, and admin panel across separate repositories and services, adding operational overhead for a single-domain catalog.

SpecDeck keeps the public catalog, API routes, and Admin CMS in a single Next.js TypeScript codebase backed by MongoDB Atlas. Separating data seeding into standalone `tsx` scripts (`seed-100.ts`, `seed-admin.ts`) keeps runtime code clean while making any fresh database instance reproducible in two commands.

## Main features

### Vehicle catalog and comparison

* Serves 100 structured vehicle records with external image URLs directly from `specdeck.vehicles`.
* Supports side-by-side specification comparison and filtering from the public `/` interface.

### Admin CMS and authentication

* Protects `/admin` behind JWT authentication signed with `JWT_SECRET`.
* Redirects unauthenticated visitors from `/admin` to `/login`.
* Keeps demo credentials (`admin@specdeck.in` / `admin123`) pre-filled on `/login` so reviewers can test the CMS immediately on the live deployment.

### Theme synchronization

* Maintains persistent dark/light mode across both the public catalog (`/`) and the Admin CMS (`/admin`).

### Reproducible database seeding

* `src/scripts/seed-100.ts` populates the `vehicles` collection with 100 vehicles and their image URLs.
* `src/scripts/seed-admin.ts` inserts the initial admin user into the `users` collection.

## Repository layout

```text
specdeck/
├── src/
│   ├── app/                  # Next.js App Router pages (/, /login, /admin) and API routes
│   ├── components/           # Reusable UI components for catalog, comparison, and CMS
│   ├── lib/                  # MongoDB connection helper and JWT auth utilities
│   └── scripts/
│       ├── seed-100.ts       # Seeds 100 vehicles and image URLs into specdeck.vehicles
│       └── seed-admin.ts     # Seeds the admin user into specdeck.users
├── public/                   # Static assets
├── .env.local                # Local environment variables (gitignored)
├── package.json              # Dependencies and scripts
└── tsconfig.json             # TypeScript configuration

```

*(Adjust folder names above if your `src/` subdirectories differ from standard Next.js App Router conventions.)*

## Local development

### Prerequisites

* Node.js 18+ and npm
* A MongoDB Atlas cluster (or local MongoDB instance) with a `specdeck` database

### Install dependencies

```bash
npm install

```

### Seed the database

Make sure `MONGODB_URI` is configured in `.env.local`, then run both seed scripts:

```bash
npx tsx src/scripts/seed-100.ts
npx tsx src/scripts/seed-admin.ts

```

### Run the development server

```bash
npm run dev

```

The application runs on `http://localhost:3000`.

## Environment configuration

Create `.env.local` in the project root (never commit this file):

```bash
cp .env.example .env.local # or create .env.local manually if .env.example is not present

```

Variables by domain:

* **database:**
* `MONGODB_URI` — MongoDB Atlas connection string including the `/specdeck` database name (e.g., `mongodb+srv://<user>:<password>@<cluster>.mongodb.net/specdeck?retryWrites=true&w=majority`).


* **auth:**
* `JWT_SECRET` — Secret key used to sign and verify admin JWTs. Generate a production secret with `openssl rand -base64 32`.


* **frontend:**
* `NEXT_PUBLIC_SITE_URL` — Public base URL of the deployment (e.g., `http://localhost:3000` locally, `https://specdeck.vercel.app` in production).



## Backend API map

*(Verify exact route paths against `src/app/api/` if renamed in your codebase.)*

* `GET /api/vehicles` — Returns the vehicle catalog from `specdeck.vehicles`.
* `POST /api/vehicles` — Creates a new vehicle document (requires valid admin JWT).
* `PATCH /api/vehicles/[id]` — Updates an existing vehicle document (requires valid admin JWT).
* `DELETE /api/vehicles/[id]` — Deletes a vehicle document (requires valid admin JWT).
* `POST /api/auth/login` — Validates admin credentials against `specdeck.users` and issues a signed JWT.
* `POST /api/auth/logout` — Clears the active admin session cookie/token.

## Common checks

Run a production build locally to verify TypeScript types and Next.js bundling:

```bash
npm run build

```

Verify the live deployment responds:

```bash
curl -I [https://specdeck.vercel.app](https://specdeck.vercel.app)

```

Verify seeded data in MongoDB Atlas:

* Open MongoDB Atlas -> **Data Explorer** -> `specdeck` database.
* Confirm `vehicles` contains 100 documents and `users` contains `admin@specdeck.in`.

## Notes for contributors

* Never commit `.env.local` or hardcode production `MONGODB_URI` / `JWT_SECRET` values in source files.
* Always include `/specdeck` in `MONGODB_URI`; omitting the database name causes MongoDB to default to an empty `test` database.
* Run `npm run build` before pushing to `main`, as every push to `main` triggers an automatic Vercel production deployment.
* Keep `src/scripts/seed-100.ts` and `src/scripts/seed-admin.ts` updated whenever the vehicle or user schema changes.

```

```
