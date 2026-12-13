# Loomline

A Gen-Z clothing storefront: **Next.js** (TypeScript, Tailwind, shadcn/ui) frontend + **FastAPI** backend on **MongoDB**.

```
limoline/
├── frontend/   Next.js app  -> deploy to Vercel
└── backend/    FastAPI API  -> deploy to Render
```

## Features
- Cookie-based auth (Argon2 password hashing, JWT in an HttpOnly cookie), signup / login / logout
- Product listing with server-side filters, sorting and pagination; product detail pages with reviews
- Cart (per user), coupons, checkout with saved delivery address, order placement (cash on delivery) and order history

## Run locally

Needs Node 20+, Python 3.12+ and a local MongoDB.

```bash
# backend  ->  http://localhost:8000/docs
cd backend
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env          # then set JWT_SECRET (command is in the file)
python -m scripts.seed_products   # loads the mock catalog into MongoDB
uvicorn app.main:app --reload

# frontend  ->  http://localhost:3000
cd frontend
npm install
cp .env.example .env.local
npm run dev
```

## Deploy

The browser only talks to `/api/*` on the frontend's own domain; Next.js rewrites it to the backend
(`next.config.ts`). That keeps the auth cookie first-party, so it works across Vercel + Render.

**Backend (Render, Web Service, root directory `backend`)**
- Build: `pip install -r requirements.txt`
- Start: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
- Use a hosted MongoDB (e.g. Atlas) and set env vars:

  | Variable | Value |
  |---|---|
  | `MONGODB_URL` | your Atlas connection string |
  | `MONGODB_DB` | `loomline` |
  | `JWT_SECRET` | long random string (`python -c "import secrets; print(secrets.token_urlsafe(48))"`) |
  | `COOKIE_SECURE` | `true` |
  | `COOKIE_SAMESITE` | `lax` |
  | `CORS_ORIGINS` | your Vercel URL |

- Seed the catalog once against the hosted DB: `python -m scripts.seed_products` (with `MONGODB_URL` set).

**Frontend (Vercel, root directory `frontend`)**
- Set `NEXT_PUBLIC_API_URL` to the Render URL. It is read at build time (it feeds the `/api` rewrite), so redeploy after changing it.

## Known gaps
Stock isn't decremented on order, payments are cash-on-delivery only, and there's no rate limiting on login yet.
