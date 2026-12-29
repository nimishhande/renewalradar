RenewalRadar is a vendor and subscription renewal management platform for small businesses, with a React dashboard and a remote MCP server backed by Supabase, allowing users to manage vendor records both through the dashboard and through natural language via Claude.

## Deployment preparation

Deployment configuration is prepared but has not been deployed.

### Vercel frontend

- Set the Vercel project Root Directory to `frontend` and use the Vite framework preset.
- Build command: `npm run build`. Output directory: `dist`. Install command: `npm ci`.
- Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in Vercel Project Settings for Production and Preview as needed. The publishable/anon key is intended for the browser; never set `SUPABASE_SERVICE_ROLE_KEY` or `MCP_AUTH_TOKEN` in Vercel.
- `frontend/vercel.json` provides the SPA fallback for deep links.

### Render MCP service

- Create a Blueprint from the repository root using `render.yaml`; it defines a web service whose Root Directory is `mcp-server`. Automatic deploys are disabled in the Blueprint.
- Build command: `npm ci --include=dev && npm run build`. Start command: `npm start`. Health check path: `/health`.
- Render supplies `PORT`; the server binds to `0.0.0.0` in production. Render terminates TLS, so use the service's public HTTPS URL for the connector: `https://<render-host>/mcp`.
- Configure `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `MCP_AUTH_TOKEN`, and `MCP_ALLOWED_HOSTS` in Render. `NODE_ENV=production` and `NODE_VERSION=24.24.0` are set by the Blueprint. `MCP_ALLOWED_HOSTS` must contain the exact Render hostname, without scheme or path. Do not set a fixed `PORT` in Render.
- Keep the service-role key and MCP token only in Render's server-side environment. The production server refuses to start without an MCP bearer token of at least 32 characters and an allowed-host list.

### Claude connector authentication and data boundary

Claude custom connectors support an API-key sign-in method with `Authorization: Bearer <token>`, which matches the server's static bearer-token check. Configure the connector's sign-in method as **API key**, send it as **Authorization: Bearer**, and enter the Render-side `MCP_AUTH_TOKEN` in Claude's connector settings. The endpoint returns a Bearer challenge for clients to detect this requirement. OAuth is not implemented.

This is a shared credential, not per-user authorization: every connector user with the key receives the same privileged access to the vendors table. Use only a dedicated fictional demo Supabase project with non-customer data. Do not treat this configuration as production-ready multi-tenant access; real customer deployment requires user identity, tenant-scoped authorization, and appropriately restricted database access.

## Frontend sign-in and RLS setup

- The frontend requires an existing Supabase Auth email/password user; there is no public sign-up flow. Provision test or team users from Supabase Auth before signing in.
- Before authenticated dashboard reads or CRUD can work, review and run `supabase/migrations/20261229000000_vendors_authenticated_rls.sql` manually in the Supabase SQL Editor. It enables RLS, removes table privileges from `anon`/`PUBLIC`, and grants CRUD to `authenticated`.
- That migration implements a shared workspace: every authenticated user can access all `vendors` rows. It does not add an owner column or provide per-user/tenant isolation. Do not use it for customer data requiring isolation without designing an ownership model first.
- The migration is not run by the application or deployment configuration. The frontend uses the publishable key and the signed-in Supabase session; the service-role key remains server-side only.
