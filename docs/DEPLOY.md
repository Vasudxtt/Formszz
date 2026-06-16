# Deployment Guide (Render)

Render is a good fit for this app — it can host all three pieces:

| Piece     | Render service type | Notes                                  |
| --------- | ------------------- | -------------------------------------- |
| Database  | **PostgreSQL**      | Managed; free tier expires in 30 days  |
| Backend   | **Web Service**     | Node; auto-injects `PORT`              |
| Frontend  | **Static Site**     | Vite build; needs an SPA rewrite rule  |

There is a one-click `render.yaml` blueprint in the repo root.

---

## ⚠️ The one thing to decide first: photo storage

Multer currently writes photos to `backend/src/uploads/` on the local disk.
**On Render that disk is ephemeral** — it is wiped on every deploy, restart, or
when a free instance spins down after inactivity. Uploaded photos would vanish.

Pick one before going live:

1. **Persistent Disk (smallest code change)** — attach a Render Disk mounted at
   the uploads path. Files survive deploys. Requires a **paid** instance
   (~$7/mo) since free instances can't have disks. Uncomment the `disk:` block
   in `render.yaml`.

2. **Object storage (recommended for production)** — store photos in
   **Cloudinary** (generous free tier), **AWS S3**, or **Supabase Storage**, and
   keep only the returned URL in `photo_url`. Swap `multer.diskStorage` for the
   provider's SDK (e.g. `multer-storage-cloudinary`). Scales, survives restarts,
   and works even if you run multiple instances.

For a class project/demo, the ephemeral disk is fine — just know photos reset on
redeploy.

---

## Option A — Blueprint (automated)

1. Push this repo to GitHub.
2. Render dashboard → **New +** → **Blueprint** → select the repo.
3. Render reads `render.yaml` and provisions the DB, API, and static site.
4. Load the schema once (see **Database schema** below).
5. Set the frontend `VITE_API_URL` to the API's real URL and redeploy (see
   **Wiring the frontend**).

## Option B — Manual (click-by-click)

### 1. Database
- **New + → PostgreSQL** → name it, pick a region, create.
- Copy the **Internal Database URL** (for the API) and the **External Database
  URL** (for loading the schema from your machine).

### 2. Backend (Web Service)
- **New + → Web Service** → connect the repo.
- **Root Directory:** `backend`
- **Build Command:** `npm install`
- **Start Command:** `npm start`
- **Health Check Path:** `/health`
- **Environment variables:**
  - `DATABASE_URL` = the **Internal** Database URL
  - `DATABASE_SSL` = `false` (internal connection; set `true` only if you use the
    external URL)
  - *(Do not set `PORT` — Render provides it and the app reads `process.env.PORT`.)*

### 3. Frontend (Static Site)
- **New + → Static Site** → connect the repo.
- **Root Directory:** `frontend`
- **Build Command:** `npm install && npm run build`
- **Publish Directory:** `dist`
- **Environment variable:** `VITE_API_URL` = your API URL,
  e.g. `https://student-management-api.onrender.com`
- **Redirect/Rewrite rule** (Settings → Redirects/Rewrites):
  `Source: /*` → `Destination: /index.html` → **Rewrite**. This keeps
  client-side routes from 404-ing on refresh.

---

## Database schema

Render does not run migrations for you. Load `schema.sql` once:

```bash
# from your machine, using the EXTERNAL database URL
psql "<EXTERNAL_DATABASE_URL>" -f backend/src/config/schema.sql
```

Or open the API service's **Shell** in the Render dashboard and run:

```bash
psql "$DATABASE_URL" -f src/config/schema.sql
```

---

## Wiring the frontend

`VITE_API_URL` is baked in at **build time** (Vite inlines `import.meta.env`).
So whenever you change it, you must **trigger a redeploy** of the static site —
editing the env var alone isn't enough.

Set it to the API's full origin **without** a trailing slash:
```
VITE_API_URL=https://student-management-api.onrender.com
```

---

## CORS

The backend currently allows all origins (`cors()`), which works out of the box.
To lock it down to just your frontend, set the origin explicitly in
`backend/src/app.js`:

```js
app.use(cors({ origin: process.env.CLIENT_URL }));
```
and add `CLIENT_URL=https://student-management-web.onrender.com` to the API env.

---

## Gotchas / notes

- **Free web services cold-start.** They spin down after ~15 min idle; the first
  request afterward takes ~30–60s. Fine for demos, not for production.
- **Free Postgres expires after 30 days.** Upgrade for anything you intend to keep.
- **`/uploads` 404 after redeploy** = the ephemeral-disk issue above, not a bug.
- The app already reads `PORT` from the environment, uses parameterized SQL, and
  generates admission numbers server-side — no code changes needed to deploy.

---

## Alternatives to Render

- **Railway / Fly.io** — similar all-in-one model; persistent volumes available.
- **Vercel/Netlify (frontend) + Render/Railway (API) + Neon/Supabase (Postgres)**
  — split setup; Neon/Supabase give a longer-lived free Postgres than Render.
- For object-stored photos, **Supabase** is convenient (Postgres + Storage together).
