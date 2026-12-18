# Career Compass — Personal AI Career Counsellor

Career Compass guides students and graduates through a short, conversational assessment, then uses AI to produce **three ranked career-field recommendations**, a side-by-side comparison, and a **personalised, trackable roadmap** for each — adapted to the user's current education level (e.g. admission-prep for a high-school student, graduate-admission for a Bachelor's graduate).

## Features

- **Landing page** with animated hero, how-it-works, features, benefits, sample recommendations, CTA.
- **8-section guided assessment** (12 short screens + review, about 4 minutes): fixed options (single/multi-select, scales, country list), name required, free text only for one optional note, adaptive questions, validation, animated transitions, **autosave** (refresh-safe), review-and-edit before submit.
- **AI counselling engine** (FastAPI + Groq): structured JSON, validated with Pydantic, exactly three recommendations with heuristic compatibility scores, education paths, careers, skills, challenges.
- **Roadmap generator**: 6 phases (foundation → long-term growth), tasks, outcomes, resources labelled Free / Freemium / Paid; generated on demand per career and cached.
- **Results dashboard**: profile summary, top-3 cards, radar chart + comparison table, detailed career view with tabs and navigation between recommendations.
- **Interactive roadmap**: expand/collapse phases, task checkboxes, progress bar, persisted in `localStorage`.
- **English / Urdu**: a header toggle switches the whole UI (full RTL layout) and the AI-generated report, roadmaps and chat answers. Urdu strings live in `frontend/lib/ur.ts` (English text is the key; missing keys fall back to English).
- **Ask your counsellor** (`/counsellor`): chat grounded in your profile and report, with suggested questions; history kept on-device.
- **What-if scenarios**: change budget, education pathway or study-abroad choice, re-run the analysis, compare the new top 3 against the current one, and optionally keep the scenario as your report.
- **Live job-market panel**: real current remote openings per career from the public [Remotive](https://remotive.com) API (attribution and links back to the original listings; remote jobs only, ~24h delayed, cached 6h). If the API is down the panel says so and the rest of the report is unaffected.
- **Scholarships** (`/scholarships` + a live preview on the Budget step): rule-based matches from a small curated directory of well-established programmes (official home pages only, no invented deadlines or amounts), filtered by your level, destinations and home country. Optional live listings via [ScholarshipAPI.com](https://scholarshipapi.com) when `SCHOLARSHIPAPI_KEY` is set (free tier: Australia/NZ only).
- **Parent / counsellor summary** (`/summary`): one-page print-friendly overview with discussion questions; copy as text or print/save as PDF.
- **Redesigned UI**: ivory/navy/gold design system, Fraunces + Geist type, print styles.
- **Automatic multi-model fallback** on the backend (see below) with a friendly retry experience.
- Light/dark mode, responsive layout, reduced-motion support, accessible controls (radio groups, ARIA, focus states, skip link).

## Tech stack

| Layer | Tools |
| --- | --- |
| Frontend | Next.js (App Router), TypeScript, Tailwind CSS v4, shadcn/ui-style components, Lucide, Framer Motion, Recharts, Sonner, next-themes |
| Backend | Python 3.11+, FastAPI, Pydantic v2, Groq Python SDK |
| AI | Groq (free-tier models, ordered fallback) |
| Storage | Browser `localStorage` only (no database needed) |

## Project structure

```
career-compass/
├── frontend/
│   ├── app/                 # / , /assessment , /results , /roadmap/[id] , /counsellor , /summary
│   ├── components/          # landing, assessment, results, roadmap, common, ui
│   ├── hooks/               # useStored (SSR-safe localStorage state)
│   ├── lib/                 # questions.ts (assessment config), api.ts, utils
│   └── types/
└── backend/
    ├── app/
    │   ├── main.py          # app, CORS, size limit, safe error handlers
    │   ├── api/routes.py    # endpoints
    │   ├── schemas/         # assessment.py, career.py (Pydantic)
    │   ├── services/        # groq_service.py, prompt_service.py, career_service.py
    │   └── core/            # config.py (env), exceptions.py (user-safe errors)
    ├── tests/               # fallback + API tests (no network)
    ├── requirements.txt
    └── .env.example
```

## Getting started (local)

Prerequisites: Node 20+, Python 3.11+.

### 1. Get a Groq API key
Create a free key at <https://console.groq.com/keys>.

### 2. Backend
```bash
cd backend
python -m venv .venv
.venv\Scripts\activate          # macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env            # then put your key in GROQ_API_KEY
uvicorn app.main:app --reload --port 8000
```
Swagger UI: <http://localhost:8000/docs>. Run tests: `pip install pytest && pytest`.

### 3. Frontend
```bash
cd frontend
npm install
cp .env.example .env.local      # NEXT_PUBLIC_API_URL=http://localhost:8000
npm run dev
```
Open <http://localhost:3000>.

## Environment variables

**Backend (`backend/.env`)**

| Variable | Purpose | Default |
| --- | --- | --- |
| `GROQ_API_KEY` | Groq key. Server-side only, never sent to the browser. | — |
| `GROQ_MODELS` | Ordered, comma-separated fallback list; also the allowlist. | `openai/gpt-oss-120b,openai/gpt-oss-20b,qwen/qwen3.8-27b` |
| `GROQ_DISABLED_MODELS` | Models to skip without deleting them from the list. | empty |
| `GROQ_COOLDOWN_SECONDS` | Cooldown when the provider gives no `retry-after`. | 60 |
| `GROQ_MAX_COOLDOWN_SECONDS` | Cap for any cooldown. | 900 |
| `GROQ_TIMEOUT_SECONDS` | Per-request timeout. | 45 |
| `GROQ_TOTAL_BUDGET_SECONDS` | Ceiling for one user request across all fallbacks. | 110 |
| `GROQ_MAX_OUTPUT_TOKENS` | Default output-token ceiling. | 4000 |
| `FRONTEND_ORIGIN` | Allowed CORS origin(s), comma-separated. | `http://localhost:3000` |

**Frontend (`frontend/.env.local`)**: `NEXT_PUBLIC_API_URL` — backend base URL. It is the only `NEXT_PUBLIC_` variable and contains no secret.

## API

| Method | Path | Description |
| --- | --- | --- |
| GET | `/api/health` | Liveness check |
| GET | `/api/ai/status` | Safe AI status (configured? how many models available?) |
| GET | `/api/ai/models` | Sanitised per-model state (available / cooling_down / disabled …) |
| POST | `/api/assessment/validate` | 200 if valid, 422 with field-level errors otherwise |
| POST | `/api/career/analyze` | Validated `CareerAnalysis` with exactly 3 recommendations |
| POST | `/api/career/roadmap` | Validated 6-phase `Roadmap` for one recommendation |
| POST | `/api/career/chat` | Chat reply grounded in the user's report (`language` en/ur) |
| POST | `/api/scholarships/match` | Curated scholarship matches (+ optional live provider) from partial or full answers |
| GET | `/api/jobs/market?q=` | Current remote openings from Remotive (`jobs_unavailable` 503 if upstream fails) |

`language` (`en` or `ur`) is part of the assessment payload and controls the language of all AI output.

Errors always look like `{"error": {"code", "message", "retryable", "retry_after"}}`, e.g. `ai_busy` (503), `ai_timeout` (504), `ai_invalid_response` (502), `ai_auth` (502), `validation_error` (422), `payload_too_large` (413). Messages are user-safe: no stack traces, provider bodies or keys.

## How model fallback works

Implemented in [`backend/app/services/groq_service.py`](backend/app/services/groq_service.py), entirely server-side. The frontend never sees or manages model retries.

1. Candidates = `GROQ_MODELS` minus `GROQ_DISABLED_MODELS`, minus non-text models (whisper, TTS, guard…), intersected with Groq's `GET /openai/v1/models` for your account (cached 10 min; if listing fails, the configured list is trusted).
2. Models in **cooldown** are skipped. If all are cooling down, the request fails fast with `ai_busy` and a retry-after — no pointless calls.
3. Try the first ready model with JSON mode, then **parse + validate against the Pydantic schema**.
4. Error classification:

   | Condition | Behaviour |
   | --- | --- |
   | 429 | Cool down that model (using `retry-after`, capped), try next |
   | 5xx / 404 / decommissioned | Short or long cooldown, try next |
   | 413 (too large for that model's limit) | Try next |
   | Timeout / network | One bounded retry, then next |
   | Invalid JSON / schema failure / truncated | Try next model |
   | 401 | Stop immediately (`ai_auth`) — a bad key would fail every model |
   | 403 | Mark that model unavailable, try next |
   | 400 (genuinely malformed) | Stop — other models won't help |
   | 400 (JSON-mode unsupported) | Retry the same model without JSON mode |

5. Loops are bounded (per-model attempts, plus an overall time budget). All failures are logged server-side with the model name; no prompts or personal data are logged.
6. If everything fails the user sees: *"We're experiencing unusually high AI demand right now. Your assessment has been saved…"* with a Retry button (and countdown). Answers are never lost — they live in `localStorage`.

**Important limitation:** different model IDs do not necessarily have independent quotas. If your whole Groq organisation hits a shared limit, switching models won't help. The app does not rotate keys or accounts to bypass limits. Note the free tier has small per-minute token budgets (e.g. 8,000 TPM on several models), so analysis and roadmaps use tight output budgets.

To change models: edit `GROQ_MODELS` (order = priority) and restart. No code changes.

## Design decisions worth knowing

- **Two-stage generation.** `/analyze` returns recommendations; roadmaps are generated on demand per career (`/roadmap`) and cached. This keeps each request inside free-tier token limits and makes the first result appear faster.
- **No invented links.** The model may suggest resources, but the backend only keeps a URL if it belongs to a small allow-list of well-known providers, and it then keeps **only the provider's home page** (deep links are the ones models fabricate). Everything else is displayed as plain text.
- **Honest loading UI.** The loader is indeterminate and describes the work being requested; it never claims steps are finished.
- **No fake AI.** There is no demo/mock mode. If the AI is unreachable you see a recovery screen, not canned results.
- **Roadmap depends on education level.** `prompt_service.roadmap_stage()` selects admission-prep, in-degree, graduate-admission, research, transition or early-career guidance from the user's level + pathway.

## Deployment

**Backend (Render free web service)**
- Root directory `backend`, build `pip install -r requirements.txt`, start `uvicorn app.main:app --host 0.0.0.0 --port $PORT`.
- Env vars: `GROQ_API_KEY`, `GROQ_MODELS` (optional), `FRONTEND_ORIGIN=https://<your-vercel-domain>`.
- Free instances sleep when idle, so the first request can take ~30–60 s. The frontend allows for this and shows a retryable error if it times out.

**Frontend (Vercel)**
- Root directory `frontend`, framework Next.js, env var `NEXT_PUBLIC_API_URL=https://<your-render-service>.onrender.com`.

## Known limitations

- Fallback cooldown state is in-memory per backend process (resets on restart; not shared across multiple instances).
- Compatibility scores are heuristic AI estimates, not validated predictions. Admission, scholarship and job-market details are general guidance and must be verified.
- Reports and progress live in the browser's `localStorage` (per device/browser); clearing site data removes them.
- AI output quality varies by model; invalid outputs are rejected and retried on the next model rather than patched.
- English only. Resources are suggestions; availability and prices may change.
