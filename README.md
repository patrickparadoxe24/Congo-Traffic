# Congo-Traffic
DRC Congo Traffic Service — public application directory
This repository contains **only the public launch page and deployment health check**. The Python/PostgreSQL system, private configuration, backups, credentials and records must stay outside this public repository. The online site links to an isolated test environment; it does not authorize real payment or official administrative issuance.

## Cloudflare Git integration
For a **Pages** project connected to this repository: production branch `main`, framework preset None, build command `npm test`, build output directory `public`, repository root. Pages Functions in `functions/api/status.js` expose a sanitized availability check. If it is a **Workers Builds** project, the included Wrangler configuration serves `public` assets and the Worker status route; use the Cloudflare dashboard's existing repository connection and default Wrangler deploy command. Set the Worker name in Wrangler to match your existing Cloudflare project if necessary. For Pages, keep the dashboard-managed Pages build settings (the Wrangler file is for Workers, not Pages). No access tokens or secrets are committed.

Use a distinct public landing-page hostname such as `apps.paradoxgraphicdesign.store` (or the assigned Pages/Workers URL). Keep `traffic.paradoxgraphicdesign.store` exclusively routed through the Cloudflare Tunnel to the isolated R080/R081 Python origin. Do not attach the Pages project to that tunnel hostname, replace root or www records, or expose PostgreSQL or private administration.

## Verification
Run `npm test` for local fixture tests. GitHub Actions runs checks on commits. In Cloudflare, check the deployment status and assigned URL; then open the directory from mobile data. Buttons enable only when the backend reports the verified HTTPS isolated pilot ready. A green GitHub build alone is not evidence of a connected backend. The private operator must start the isolated pilot and connector, and verify HTTPS in Congo Traffic. No credentials or real payment details are collected on this site.
