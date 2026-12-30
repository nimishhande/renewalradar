# RenewalRadar

RenewalRadar is a vendor and subscription renewal management platform for small businesses. It pairs a React dashboard with a remote MCP (Model Context Protocol) server backed by Supabase, so vendor records can be managed two ways:

- **Dashboard** — a web UI for adding, viewing, and editing vendors directly.
- **Claude (natural language)** — connect RenewalRadar's MCP server as a custom connector in Claude and manage vendors conversationally (e.g. *"Add Figma as a vendor, ₹24,000/year, renews 15 March 2027"*).

Both paths write to and read from the same Supabase Postgres database, so changes made one way are immediately visible the other way.

> **Status:** Deployment configuration is prepared but the app has not yet been deployed to Vercel/Render. This README documents both local setup and the deployment steps for when you're ready to ship.

---

## Using the already-deployed instance (shared)

If you just want to try RenewalRadar without setting up your own Supabase/Render/Vercel project, use the instance already deployed for this team. This is a **shared** instance — see the caveats in [Security notes](#security-notes) before relying on it for anything beyond a quick demo.

**Dashboard (web UI):**
```
URL:      https://renewalradar-mu.vercel.app/
Email:    test@renewalradar.com
Password: ABC@123
```
This login is shared across everyone using the deployed instance, not per-person. Anyone with these credentials can view and edit all vendor records.

> The current password (`ABC@123`) is a weak demo password. If this instance is used beyond a one-off demo, change it in Supabase → Authentication → Users, and update it here for the team.

**Claude connector (MCP server):**
```
Server URL:     https://renewalradar-mcp.onrender.com/mcp
Sign-in method: API key
Header:         Authorization: Bearer <667c1f26fab92529c772249aea62b216e67d6180a947fac0270d535708cfc319>
```

If you'd rather run an isolated copy with your own data, your own login, and your own token instead of using this shared instance, skip ahead to [Local setup](#local-setup) and [Deployment](#deployment) below.

---

## Architecture

```
┌──────────────┐        ┌───────────────────┐        ┌────────────┐
│   Browser     │  ───▶  │  Frontend (React)   │  ───▶  │  Supabase   │
│  (dashboard)  │        │  Vite + Tailwind     │        │  Postgres   │
└──────────────┘        │  → Vercel           │        │  + Auth     │
                         └───────────────────┘        └─────┬──────┘
                                                             │
┌──────────────┐        ┌───────────────────┐               │
│    Claude     │  ───▶  │  MCP server (Node)  │  ───────────┘
│  (connector)  │        │  TypeScript, Streamable│
└──────────────┘        │  HTTP → Render       │
                         └───────────────────┘
```

- **Frontend** talks to Supabase directly using the publishable (anon) key, gated by Row Level Security (RLS) and a signed-in Supabase Auth session.
- **MCP server** talks to Supabase using the privileged service-role key, server-side only, and is the only thing Claude ever talks to.
- Claude never has direct database access and never holds the service-role key — it only holds a bearer token scoped to the MCP server's own auth check.

---

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite, JavaScript, Tailwind CSS |
| Database | Supabase (PostgreSQL + Auth + RLS) |
| MCP backend | Node.js, TypeScript, official MCP SDK, Streamable HTTP transport |
| Frontend hosting | Vercel |
| MCP server hosting | Render |

No AI/LLM API is called from within this application's own code (no OpenAI/Anthropic/Gemini keys anywhere in this repo). Natural-language interpretation happens entirely on the user's own Claude account; our backend only validates input, performs database operations, and returns structured results.

---

## Project structure

```
renewalradar/
├── frontend/              # React dashboard → deploys to Vercel
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   └── lib/supabaseClient.js
│   ├── vercel.json        # SPA fallback for deep links
│   └── .env.example
├── mcp-server/             # MCP server → deploys to Render
│   ├── src/
│   │   ├── index.ts
│   │   ├── health.ts
│   │   ├── db/supabaseClient.ts
│   │   └── tools/           # add_vendor, list_vendors, update_vendor
│   ├── render.yaml
│   └── .env.example
├── supabase/
│   └── migrations/
│       └── 20261229000000_vendors_authenticated_rls.sql
└── README.md
```

---

## Prerequisites

Before setting this up yourself, create accounts for:

- [Supabase](https://supabase.com) — free tier is sufficient for development/demo use
- [Vercel](https://vercel.com) — for frontend hosting (only needed at deploy time)
- [Render](https://render.com) — for MCP server hosting (only needed at deploy time)
- A Claude account with access to **custom connectors** (needed to test the Claude-side integration)

You'll also need Node.js ≥ 18 installed locally.

---

## Local setup

### 1. Clone and install

```bash
git clone <this-repo-url>
cd renewalradar

cd frontend && npm install
cd ../mcp-server && npm install
```

### 2. Create your own Supabase project

1. Create a new Supabase project. Use a **dedicated, fictional/demo project** — do not point this at a production database containing real customer data (see [Security notes](#security-notes) below for why).
2. In the SQL Editor, run your schema migration to create the `vendors` table (see `supabase/migrations/` or your own schema setup if starting fresh).
3. **Run the RLS migration manually** — this is not run automatically by the app or any deploy step:
   ```
   supabase/migrations/20261229000000_vendors_authenticated_rls.sql
   ```
   This enables Row Level Security, revokes table privileges from `anon`/`PUBLIC`, and grants CRUD access only to `authenticated` Supabase users. Read it before running it — see the caveats in [Security notes](#security-notes).
4. In **Project Settings → API**, copy your Project URL and your two keys:
   - **Publishable/anon key** — safe for the browser, goes in the frontend
   - **Secret/service-role key** — full privileged access, goes **only** in the MCP server's environment, never in frontend code or git

### 3. Create a test login user

There is **no public sign-up flow** in this app by design. Dashboard access requires an existing Supabase Auth user.

In Supabase: **Authentication → Users → Add user** (or invite by email). Create a test account for yourself, e.g.:

```
Email:    youremail+renewalradar@yourcompany.com
Password: <choose your own strong password here>
```

Do not reuse a real personal password, and do not commit real credentials to this repo or to any shared doc. Each teammate setting this up locally should provision their own Supabase Auth user rather than sharing one login.

### 4. Configure environment variables

**`frontend/.env`** (copy from `frontend/.env.example`):
```
VITE_SUPABASE_URL=<your Supabase project URL>
VITE_SUPABASE_ANON_KEY=<your Supabase publishable/anon key>
```

**`mcp-server/.env`** (copy from `mcp-server/.env.example`):
```
SUPABASE_URL=<your Supabase project URL>
SUPABASE_SERVICE_ROLE_KEY=<your Supabase service-role key>
MCP_AUTH_TOKEN=<generate your own — see below>
MCP_ALLOWED_HOSTS=localhost
PORT=3000
```

Generate your own `MCP_AUTH_TOKEN` — it must be at least 32 characters; the server refuses to start otherwise:

```bash
openssl rand -hex 32
```

Never commit either `.env` file. Confirm `.gitignore` covers them before your first commit.

### 5. Run locally

```bash
# Terminal 1 — MCP server
cd mcp-server
npm run build
npm start
# confirm: curl http://localhost:3000/health → {"status":"ok","db":"connected"}

# Terminal 2 — Frontend
cd frontend
npm run dev
# open the printed localhost URL, sign in with the Supabase Auth user you created above
```

---

## Deployment

### Vercel (frontend)

1. Import this repo into Vercel.
2. Set **Root Directory** to `frontend`, framework preset **Vite**.
3. Build command: `npm run build`. Output directory: `dist`. Install command: `npm ci`.
4. In Project Settings → Environment Variables, set for Production (and Preview if needed):
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   
   **Never** set `SUPABASE_SERVICE_ROLE_KEY` or `MCP_AUTH_TOKEN` in Vercel — the frontend has no legitimate use for either, and exposing them here would leak privileged credentials into client-side code.
5. `frontend/vercel.json` already provides the SPA fallback for deep links — no extra config needed.

### Render (MCP server)

1. Create a **Blueprint** from the repository root using `render.yaml`. It defines a web service with Root Directory `mcp-server`. Automatic deploys are disabled in the Blueprint by design — redeploy manually when you want to ship a change.
2. Build command: `npm ci --include=dev && npm run build`. Start command: `npm start`. Health check path: `/health`.
3. Render supplies `PORT` automatically — do **not** set a fixed `PORT` yourself; the server binds to `0.0.0.0` in production.
4. Set these environment variables in Render:
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `MCP_AUTH_TOKEN` (≥ 32 characters — the server will refuse to start otherwise)
   - `MCP_ALLOWED_HOSTS` — the **exact** Render hostname, no scheme, no path (e.g. `renewalradar-mcp.onrender.com`)
   
   `NODE_ENV=production` and `NODE_VERSION=24.24.0` are already set by the Blueprint.
5. Render terminates TLS for you. The connector URL you'll give Claude is the service's public HTTPS URL plus `/mcp`:
   ```
   https://<your-render-host>/mcp
   ```

---

## Connecting RenewalRadar to Claude

Once the MCP server is deployed (or running locally with a tunnel, for testing):

1. In Claude, go to **Settings → Connectors → Add custom connector**.
2. **Server URL:** `https://<your-render-host>/mcp`
3. **Sign-in method:** API key
4. **Header:** `Authorization: Bearer <your MCP_AUTH_TOKEN>` — use the same value you set in Render's environment variables, not a new/different one.
5. Save and enable the connector. Claude will now be able to call `add_vendor`, `list_vendors`, and `update_vendor` directly.

> Note: OAuth is not implemented for this connector — static bearer-token auth only. The server returns a Bearer challenge so compliant clients (including Claude) can detect this requirement automatically.

Test it by asking Claude something like: *"List all vendors"* or *"Add a vendor called Notion, ₹18,000/year, renews 1 December 2027."* Confirm the change shows up in the dashboard too.

---

## Security notes

Read this before giving anyone else access to your deployed instance.

- **Shared credential, not per-user auth.** The MCP bearer token is a single shared secret. Everyone who has it gets the same full access to the `vendors` table — there is no per-user permission model on the Claude/MCP side. Treat the token like a master password: don't post it in chat, docs, or tickets.
- **Demo data only.** Use a dedicated, fictional Supabase project for this setup. Do not point it at a database containing real customer or production data.
- **Shared workspace, not multi-tenant.** The RLS migration (`20261229000000_vendors_authenticated_rls.sql`) grants every authenticated dashboard user access to *all* vendor rows — there's no owner column or tenant isolation. It is not safe to use as-is for customer data that needs to stay separated between organizations or users. Designing an ownership/tenant model is required before any real multi-customer deployment.
- **Key separation is load-bearing, not cosmetic.** The service-role key and MCP auth token must only ever live in Render's server-side environment variables — never in the frontend, never in Vercel, never committed to git. The publishable/anon key is the only Supabase credential the frontend should ever see.
- **Minimum token length is enforced deliberately.** The production MCP server refuses to start without an `MCP_AUTH_TOKEN` of at least 32 characters and a configured `MCP_ALLOWED_HOSTS` list — don't work around this by using a short token or wildcarding the host list.

---

## Troubleshooting

| Symptom | Likely cause |
|---|---|
| Dashboard loads but can't read/write vendors | RLS migration not yet run, or wrong Supabase keys in `frontend/.env` |
| MCP server returns 401 from Claude | Bearer token mismatch between Render env var and Claude connector config |
| MCP server won't start | `MCP_AUTH_TOKEN` shorter than 32 chars, or `MCP_ALLOWED_HOSTS` unset |
| `fetch failed` / DNS error on Supabase calls | Double-check `SUPABASE_URL` — copy it directly from Supabase's dashboard rather than retyping it |
| Frontend shows a blank "sign in" with no public sign-up | Expected — provision a Supabase Auth user manually, there's no self-serve signup by design |
