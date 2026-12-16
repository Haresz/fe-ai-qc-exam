# ai-qc-exam frontend

React + TypeScript + Vite frontend for ai-qc-exam.

## Setup

```bash
npm install
cp .env.example .env
```

Set in `.env`:

- `VITE_API_URL` (Go API, e.g. `http://localhost:8080`)
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

## Run

```bash
npm run dev
```

## Checks

```bash
npm run typecheck
npm run lint
npm run test
npm run build
# e2e (after deps/browsers installed)
npm run e2e
```

## API types

```bash
npm run gen:api
```

Regenerates `src/types/api.generated.ts` from `../backend/openapi.yaml`.
