# FuelEU Maritime Compliance Platform

Monorepo containing a minimal FuelEU Maritime compliance platform:

- `backend/` – Node.js + TypeScript + Express + Prisma + PostgreSQL
- `frontend/` – React + TypeScript + Vite + Tailwind + React Query

Both sides follow a hexagonal (ports & adapters) layout to keep domain logic framework-agnostic.

## Architecture

- **Core (Domain + Application + Ports)** – Pure TS modules defining entities, use-cases, and port interfaces.
- **Adapters** – HTTP controllers, React UI components, and Postgres persistence adapters that implement the ports.
- **Infrastructure** – Server/bootstrap code (Express) and DB client wiring (Prisma).
- **Shared** – Cross-cutting utilities such as constants, errors, HTTP helpers.

```
backend/src
  core/domain|application|ports
  adapters/inbound|outbound
  infrastructure/db|server
frontend/src
  core/domain|application|ports
  adapters/ui|infrastructure
  shared
```

## Prerequisites

- Node.js 20.x+
- npm 10+
- Docker (optional but recommended for Postgres)

## Backend Setup

```bash
cd backend
cp env.example .env       # adjust DATABASE_URL if needed
docker compose up -d      # starts postgres:15 on localhost:5432
npm install
npx prisma migrate deploy --config=prisma.config.ts
npm run prisma:seed
npm run dev               # starts API on http://localhost:4000
```

Key scripts:

- `npm run dev` – ts-node-dev watcher
- `npm run build && npm start` – compile & run production build
- `npm run test` – Vitest unit/integration suite
- `npm run lint` – TypeScript type-checking

## Frontend Setup

```bash
cd frontend
cp env.example .env          # points to http://localhost:4000 by default
npm install
npm run dev                  # Vite dev server on http://localhost:5173
```

Build & tests:

- `npm run build` – type-check + Vite build
- `npm run preview` – serve production bundle
- `npm run test` – Vitest + Testing Library

## API Surface (samples)

All routes live under `http://localhost:4000`.

```bash
# List routes with optional filters
curl http://localhost:4000/routes?vesselType=Container

# Set baseline route
curl -X POST http://localhost:4000/routes/R001/baseline

# Comparison dataset
curl http://localhost:4000/routes/comparison

# Compute or fetch compliance balance
curl "http://localhost:4000/compliance/cb?shipId=R001&year=2024"

# Banking actions
curl -X POST http://localhost:4000/banking/bank \
  -H "Content-Type: application/json" \
  -d '{"shipId":"R001","year":2024,"amount":1000}'

# Pooling
curl -X POST http://localhost:4000/pools \
  -H "Content-Type: application/json" \
  -d '{"year":2025,"shipIds":["R004","R005"]}'
```

## Frontend Features

- **Routes tab** – Table with filters + “Set Baseline” action.
- **Compare tab** – Table + Recharts visualization vs. 89.3368 gCO₂e/MJ target.
- **Banking tab** – CB snapshot, KPIs, mutations for banking/applying.
- **Pooling tab** – Select ships, validate pool sum, invoke pooling API.

State is fetched via React Query, UI styled with Tailwind, and charts rendered with Recharts.

## Testing

| Layer      | Command                | Notes                                    |
| ---------- | ---------------------- | ---------------------------------------- |
| Backend    | `npm run test`         | Vitest unit tests + mocked HTTP adapter  |
| Backend    | `npm run lint`         | Type-checks use-cases & adapters         |
| Frontend   | `npm run test`         | React Testing Library + jsdom            |
| Frontend   | `npm run build`        | Ensures TS + Vite bundle passes          |

## Sample Dashboard View

Run both dev servers (`backend` + `frontend`) and open the Vite URL to view the dashboard with live data pulled from the API.

