# Passwordless MVP (WebAuthn/FIDO2) – FastAPI + React

This is a minimal, production-minded skeleton you can open directly in **Visual Studio Code**.
- `backend/`: FastAPI API with WebAuthn endpoints (stubbed for MVP demo).
- `frontend/`: React + Vite demo UI that calls the API and uses WebAuthn in the browser.

## Quick Start

### Backend
```bash
cd backend
python -m venv .venv && source .venv/bin/activate  # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn src.api.main:app --reload --port 8000
```

### Frontend
```bash
cd frontend
npm install
npm run dev   # Vite on http://localhost:5173
```

Make sure the backend is running on http://localhost:8000 and the frontend on http://localhost:5173.
