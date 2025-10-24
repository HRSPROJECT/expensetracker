# ExpenseTracker (rest-express)

A TypeScript-first monorepo for an expense-tracking application. The repository combines an Express-based REST backend and a Vite-powered frontend (React + Tailwind). This README reflects the actual repository layout and scripts as found in package.json, plus configuration files present at the repo root (drizzle.config.ts, vite.config.ts, tailwind.config.ts, postcss.config.js, tsconfig.json). The package.json identifies the package as `rest-express` and the project is MIT-licensed.

This README is intentionally detailed and tied to the repository's real contents so contributors can set up, run, and extend the project without chasing generic assumptions.

Table of contents
- Project overview
- What’s in this repository (top-level)
- Tech stack & key libraries
- Scripts (actual from package.json)
- Local development: quickstart (install & run)
- Build & production
- Database (Drizzle) — migrations and push
- Environment variables (.env template)
- Running frontend locally (Vite / React)
- Sessions, auth and file uploads — implementation hints
- Replit support
- Code layout and important files
- Tests & type checks
- Linting / formatting (notes)
- Contributing
- License
- Troubleshooting & FAQs

Project overview
----------------
This repo contains an expense tracker application implemented with:
- Server: Express + TypeScript (server entry: `server/index.ts`)
- Database tooling: Drizzle ORM (drizzle.config.ts + `drizzle-kit`)
- Frontend: Vite + React + Tailwind CSS (config present at root)
- Session & auth tooling: express-session, passport, connect-pg-simple / memorystore
- File uploads: multer

It aims to be a small, opinionated stack for building a secure, type-safe REST backend paired with a modern frontend.

What’s in this repository (top-level)
-------------------------------------
The repository root contains the following top-level files/folders (current snapshot):

- .gitignore
- .local/
- .replit
- client/                ← frontend directory (React + Vite expected)
- components.json
- drizzle.config.ts      ← Drizzle configuration
- package-lock.json
- package.json
- postcss.config.js
- replit.md
- server/                ← server source (entry: server/index.ts)
- shared/                ← shared types/utilities used by both sides
- tailwind.config.ts
- tsconfig.json
- vite.config.ts

Tech stack & key libraries
--------------------------
Highlights from package.json (installed packages you should know about):

Server / backend:
- express, express-session, passport, passport-local
- connect-pg-simple, memorystore (session storage options)
- multer (file uploads)
- drizzle-orm, drizzle-zod, drizzle-kit (DB + schema tooling)
- @neondatabase/serverless (Neon/Postgres client option)
- esbuild, tsx (dev/runtime helpers)

Frontend / UI:
- react, react-dom, react-hook-form
- @tanstack/react-query
- tailwindcss & @tailwindcss/typography
- recharts / chart.js / framer-motion / lucide-react

Utilities:
- zod + drizzlezod for runtime/compile safety
- date-fns, nanoid
- wouter (lightweight routing)
- vite (build/dev)

License:
- MIT (see package.json)

Scripts (actual)
----------------
These scripts are copied from package.json and are the canonical entrypoints:

- dev
  - Command: NODE_ENV=development tsx server/index.ts
  - Purpose: Run the server in development using tsx. (This runs the backend entry `server/index.ts`.)

- build
  - Command: vite build && esbuild server/index.ts --platform=node --packages=external --bundle --format=esm --outdir=dist
  - Purpose: Build the frontend with Vite and bundle the server to `dist` with esbuild.

- start
  - Command: NODE_ENV=production node dist/index.js
  - Purpose: Run the bundled server (expects build output in `dist`).

- check
  - Command: tsc
  - Purpose: Type-check the repository.

- db:push
  - Command: drizzle-kit push
  - Purpose: Push the current schema to the database using Drizzle's `push` command. (See Database section.)

Local development — quickstart
-----------------------------
Prereqs:
- Node.js (recommended LTS >= 18)
- npm (the repository contains package-lock.json)
- PostgreSQL / Neon / other Postgres-compatible DB for session store & Drizzle usage (or use a dev SQLite if you adapt Drizzle config)

1) Clone repository
   git clone https://github.com/HRSPROJECT/expensetracker.git
   cd expensetracker

2) Install dependencies
   npm ci

3) Create a .env (see template below)

4) Run the backend in development:
   npm run dev

   This runs `tsx server/index.ts` and will start the Express server defined at server/index.ts.

5) Frontend development:
   - The repo contains client/ and root-level Vite config. If the frontend is served separately, start Vite in another terminal:
     npx vite --config vite.config.ts

   - If the project expects a single process serving both, consult server code (server/index.ts) to see how the frontend is mounted in development. (If not mounted automatically, the previous command runs Vite dev server for the frontend.)

6) Database:
   - Apply DB schema: npm run db:push
   - If you have seeds or sample data, run any seed scripts present under server/scripts or similar (none are wired in package.json currently).

Build & production
------------------
1) Prepare env variables for production (see template).
2) Build both frontend and server:
   npm run build

   After successful build, server bundle is emitted to `dist` and frontend static assets by Vite are in the expected output folder (Vite's default: `dist` or configured path).

3) Run the production server:
   NODE_ENV=production node dist/index.js
   — or use the start script:
   npm start

Notes:
- The `build` script bundles the server entrypoint (`server/index.ts`) with esbuild and runs `vite build` for the frontend. The server's runtime entry expected at start is `dist/index.js`.

