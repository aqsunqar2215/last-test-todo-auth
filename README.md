# Todo Auth App

Full-stack todo app with real authentication:
- `register/login` with JWT and hashed passwords
- protected todo CRUD
- React frontend
- Dockerized backend with persistent local data file

## 1) Start backend + DB (Docker)

```bash
docker compose up -d --build
```

Backend API runs at `http://localhost:43000` and stores data in `backend/data/db.json`.

## 2) Start frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at `http://localhost:5173`.

## Env examples
- Backend: `backend/.env.example`
- Frontend: `frontend/.env.example`
