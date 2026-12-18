# Career Compass

An AI career counsellor for students and graduates. A short assessment produces three ranked career recommendations, a personalised roadmap for each, scholarship suggestions and a chat with the counsellor. Available in English and Urdu.

## Features

- Short guided assessment (name required, mostly tap-to-answer, autosaves)
- Three ranked career recommendations with compatibility estimates and a comparison view
- Six-phase roadmap per career, tailored to education level, with trackable tasks
- Ask-your-counsellor chat, what-if scenarios, and a printable parent/counsellor summary
- Scholarship matches and live remote job openings (Remotive)
- English / Urdu with full right-to-left layout
- Automatic fallback across several Groq models; clear messages for rate limits, daily quota and key problems
- Answers and reports stay in the browser; the API key stays on the server

## Tech stack

| Layer | Tools |
| --- | --- |
| Frontend | Next.js (App Router), React, TypeScript, Tailwind CSS, Framer Motion, Recharts |
| Backend | Python, FastAPI, Pydantic |
| AI | Groq (ordered multi-model fallback) |
| Storage | Browser localStorage (no database) |

## Project structure

```
frontend/   Next.js app
backend/    FastAPI app (app/api, app/services, app/schemas) and tests
```

## Run locally

Requires Node 20+ and Python 3.11+. Get a free Groq key at <https://console.groq.com/keys>.

```bash
# backend
cd backend
python -m venv .venv && .venv\Scripts\activate      # macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env                                # set GROQ_API_KEY
uvicorn app.main:app --reload --port 8000

# frontend (new terminal)
cd frontend
npm install
cp .env.example .env.local                          # NEXT_PUBLIC_API_URL=http://localhost:8000
npm run dev
```

Open <http://localhost:3000>. Backend tests: `pip install pytest && pytest` in `backend/`.

## Environment variables

**Backend (`backend/.env`)**

| Variable | Purpose |
| --- | --- |
| `GROQ_API_KEY` | Groq key (server-side only) |
| `GROQ_MODELS` | Comma-separated models in fallback order |
| `FRONTEND_ORIGIN` | Allowed site origin(s) for CORS |
| `SCHOLARSHIPAPI_KEY` | Optional: live Australia/NZ scholarship listings |

**Frontend (`frontend/.env.local`)**: `NEXT_PUBLIC_API_URL`, the backend's URL.

## Deployment

- **Backend** (Render, Railway or similar): root `backend`, build `pip install -r requirements.txt`, start `uvicorn app.main:app --host 0.0.0.0 --port $PORT`. Set `GROQ_API_KEY` and `FRONTEND_ORIGIN=https://<your-frontend-domain>`.
- **Frontend** (Vercel): root `frontend`, framework Next.js, set `NEXT_PUBLIC_API_URL` to the backend URL.

## Notes

Compatibility scores are estimates, and admissions, scholarship and job information is general guidance to verify with the institution.
