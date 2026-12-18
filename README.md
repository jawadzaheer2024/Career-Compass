<div align="center">

# 🧭 Career Compass

### Your personal AI career counsellor

Answer a short assessment and get **3 ranked career paths**, a **step-by-step roadmap** for each, **scholarship matches**, live **job openings**, and a **chat with your counsellor**, in **English** and **اردو**.

[![Live demo](https://img.shields.io/badge/🌐_Live_demo-Visit_site-7d2ae8?style=for-the-badge)](https://career-compass-ai-counsellor.vercel.app/)

![Next.js](https://img.shields.io/badge/Next.js-000000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-20232a?logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?logo=tailwindcss&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?logo=fastapi&logoColor=white)
![Python](https://img.shields.io/badge/Python-3776AB?logo=python&logoColor=white)
![Groq](https://img.shields.io/badge/Groq-F55036)
![Vercel](https://img.shields.io/badge/Vercel-000000?logo=vercel&logoColor=white)
![Render](https://img.shields.io/badge/Render-46E3B7?logo=render&logoColor=black)

<img src="docs/screenshots/landing.png" alt="Career Compass landing page" width="860">

</div>

---

## 📖 About

Choosing a career is hard, and most students get little personal guidance. Career Compass looks at the whole person (education level, subjects, interests, strengths, work style, budget and goals) and uses AI to suggest career fields that fit, explain why, and show exactly what to do next. The advice adapts to where you are: a high-school student gets admission prep, a graduate gets Master's and specialisation routes.

## ✨ Features

| | Feature | What it does |
| --- | --- | --- |
| 📝 | **Short assessment** | 8 sections, about 4 minutes, mostly tap-to-answer. Name required. Autosaves, with a final review before you submit. |
| 🎯 | **Top 3 career matches** | Ranked recommendations with reasons, compatibility estimates, challenges and education paths. |
| 📊 | **Side-by-side comparison** | Radar chart and table to compare all three paths. |
| 🗺️ | **Trackable roadmap** | A 6-phase plan per career tailored to your level, with tasks you can tick off. |
| 💬 | **Ask your counsellor** | Chat about your own report: why a path ranked first, what to do in the next 30 days, and more. |
| 🔀 | **What-if scenarios** | Change budget, pathway or study-abroad choice and see how your top 3 shift. |
| 🎓 | **Scholarships** | Preview during the assessment and a full page of matched, well-known programmes with official links. |
| 💼 | **Live job market** | Current remote openings for each career from the Remotive API. |
| 👪 | **Parent / counsellor summary** | A one-page, print-friendly overview you can share or save as PDF. |
| 🌍 | **English and Urdu** | The whole interface and all AI output switch language, with full right-to-left layout. |
| 📱 | **Fully responsive** | Phone, tablet and desktop. Light and dark mode. |
| 🔒 | **Private by design** | Answers and reports stay in your browser. The AI key stays on the server. |

<details>
<summary>🖼️ More screenshots</summary>

<br>

| Results | Scholarships |
| --- | --- |
| <img src="docs/screenshots/results.png" alt="Results dashboard"> | <img src="docs/screenshots/scholarships.png" alt="Scholarships page"> |

| Mobile | Mobile results | Urdu (RTL) |
| --- | --- | --- |
| <img src="docs/screenshots/mobile-home.png" alt="Mobile home" width="220"> | <img src="docs/screenshots/mobile-results.png" alt="Mobile results" width="220"> | <img src="docs/screenshots/urdu.png" alt="Urdu right-to-left layout" width="360"> |

</details>

## 🛠️ Tech stack

| Layer | Tools |
| --- | --- |
| 🎨 Frontend | Next.js (App Router), React, TypeScript, Tailwind CSS, Framer Motion, Recharts, Lucide icons |
| ⚙️ Backend | Python, FastAPI, Pydantic |
| 🤖 AI | Groq, with automatic fallback across several models |
| 🔌 Data | Remotive (jobs), ScholarshipAPI.com (optional scholarships) |
| 💾 Storage | Browser localStorage only, no database |
| 🚀 Hosting | Vercel (frontend), Render (backend) |

## 🧠 How the AI stays reliable

- **Model fallback:** if one model is rate-limited or fails, the next is tried automatically. Short limits trigger a brief wait and retry.
- **Validated output:** every AI response is checked against a strict schema, and bad output is rejected rather than shown.
- **Honest errors:** users see clear messages for a busy AI, a used-up daily quota, an expired key, being offline, and more. Answers are never lost.
- **No invented links:** resource links are limited to a trusted list and point to home pages only.

## 📁 Project structure

```
Career-Compass/
├── frontend/   Next.js app (pages, components, translations)
├── backend/    FastAPI app (api, services, schemas) and tests
└── docs/       Screenshots
```

## 🚀 Run locally

Requires **Node 20+** and **Python 3.11+**. Get a free Groq key at <https://console.groq.com/keys>.

```bash
# 1. Backend
cd backend
python -m venv .venv && .venv\Scripts\activate      # macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env                                # then set GROQ_API_KEY
uvicorn app.main:app --reload --port 8000

# 2. Frontend (new terminal)
cd frontend
npm install
cp .env.example .env.local                          # NEXT_PUBLIC_API_URL=http://localhost:8000
npm run dev
```

Open <http://localhost:3000>. Run backend tests with `pip install pytest && pytest` inside `backend/`.

## 🔑 Environment variables

**Backend (`backend/.env`)**

| Variable | Purpose |
| --- | --- |
| `GROQ_API_KEY` | Groq API key (server-side only) |
| `GROQ_MODELS` | Models in fallback order, comma-separated |
| `FRONTEND_ORIGIN` | Allowed website address(es) for CORS |
| `SCHOLARSHIPAPI_KEY` | Optional: live Australia and New Zealand scholarship listings |

**Frontend (`frontend/.env.local`)**

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | The backend's URL |

## ☁️ Deployment

1. **Backend on Render:** root directory `backend`, build `pip install -r requirements.txt`, start `uvicorn app.main:app --host 0.0.0.0 --port $PORT`. Set `GROQ_API_KEY` and `FRONTEND_ORIGIN=https://<your-frontend-domain>`.
2. **Frontend on Vercel:** root directory `frontend`, framework Next.js, set `NEXT_PUBLIC_API_URL` to the Render URL.

> ⏱️ On Render's free plan the backend sleeps when idle, so the first request can take 30 to 60 seconds.

## ⚠️ Disclaimer

Compatibility scores are AI estimates, not scientific predictions. Admission, scholarship and job information is general guidance. Always confirm requirements, deadlines and funding with the institution or provider.

## 👤 Author

[**Qazi Jawad Zaheer**](https://www.linkedin.com/in/qazijawadzaheer/)
