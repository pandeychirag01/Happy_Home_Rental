# Happy Home Rental — Property Inventory & Brokerage CRM

Full-stack real estate rental brokerage CRM built with **React + Vite + Tailwind CSS** (`frontend/`) and **Node.js + Express + PostgreSQL** (`backend/`).

## Project Structure

- `frontend/` — React SPA (Vite, Tailwind CSS, Lucide icons)
- `backend/` — Express 5 REST API with PostgreSQL (`pg`), Zod validation, Helmet, rate limiting, and HttpOnly cookie JWT authentication

## Setup & Running Locally

### 1. Backend (`backend/`)
```bash
cd backend
cp .env.example .env
# Fill in DATABASE_URL, a strong JWT_SECRET, and CLOUDINARY_* credentials in backend/.env
npm install
npm run dev
```
The API listens on `http://localhost:5000/api`.

### 2. Frontend (`frontend/`)
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
The web app runs on `http://localhost:3000` and proxies `/api` to `http://localhost:5000`.

## Deploying a Free Demo on Render

The root `render.yaml` defines one free Node web service that builds and serves both the Vite frontend and Express API on the same origin. Deploy it as the Blueprint's **Web Service**, not as a Render Static Site: a Static Site does not run the API and will return 404s for direct SPA routes unless separately configured. The Express web service provides the SPA fallback for non-API GET requests while leaving `/api` requests to the API.

To deploy it, connect this GitHub repository in Render and create a Blueprint from the `master` branch. During setup, enter `DATABASE_URL` for a dedicated Happy Home Rental PostgreSQL database and set a strong `INITIAL_ADMIN_PASSWORD` directly in Render; do not commit these values. Render generates `JWT_SECRET`.

The database account must have permission to create and grant the `happy_home_app_runtime` role used by the app's row-level security. If the database uses a self-signed TLS certificate, set `PG_SSL_REJECT_UNAUTHORIZED=false` in Render only as required by that provider. If using Render Postgres, place the web service in the same region and use the database's internal URL.

The first startup creates `admin@happyhomerental.in` only when the database has no Admin account. `INITIAL_ADMIN_PASSWORD` is used only for that initial seed. Cloudinary credentials are optional, but required for media uploads. Render's free web service sleeps after 15 minutes without traffic; free Render Postgres expires after 30 days, so use a persistent database for real customer data.

## Security Notes
- Authentication uses `httpOnly`, `SameSite=Lax` cookies (`hh_token`) instead of `localStorage`.
- Public self-registration is disabled; new staff request access via **Request Staff Account** and are activated by an Administrator.
- Password resets are Administrator-managed via **Staff & Access Control -> Team Accounts**, and logged-in users can update their own password in their Profile modal.
- Public property sharing (`/api/properties/gallery/:code`) strictly strips owner/broker contact details and internal notes.
- Staff accounts are checked against their active database status on every API request. Deactivation revokes subsequent access while retaining the account and its records. Deleting a staff account permanently revokes access by marking the account deleted; the account row remains as an audit/ownership reference, and its client, visit, share-history, and property records are not deleted.
- Client records are scoped to their staff owner with PostgreSQL Row Level Security (RLS); Admins can access all clients and reassign them to an active staff account. Startup migration assigns legacy clients only when their existing staff name matches exactly one staff account; ambiguous or unattributed records are preserved and remain Admin-only until assigned. Site visits and share history use the same owner scope to avoid exposing client contact details indirectly.
- Request queries run under the dedicated `happy_home_app_runtime` role (`NOLOGIN`, `NOBYPASSRLS`) with transaction-local authenticated identity, so a privileged deployment connection cannot bypass the client RLS policies.
- Deal records are RLS-scoped to their linked client owner. Staff can create deals only for their own client leads; Admins can access all deals, while deal editing and deletion remain Admin-only. Every new deal must be linked to a client lead.
- Staff performance shows monthly brokerage marked Received/Paid, credited to the confirming staff member, against a monthly target configured by an Admin. Staff performance profiles are linked to accounts only on unique name matches; Admins can correct or assign links in the performance report. Existing targets are left unset rather than backfilled with invented values; the Admin report identifies incomplete target setup.
- Deal creation is available to Staff for their own client leads and to Admins for any client; deal editing and deletion are Admin-only in both the API and PostgreSQL RLS. Locality management is Admin-only; linked localities cannot be renamed or deleted, but can be deactivated.
- The workspace uses separate routes: `/properties`, `/clients`, `/visits`, `/deals`, `/workflow`, and `/admin/staff`. Browser exit confirmation uses the browser's native `beforeunload` prompt, which is not shown for internal SPA navigation.

The backend is PostgreSQL-based (not Supabase); its startup schema initialization enables and maintains the RLS policies described above.