Database (Drizzle)
------------------
- Drizzle config exists at `drizzle.config.ts`.
- The repository includes `drizzle-kit` as a developer dependency and provides the script `npm run db:push` which runs `drizzle-kit push`.

Typical workflow:
- Edit your schema files (wherever you keep them, commonly `server/db/schema.ts` or similar).
- Push schema to DB: npm run db:push
- If you rely on migrations instead, adapt Drizzle's migration workflow (this repo currently uses `push` script as provided).

Important DB env variables (examples):
- DATABASE_URL=postgresql://user:pass@host:5432/dbname
- For Neon, use the Neon-provided connection string or the environment variables their adapter requires.

Environment variables (.env.template)
------------------------------------
Create a `.env` in the project root. The example below lists commonly needed values based on packages found in the repository — adapt to your deployment.

# Application
NODE_ENV=development
PORT=3000

# Database
DATABASE_URL=postgresql://postgres:password@localhost:5432/expensetracker

# Sessions
SESSION_SECRET=replace_with_a_strong_secret
SESSION_STORE=pg         # or memorystore

# Optional (S3/uploads)
S3_BUCKET=
S3_REGION=
S3_ACCESS_KEY_ID=
S3_SECRET_ACCESS_KEY=

# Auth / JWT (if used)
JWT_SECRET=

# Replit / special hosting
REPLIT_DB_URL=

Do NOT commit `.env` to git. Use secret managers in production.

Frontend: Vite, Tailwind & client/
----------------------------------
- There's a `client/` folder — open it to see client-specific code and package.json if present.
- Root-level `vite.config.ts` and `tailwind.config.ts` exist; Vite controls frontend builds. Tailwind is set up via `postcss.config.js`.
- To run the frontend dev server directly:
  npx vite --config vite.config.ts

- To build the frontend as part of the repo bundle:
  npm run build (the `build` script runs `vite build` first).

Sessions, auth, and uploads
---------------------------
Based on installed packages:
- Sessions: express-session along with `connect-pg-simple` and `memorystore` are available. Server likely persists sessions in Postgres or memory (choose appropriate store in production).
- Authentication: passport + passport-local suggests local username/password strategy is supported; see `server/` sources to confirm strategies and routes.
- File uploads: multer is included for handling multipart uploads (receipts/images).

Check `server/` code to see exact route names, session configuration, and how multer is wired.

Replit support
--------------
This repo contains `.replit` and `replit.md`. If you use Replit, follow `replit.md` for Replit-specific setup — it will explain runtime commands and any Replit-specific environment configuration.

Code layout & important files
-----------------------------
- server/index.ts — server entrypoint (run by dev script and bundled by build)
- server/ (controllers, routes, middleware) — open this folder to inspect API endpoints
- client/ — React frontend (routes, components, assets)
- shared/ — TypeScript types shared between server & client
- drizzle.config.ts — DB configuration for Drizzle / drizzle-kit
- vite.config.ts — Vite config (frontend build/dev)
- tailwind.config.ts, postcss.config.js — Tailwind setup
- tsconfig.json — TS compilation settings
- package.json — scripts & dependencies (source of truth for running, building, db push)

Type checks, tests & linting
----------------------------
- Type checking: run npm run check (executes tsc)
- There are no test scripts defined in package.json in the current snapshot. Add tests (Jest/Playwright) and a `test` script as needed.
- No lint/format scripts are defined in package.json. Recommended additions: eslint, prettier, husky + lint-staged.

Contributing
------------
- Follow the repo code style and TypeScript strictness.
- If you add backend endpoints, add type-safe DTOs and validation (zod is available — drizzle-zod is installed).
- Add tests for business logic and integration tests for API endpoints.
- If you change DB schema, keep Drizzle schema files in sync and document changes. Run `npm run db:push` in development and test migrations on staging.

License
-------
This project is licensed under the MIT License (per package.json).

Troubleshooting & FAQs
----------------------
- "npm run dev" does not start the frontend: Start Vite manually with `npx vite --config vite.config.ts` if the server does not proxy/mount the dev client.
- Database connection issues: verify `DATABASE_URL` and that your DB accepts connections. For Neon, use the Neon connection string.
- Session persistence: pick and configure a session store (pg or memory) before using in production.
- Build outputs: `npm run build` outputs a bundled server to `dist`. The start script expects `dist/index.js`.

Where to look next in the code
------------------------------
- server/index.ts — server initialization, middleware, and route mounting.
- server/routes or server/controllers — REST API endpoints for expenses, categories, users.
- shared/ — domain model TypeScript interfaces or Zod schemas.
- client/ — UI and data fetching hooks.

Contact / Maintainers
---------------------
Maintainers: HRSPROJECT
If you find inconsistencies between this README and the code, please open an issue or a pull request to update docs or code.

Appendix — quick command reference
---------------------------------
- Install: npm ci
- Dev server: npm run dev
- Build: npm run build
- Start (production): npm start
- Type-check: npm run check
- Push DB schema (Drizzle): npm run db:push

---

This README reflects the repository files and scripts present in the current repository snapshot. Inspect `server/` and `client/` directories for the concrete API endpoints, routes, and UI code; update the README with the exact route names and any missing `npm` scripts discovered in those folders for maximum accuracy.
