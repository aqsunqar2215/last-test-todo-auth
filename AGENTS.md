# AGENTS.md

## Project Goal
- Build a full-stack todo app with real registration/login and protected todo CRUD.
- Frontend is React.
- Backend runs in Docker with PostgreSQL.

## Active Stack
- Frontend: React + Vite
- Backend: Node.js + Express + JWT + bcrypt
- Storage: JSON file persistence (`backend/data/db.json`)

## Mandatory Workflow
1. Verify before claiming done.
2. Keep `DEBUG.md` with executed commands and factual outcomes.
3. Run quality gates (lint/build/smoke) before completion.

## Runtime Commands
- Backend (docker): `docker compose up -d --build` (host: `http://localhost:43000`)
- Frontend install: `cd frontend && npm install`
- Frontend dev: `cd frontend && npm run dev`
- Frontend lint: `cd frontend && npm run lint`
- Frontend build: `cd frontend && npm run build`
- Backend lint: `cd backend && npm run lint`

## Required Environment Variables
- Backend: `JWT_SECRET`
- Frontend: `VITE_API_URL`

## Definition of Done
- Register and login work with real persisted users.
- Authenticated user can create, complete, and delete todos.
- Quality gates are green.
- `DEBUG.md` includes factual command evidence.
