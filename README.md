# Transport ERP — personal VPS copy

Generalized demo copy of the Transport Management ERP, prepared **only** for the
personal VPS fleet (`demo` tier) and the career portfolio.
The official production copies (`PeoplesTransportLaravel`, `pphlTransportReact`) are
read-only references and are never edited from this copy.

- `backend/` — Laravel 10 API (JWT auth at `/api/v2/a/login`, PostgreSQL)
- `frontend/` — React + Vite SPA (same-origin `/api` through the nginx edge)
- `deploy/` — Docker images + compose stack used by `on-demand-gatekeeper`

## Fleet facts

| | |
|---|---|
| Fleet slug | `transport` |
| Public URL | https://transport.ciphercall.dev |
| Upstream port | `8115` |
| Shared database | `fleet-postgres` → db/user `transport` |
| Demo super-admin | `demo.admin@transport.local` / `Demo@12345` (seeded by `DemoAdminSeeder`) |
| Health | `/api/health` (Laravel) and `/healthz` (nginx) |

First provision runs `php artisan migrate --force` and `php artisan db:seed --force`
(countries/divisions/districts/upazilas + the demo super-admin).
