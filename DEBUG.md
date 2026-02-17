# DEBUG LOG

Date: 2026-02-17
Project: Todo Auth App

## Goal
- Build a real full-stack todo app with registration/login (no stubs).
- Frontend on React with minimalist, polished UI.
- Backend in Docker with persistent storage.
- Verify end-to-end and capture screenshots.

## What Was Implemented
- Backend: Express API with JWT auth, bcrypt password hashing, and todo CRUD.
- Data persistence: `backend/data/db.json`.
- Dockerized backend exposed via `docker-compose.yml` on host `43000`.
- Frontend: React app with auth flow (register/login/logout) and protected todo list.
- UI: minimal design with custom typography and calm color system.

## Key Debugging Notes
- Port conflict found on `4000`/`4100` in host environment.
- Resolved by mapping Docker service to host port `43000`.
- Frontend API default set to `http://localhost:43000`.

## Verification Commands
- `docker compose ps`
- `node api-smoke.mjs http://127.0.0.1:43000`
- `cd backend && npm run lint`
- `cd frontend && npm run lint`
- `cd frontend && npm run build`

## Verification Result
- Docker backend: up and reachable.
- API smoke: all checks PASS (health/register/login/me/todo CRUD/invalid login).
- Backend lint: PASS.
- Frontend lint: PASS.
- Frontend production build: PASS.

## Screenshot Evidence
- `screenshots/01-home.png` (auth screen)
- `screenshots/02-login-success.png` (logged-in state)
- `screenshots/03-core-action-success.png` (todo add + complete)

