# Makers EduVerse deployment

No live deployment was made. This server uses Node APIs and PostgreSQL; it cannot be deployed faithfully as a static Sites bundle. A Node container host, database credentials and TLS domain are required. No paid infrastructure was provisioned.

## Local built preview
`npm run build`, set APP_ORIGIN=http://127.0.0.1:4000, then `npm start`. Production assets are served by the API. Local dev runs with `npm run dev` at port 5173.

## Docker development alternative
Install Docker Desktop. Set a URL-safe strong POSTGRES_PASSWORD in .env, then `docker compose up --build`. Open http://localhost:4000. This development compose uses the postgres bootstrap superuser and therefore does not validate RLS; replace with a dedicated non-superuser for production. Docker commands were not run in this environment.

## Production gate
Complete KNOWN_ISSUES.md security/content blockers first. Use dedicated PostgreSQL roles without superuser/BYPASSRLS. Validate migrations in staging and apply controlled migrations with backups before startup. Set DATABASE_URL, NODE_ENV=production, APP_ORIGIN to the exact HTTPS origin, HOST=0.0.0.0, PORT=4000, ALLOW_REGISTRATION=false. Cookie Secure requires TLS termination. Do not enable registration until email verification and guardian workflows are ready. Reverse proxy trusted hops/rate limits need explicit deployment configuration.

Build container with Dockerfile and deploy behind HTTPS using the chosen provider. Provide secrets through its secret manager. Health probe: GET /api/health. Back up PostgreSQL with encrypted pg_dump/object storage and test restore. Monitor API errors, auth failures, storage growth and latency without logging student answer bodies or credentials. Roll back to a prior image and restore a tested compatible schema snapshot if required.

GitHub Actions runs tests/build/audit after source is pushed. Repository initialization/push remains pending Git and an authorized remote. Do not claim CI passed until the remote workflow executes.

Primary release gate: Basic self-registration remains disabled in production even when general registration is enabled. Verified guardian identity, consent, supervision and account recovery must be implemented before a public primary-school rollout. The local development flow remains available for supervised evaluation.


Student AI remains disabled for NODE_ENV=production even when a key is injected. Do not remove this gate for public student use until verified age/guardian controls, provider data controls and safeguarding/evaluation work are complete. Local npm scripts load .env with Node's --env-file-if-exists; container secrets must be supplied through the host. See docs/AI_CHAT.md for the adult development workflow. Never include a credential in client build variables or images.

## Safeguarding staging

Configure SAFETY_DATA_KEY in the server secret manager, test backup recovery and independently verify the new PostgreSQL row policies before real learner use. Production AI remains disabled. See the [safeguarding launch checklist](docs/SAFEGUARDING.md).

### Independent learner release

This phase exposes Revision notebook and device-specific reading preferences. Staff continue to manage platform safety and curriculum. Classroom, teacher assignment and school enrolment endpoints are unavailable in standard app instances. See [DEVELOPMENT_ROADMAP.md](DEVELOPMENT_ROADMAP.md) for rollout gates and the readiness audit.
