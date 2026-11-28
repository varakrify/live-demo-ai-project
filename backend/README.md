# EventPass Backend (Sprint 1, demo)

Node.js + Express + SQLite (better-sqlite3). Fictional data only. No auth, payments, email or third-party APIs.

## Requirements
- Node.js **18 or newer** (LTS 20/22 recommended). `better-sqlite3` uses prebuilt binaries; if install fails, a C++ build toolchain is needed.

## Run
```
cd backend
npm install
npm run reset     # create DB + seed sample event (first run)
npm start         # http://localhost:3000
```
Express also serves the frontend from `../public` (repo root) on the same origin, so no CORS is needed. Paths resolve relative to the source files, so any working directory works. `PORT` env var overrides 3000.

## Reset (DESTRUCTIVE, DEMO ONLY)
`npm run reset` **drops all tables, deleting every registration**, then reseeds the sample event "Kakinada Tech Meetup" with 4 agenda sessions. The registrations table stays empty, so the next registration is `EP-0001`. Never use against real data. Stop the server before resetting.

## API
- `GET /api/event` -> 200 event + agenda (sample data labelled)
- `POST /api/registrations` `{name,email,phone,company}`
  - 201 `{registrationId,name,email,company,message}`
  - 400 `VALIDATION_ERROR` (with `fields`) or `INVALID_JSON`
  - 409 `DUPLICATE_EMAIL`
- Unknown `/api/*` -> 404 `NOT_FOUND`; unexpected -> 500 `SERVER_ERROR`

Phone: after removing spaces, dashes and brackets, `^\+?[0-9]{10,15}$`. Email is trimmed and lowercased.
The database file lives in `backend/data/` and is git-ignored.
