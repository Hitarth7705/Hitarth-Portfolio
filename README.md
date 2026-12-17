# Hitarth Purani — MERN Portfolio

Complete source project for a responsive, dark **Obsidian & Lime Bento Grid** developer portfolio and private portfolio management studio.
Website: https://hitarth-portfolio-rfixroazx-hitarthpurani007-5584s-projects.vercel.app/
## What's inside

- Public website: Home, Work (category/search filters and project details), About (skills, education, certifications, optional experience), Journal (published articles), Contact.
- MERN API: MongoDB persistence with validated portfolio sections, secure admin sign-in, contact inbox, PDF/image uploads, approximate visit counts, and optional SMTP notifications.
- Admin: overview, editable profile/education/projects/skills/certificates/experience/articles, messages and media library. Create, edit, reorder and remove entries; save each section to publish it.
- GitHub: public profile link and recent public repositories on the Work page when the GitHub API is reachable (no API token required; cached for 15 minutes).
- Design: responsive bento cards, lime accents, spotlight hover, Framer Motion, GSAP/Lenis smooth scrolling, Tailwind plus custom CSS, reduced-motion support, responsive menu and SEO metadata.
- Pre-filled content: Smart Interview Preparation Platform, MusePath, Money Tracker, KreolCulture and FinPilot; MCA/BCA and Vanderbilt/IBM certificates based on your supplied project background.

**Personalization:** The photo, actual project screenshots, resume, LinkedIn, public email, certificate verification links and experience details are not invented. Add your own in Admin. Until images are uploaded, the site displays an initials monogram and clearly labeled concept previews. No example articles or experience are published as yours. Review the pre-filled project descriptions and statuses before publishing.

## Requirements

- Node.js 22 LTS (or Node.js >= 20.19), npm and Git.
- MongoDB Community Server locally, OR your own MongoDB Atlas database/user/connection string.
- Windows PowerShell / VS Code (commands below are for PowerShell).

No subscription, paid API, or premium template is required by the code. Hosting providers' free-tier availability and limitations may change.

## Quick start (Windows)

1. Extract the ZIP to `D:\Portfolio` (the archive contains the top-level `Hitarth-Portfolio` folder).
2. Open the extracted folder in VS Code. In its terminal:

```powershell
cd D:\Portfolio\Hitarth-Portfolio
npm ci
Copy-Item backend\.env.example backend\.env
Copy-Item frontend\.env.example frontend\.env
```

If you extracted the folder elsewhere, change the path. npm installs dependencies for both workspaces from the root; do not install separately.

3. Create a secret:

```powershell
node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"
```

4. Open `backend/.env` and fill in your own values:

```dotenv
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/hitarth_portfolio
JWT_SECRET=PASTE_YOUR_GENERATED_SECRET_HERE
ADMIN_EMAIL=your_actual_admin_email
ADMIN_PASSWORD=YOUR_UNIQUE_PASSWORD_AT_LEAST_12_CHARACTERS
CLIENT_ORIGINS=http://localhost:5173,http://127.0.0.1:5173,http://localhost:4173,http://127.0.0.1:4173
TRUST_PROXY=0
```

Use an actual valid email address for ADMIN_EMAIL. Do not copy placeholder secrets into a production environment. Quote dotenv values containing spaces or #. Never commit .env.

### Connecting MongoDB

**Option A — Local:** Install MongoDB Community Server and ensure its MongoDB service is running. The URI above uses a database called `hitarth_portfolio`, which is created when data is first written.

**Option B — Atlas:** Create a cluster, a database user with read/write access to your portfolio database and an IP access rule for your machine. Copy the driver's connection string, insert the percent-encoded database-user password, and specify the database name `hitarth_portfolio` before the query string. Paste it into MONGO_URI. Your Atlas website login password is not necessarily your database-user password.

Keep Atlas credentials private and allow only necessary network access.

5. Create your private admin account and insert initial content:

```powershell
npm run seed
```

The seed is idempotent: it does not overwrite existing edits or reset an existing account by default.

6. Run the project from the root:

```powershell
npm run dev
```

- Website: http://127.0.0.1:5173
- Admin: http://127.0.0.1:5173/admin
- API health: http://127.0.0.1:5000/api/health

Sign in using the ADMIN_EMAIL and ADMIN_PASSWORD you entered in your local .env. There is no public admin registration or pre-installed password. Consider removing ADMIN_PASSWORD from the server's environment after seeding; only the password hash is stored by MongoDB.

### Frontend-only preview

If you only want to inspect the design without configuring a database yet:

```powershell
npm run dev -w frontend
```

The website loads bundled preview content if the API is not reachable. The admin, contact submissions and analytics require the actual backend and database. The footer displays "Preview content" when the backend has not connected.

## Set up your content

1. In the admin dashboard, open **Profile & education**.
2. Set your real contact/social links, headline and bio. Upload a profile photo and resume PDF (up to 8 MB per file).
3. In **Projects**, edit descriptions, URLs, the featured checkbox and display order. Upload actual project screenshots.
4. Edit **Skills**, **Certifications** and **Experience**. Add verification links and actual dates.
5. Create articles in **Journal** and check "Publicly visible" only when ready.
6. Use **Inbox** to read or delete contact messages, and **Media** to manage uploads.

Every section has its own Save changes button. Collapsed items remain in the form. Separate technologies with commas. Media uploads are immediately stored in the database; save the content form to attach their URLs. Remove references from the portfolio before deleting a media file. Save your changes before changing admin sections.

To reset your own admin password, update ADMIN_PASSWORD in backend/.env and run:

