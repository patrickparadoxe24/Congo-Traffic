# Congo Traffic R088 — Netlify deployment
Publish this public-only portal via GitHub and the existing Netlify project, not the private hosted-server folder. The build runs the tests and exports the four-file allowlisted public directory plus the /api/status Netlify function. The only publicly advertised app is the worldwide customer app. The welcome page offers customer signup, sign-in, copy/share, and installation when ready. All staff and management launcher links and hierarchy-issued staff signup links remain inside the authorized backend. There is no public staff signup or app directory.

Set CT_EXPECTED_PILOT_ID to the verified hosted R088 backend identifier before sign-in, signup and direct customer installation activate. The public portal uses https://traffic.paradoxgraphicdesign.store as the temporary backend hostname; keep the backend separate and use trusted HTTPS. The welcome link can be shared even when the backend is offline. Credentials go directly to the verified HTTPS backend, not Netlify. Private server code, DB credentials, records and backups must never be published here.

Live site: https://congo-traffic.netlify.app/
