# Verification

Run from root with Node.js installed:
- npm ci
- npm test
- npm run build

Automated suite: 8 passing tests (7 schema/validation tests and one HTTP smoke test with mocked MongoDB methods).
Production Vite build: successful.

The local MongoDB executable was unable to start inside the build environment (operation not permitted). Real Atlas/local MongoDB persistence, external SMTP, GitHub API availability and hosting were not tested end-to-end. The README describes the steps to verify these using your own database and credentials.

Browser smoke checks (Chromium, production build):
- Desktop home and mobile layout rendered and inspected.
- Project category filter, project detail routing, About and mobile navigation passed.
- No runtime JavaScript errors in the tested public flow.
- Admin login form, dashboard, project field editing and saving, inbox and sign-out passed against HTTP response fixtures. No real admin credentials or MongoDB database were used for the browser fixture test.
