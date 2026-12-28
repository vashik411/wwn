# React + Vite
# Fencing Manufacturer Website

Responsive React/Vite website and FastAPI service for WEAL WIRE NETTING, a fencing manufacturer established in 2011. Chain Link Fencing Solutions are the primary business focus. Company contact details, current product listings and verified specifications remain configurable through the authenticated admin workspace.

## Project layout

- `src/`: React pages, shared components, API client, SEO helpers and styles.
- `backend/app/api/`: public and admin REST routes.
- `backend/app/models/`: SQLAlchemy entities.
- `backend/app/schemas/`: Pydantic input/output validation.
- `backend/app/core/`: configuration, authentication and rate limits.
- `backend/tests/`: API and security behavior tests.

## Local development

Requirements: Node.js 20.19+ (or 22.12+) and Python 3.11+.

1. Install frontend packages with `npm install`.
2. Install backend packages with `python -m pip install -r backend/requirements-dev.txt`.
3. Copy `backend/.env.example` to `backend/.env`. Generate a secret with `python -c "import secrets; print(secrets.token_urlsafe(48))"` and put it in `SECRET_KEY`.
4. Create an admin password hash: from the project root run `python -m venv .venv` and activate it, install backend requirements, then run `cd backend` and `python -m app.create_admin`. Copy its output to `ADMIN_PASSWORD_HASH`; choose a unique `ADMIN_USERNAME` in the environment file. The password itself is entered interactively and is never stored in the repository.
5. From `backend/`, initialize the SQLite database with `python -m app.database.init_db`.
6. In one terminal from `backend/`, start the API with `python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000`.
7. In another terminal at the project root, run `npm run dev`. The Vite server proxies `/api` and `/uploads` to the local API.

The API docs are available at `/api/docs` in development. The public website runs at `http://localhost:5173`; the admin is at `/admin`. Admin login stays unavailable until credentials are configured. The app creates an empty profile and category labels, but no products, prices, reviews or company contacts.

## Database and production

SQLite is for local development. Set `DATABASE_URL` to a PostgreSQL SQLAlchemy URL such as `postgresql+psycopg://...` for production. Use a managed PostgreSQL service, TLS database connections, restricted network access, automated encrypted backups and scheduled restore tests. Schema creation is provided for local setup; use Alembic migrations for production schema changes rather than relying on `create_all`.

Deploy the static frontend and API behind HTTPS on the same site where possible. Configure `ENVIRONMENT=production`, a generated `SECRET_KEY`, `COOKIE_SECURE=true`, strong admin username/password hash, production `CORS_ORIGINS`, PostgreSQL `DATABASE_URL`, persistent private `UPLOAD_DIR`, and a shared Redis `RATE_LIMIT_STORAGE_URI` for multi-worker rate limits. Keep database and uploads outside the public web root except for validated generated image files. Configure a reverse proxy with request body limits, TLS, backups and access logging; do not expose the database port publicly.

Set `VITE_API_BASE_URL` at frontend build time only when the API is hosted on another trusted origin. In that case explicitly review cookie SameSite/CORS behavior and CSRF protections. Never commit `.env` files, signing keys, password hashes, user data or database backups.

### Vercel frontend

The root `vercel.json` deploys the Vite SPA from the repository root (`npm run build`, output directory `dist`) and routes client-side pages to `index.html`. This deploys only the frontend; Vercel does not run `backend/app` as part of this static deployment. Deploy the FastAPI backend separately with PostgreSQL and persistent upload storage, then set `VITE_API_BASE_URL` to that API's origin in Vercel's build environment. Set the API's `CORS_ORIGINS` to the exact production and preview frontend origins that should be allowed.

## Product and enquiry management

After signing in at `/admin`, add categories and products with only company-confirmed descriptions, material, sizes and specifications. Image uploads accept JPEG, PNG and WebP, enforce size and pixel limits, verify image contents and re-encode to WebP. Contact details and a Google Maps embed URL are editable under Company. Enquiries are stored in the API database and can be filtered by their status through the dashboard. Product/category/gallery write actions and enquiry status changes are audited.

Public enquiry endpoints are `POST /api/enquiries` and `POST /api/contact`. Product, category, company and gallery reads are available at `/api/products`, `/api/products/{id}`, `/api/categories`, `/api/company` and `/api/gallery`. Admin routes are under `/api/admin`; they require the HttpOnly JWT session cookie and a matching CSRF cookie/header on every mutation. Login is rate limited; access tokens expire after eight hours.

## Verification

From the project root:

```powershell
npm run build
npm run lint
Push-Location backend
python -m pytest
Pop-Location
```

Run `python -m pip audit` (install `pip-audit` as a development tool) and `npm audit` before releases; review and update dependency pins/lockfiles from trusted sources. Re-run security tests after auth, upload, database or CORS changes.

## SEO, assets and analytics

Page titles, descriptions, canonical URLs and Organization structured data use the centralized business profile and configured company contact details. Product details are managed in the catalogue. `public/robots.txt` and `public/sitemap.xml` use the current Vercel production URL; update both if a custom domain becomes canonical. Product and project photos uploaded through the admin should be company-approved and have accurate alt text.

The hero uses an illustrative chain-link photograph by [Jarrod Erbe via Unsplash](https://unsplash.com/photos/blue-and-white-net-during-daytime-uSc3Vex9Xwg); it is not a WEAL product or installation photograph. The project gallery only displays images supplied and verified by the company. The official user-supplied logo is kept at `public/assets/weal_logo.webp` as a lossless conversion, with `public/favicon.ico` made by fitting the full image inside a navy square without cropping or distortion.

### Product image attributions

- Barbed Wire: “Barbed wire coils” by len.metson ([source](https://www.flickr.com/photos/162765932@N05/33580800428)), [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/).
- Stay Wire: “Steel wire coils in box wagons” by darrenhood799 ([source](https://www.flickr.com/photos/200413339@N04/55540089338)), [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/).
- Binding Wire: “Steel wire coils and wrapped pallets at construction supply yard” by nenadstojkovicart ([source](https://www.flickr.com/photos/202846129@N03/54552184912)), [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/).

Google Analytics is not enabled by default. If analytics is added, configure a property ID, obtain any legally required consent, publish a privacy notice and avoid collecting enquiry data in analytics events.

## Security and release checklist

- [ ] Use HTTPS end-to-end; set secure cookies and enable HSTS only after HTTPS is confirmed.
- [ ] Replace the example secret, configure a unique admin username and strong Argon2 password hash, and restrict account access.
- [ ] Confirm CORS has only exact production origins; do not use wildcard origins with credentials.
- [ ] Use PostgreSQL with least-privilege credentials, private networking, encryption in transit and at rest, automated backups and a tested restore.
- [ ] Set shared Redis-backed rate limiting for multiple API workers and tune limits against expected traffic.
- [ ] Verify login rate limiting, cookie flags, token expiry, CSRF rejection, role checks and audit events.
- [ ] Test malformed JSON, oversized payloads, XSS strings, SQL metacharacters, invalid foreign keys and duplicate categories.
- [ ] Test image MIME spoofing, executable/polyglot uploads, oversized images, decompression/pixel limits and unauthorized uploads.
- [ ] Review proxy limits, CSP, security headers, error responses, logs, retention and access permissions.
- [ ] Run `npm audit`, `pip-audit`, dependency updates, API tests, keyboard/accessibility checks and mobile/tablet/browser smoke tests.
- [ ] Replace all company placeholders and illustrative photos; confirm product specifications, map, phone, email and policies with the company.