```powershell
npm run seed -w backend -- --reset-password
```

Rotating JWT_SECRET invalidates existing admin tokens. Do not rotate it accidentally across multiple server instances unless you want sessions to expire.

## Optional contact email notifications

All valid contact messages are stored in MongoDB, even with no SMTP configuration.

To enable notifications, enter an SMTP provider's host/port, username, password or app password, sender and receiving email in `backend/.env`. If email delivery fails, the backend logs the failure and the stored message remains in Inbox. Many free hosts block outbound SMTP; do not depend on it for message retention.

## Build and tests

```powershell
npm test
npm run build
npm start
```

The production Express server serves both the built frontend and the API at http://localhost:5000 when frontend/dist exists. Do not use an old VITE_API_URL from another project for this mode; leave it blank for same-origin /api.

`npm test` contains seven validation/security tests and an HTTP smoke test using mocked database methods. They cover content schemas, safe links, unique slugs, published status, contact validation, upload signatures, login, authenticated editing, visits and contact submissions. The suite does not prove external SMTP, live GitHub availability or MongoDB deployment connectivity.

### Manual end-to-end test with MongoDB

- Confirm /api/health returns {"ok":true}.
- Sign in and edit a project, then refresh the public Work page.
- Submit a contact form and confirm the message is visible in Inbox.
- Upload a PNG project image and PDF resume, save the form and verify the public links.
- Publish a journal article, then unpublish it and verify its route is no longer public.
- Sign out and ensure the admin does not expose protected data.
- Verify the public pages on both desktop and mobile.

## API reference

| Method | Route | Access |
| --- | --- | --- |
| GET | /api/health | Public |
| GET | /api/portfolio | Public (only published articles) |
| GET | /api/github | Public (cached repositories) |
| POST | /api/contact | Public, rate-limited |
| POST | /api/visits | Public, rate-limited |
| GET | /api/media/:id | Public uploaded media |
| POST | /api/admin/login | Public, rate-limited |
| GET | /api/admin/portfolio | Admin |
| PUT | /api/admin/portfolio/:section | Admin |
| GET | /api/admin/messages?page=1 | Admin |
| PATCH/DELETE | /api/admin/messages/:id | Admin |
| GET | /api/admin/stats | Admin |
| POST/GET | /api/admin/media | Admin |
| DELETE | /api/admin/media/:id | Admin |

Admin API requests require `Authorization: Bearer <token>`. Media upload uses multipart form-data with the field name `file`.

## GitHub (main branch)

Create an empty repository in your GitHub account first. From the extracted project root:

```powershell
git init
git add .
git commit -m "Build MERN Bento Grid portfolio"
git branch -M main
git remote add origin https://github.com/Hitarth7705/YOUR_REPOSITORY_NAME.git
git push -u origin main
```

Replace YOUR_REPOSITORY_NAME. Verify `git status` and never add .env files or personal credentials. If a remote already has commits, pull/merge first; do not force-push blindly.

## Deployment

### Option 1 — Simplest: Render for the complete MERN website

Push to GitHub, connect the repo as a Node web service, and set:
- Root directory: repository root
- Build: `npm ci --include=dev && npm run build`
- Start: `npm start`
- Health check: `/api/health`
- Environment: `MONGO_URI`, unique `JWT_SECRET`, `CLIENT_ORIGINS` (your exact HTTPS site origin, no trailing slash), `TRUST_PROXY=1` if one platform proxy sits between visitors and Express.

The supplied render.yaml is an optional starting configuration. Choose a plan that meets your budget; review any charges before publishing. Allow the deployment service to access Atlas using appropriate network rules. Use the production URL once supplied by the hosting platform. Run the seed from your computer using the same production Atlas URI; the seed does not require the deployed service to be running.

### Option 2 — Vercel frontend + Render backend

For Render: build/start the service as above and set CLIENT_ORIGINS to the exact Vercel domain. Add any additional intended origins as comma-separated values. Do not use *.

For Vercel: import the repository, keep the repository root, and use the provided root vercel.json:
- Install command: `npm ci`
- Build command: `npm run build`
- Output directory: `frontend/dist`
- VITE_API_URL = https://YOUR_RENDER_SERVICE.onrender.com/api

Redeploy after env changes. For local development leave VITE_API_URL blank. Vercel's SPA rewrite allows direct links to the React pages. Verify /work, /admin, API calls, image links, uploads and resume downloads after deployment. Set a custom domain and corresponding canonical/Open Graph URL if desired.

## Security and privacy notes

- bcrypt password hashes, short-lived signed JWTs, per-IP rate limiting, CORS allowlist, Helmet headers and zod validation.
- Admin tokens are stored in sessionStorage for developer simplicity; production sites should consider an HttpOnly cookie/session approach with appropriate CSRF protection and periodic security review.
- Visitor analytics count approximate sessions (one client event per day per browser tab session). Counts can be inflated and are not unique people. No raw IP addresses are retained by the application analytics model; hosts may keep server access logs.
- Contact form stores visitor-provided name, address, subject and message. Review applicable privacy obligations and retention before public launch. Do not collect sensitive information.
- Uploaded files are publicly readable by their random MongoDB ID. Only upload content intended for public portfolio use. Files are limited to JPEG/PNG/WebP/PDF signatures and 8 MB, not malware-scanned. For high-risk/public multi-user uploads, add scanning and object storage.
- Single-admin/low-traffic design. In-memory rate limits and GitHub cache are per server instance. Assets are stored separately in MongoDB; back up your database and monitor storage limits.
- External fonts are optional and have system fallbacks. API availability, email, hosting and project demo URLs depend on external services.
