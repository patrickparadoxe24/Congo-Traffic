# Congo Traffic R089 — Netlify customer PWA
Publish this public-only portal via GitHub and the existing Netlify project, never the private hosted-server folder. The build tests and exports an allowlisted nine-file public directory and the /api/status serverless function. The app manifest, icons and public-only service worker make the website installable as a PWA on compatible Android, Apple and laptop browsers. The public shell can open offline after caching, but sign-in, signup and transport transactions require the verified hosted backend.

The customer selects Road, Water, Train or Air. That choice is carried to the real backend login/signup and its transport branch selection. One shared customer account covers all four services; it is not necessary to create four accounts. Only the customer app is publicly listed. All staff and management launcher links and hierarchy-issued staff signup links remain inside the authenticated backend.

Set CT_EXPECTED_PILOT_ID to the verified hosted R089 backend identifier before real sign-in and signup activate. The backend origin is https://traffic.paradoxgraphicdesign.store. Credentials go directly to the verified HTTPS backend, not Netlify. Private server code, DB credentials, records and backups must never be published here. The public site does not issue native APK/IPA files or store packages.

Live site: https://congo-traffic.netlify.app/

R090: public customer welcome hides technical diagnostics and the directory. Contact details are managed in the private application and fetched only through the pinned read-only /api/contact function. The website fallback is the published Netlify site; no invented email or address. Install options expand only on request. The R089 compatible backend readiness gate stays intact.

### R091
Customer-only welcome with the DRC flag background, clickable registration availability bridge and direct PWA prompt where supported. Actual customer accounts and profile pictures belong to the verified private backend, never to the public site. R089 remains compatible, but R091 private code is needed for photo/profile editing. Do not publish the private server or secrets to GitHub.

### R093
The public customer website supports R092 and R093 hosted pilots. The read-only readiness endpoint permits credential-free cross-origin checks from the private management workspace. This does not enable cross-origin account authentication. Private signup and staff app links remain inside the authorized management workspace. No public app link is released until the local server and the Netlify readiness endpoint verify the same HTTPS origin. The Netlify build excludes legacy Cloudflare worker files; no Cloudflare deployment is required for the direct Caddy-hosted server.
