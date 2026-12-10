# Makers EduVerse deployment

The restricted staging deployment runs the Node API on Vercel with Supabase PostgreSQL. A static hosting setup can serve the frontend, while account creation, progress and AI chat require the API.

## Local built preview
`npm run build`, set APP_ORIGIN=http://127.0.0.1:4000, then `npm start`. Production assets are served by the API. Local dev runs with `npm run dev` at port 5173.

Run `npm run demo` to open the teacher demo at http://127.0.0.1:4010. Use the invitation code shown in the terminal to create a sample educator account. This launcher binds to loopback and stores demo accounts in a separate SQLite database under `data/`. Live answers use the server-side `OPENAI_API_KEY` from the ignored root `.env` file and require available OpenAI API credits.

## Docker development alternative
Install Docker Desktop. Set a URL-safe strong POSTGRES_PASSWORD in .env, then `docker compose up --build`. Open http://localhost:4000. This development compose uses the postgres bootstrap superuser and therefore does not validate RLS; replace with a dedicated non-superuser for production. Docker commands were not run in this environment.

## Production gate
Complete KNOWN_ISSUES.md security/content blockers first. Use dedicated PostgreSQL roles without superuser/BYPASSRLS. Validate migrations in staging and apply controlled migrations with backups before startup. Set `DATABASE_AUTO_MIGRATE=false` when using a runtime role without schema ownership. This mode checks database access at startup and keeps DDL in the administrative migration workflow. Set DATABASE_URL, NODE_ENV=production, APP_ORIGIN to the exact HTTPS origin, HOST=0.0.0.0, PORT=4000, ALLOW_REGISTRATION=false. Cookie Secure requires TLS termination. Do not enable registration until email verification and guardian workflows are ready. Reverse proxy trusted hops/rate limits need explicit deployment configuration.

Build container with Dockerfile and deploy behind HTTPS using the chosen provider. Provide secrets through its secret manager. Health probe: GET /api/health. Back up PostgreSQL with encrypted pg_dump/object storage and test restore. Monitor API errors, auth failures, storage growth and latency without logging student answer bodies or credentials. Roll back to a prior image and restore a tested compatible schema snapshot if required.

The source repository is [Makers EduVerse on GitHub](https://github.com/NiiOkai32/makers-eduverse). GitHub Actions runs tests, a build and an audit after a push.

Primary release gate: Basic self-registration remains disabled in production even when general registration is enabled. Verified guardian identity, consent, supervision and account recovery must be implemented before a public primary-school rollout. The local development flow remains available for supervised evaluation.


Student AI remains disabled for NODE_ENV=production even when a key is injected. Do not remove this gate for public student use until verified age/guardian controls, provider data controls and safeguarding/evaluation work are complete. Local npm scripts load .env with Node's --env-file-if-exists; container secrets must be supplied through the host. See docs/AI_CHAT.md for the adult development workflow. Never include a credential in client build variables or images.

## Supabase PostgreSQL pilot

Apply the schema and row policies with an administrative connection to a private schema. Run the app with a dedicated login that can access that schema and does not own it. Set `DATABASE_AUTO_MIGRATE=false` and use a small `DATABASE_POOL_MAX` for the pilot. Keep the database URL in the server secret store. For a host that supplies configuration as environment variables, use `DATABASE_CA_PEM` for the trusted Supabase CA certificate.

Use the Supabase connection endpoint confirmed for the project. Enable `sslmode=verify-full` and point `sslrootcert` at the Supabase CA file accessible to the server. Preserve the separate SQLite development database when switching connection profiles. [Supabase Postgres connection guide](https://supabase.com/docs/guides/database/connecting-to-postgres)

## Safeguarding staging

Configure SAFETY_DATA_KEY in the server secret manager, test backup recovery and independently verify the new PostgreSQL row policies before real learner use. Production AI remains disabled. See the [safeguarding launch checklist](docs/SAFEGUARDING.md).

### Independent learner release

This phase exposes Revision notebook and device-specific reading preferences. Staff continue to manage platform safety and curriculum. Classroom, teacher assignment and school enrolment endpoints are unavailable in standard app instances. See [DEVELOPMENT_ROADMAP.md](DEVELOPMENT_ROADMAP.md) for rollout gates and the readiness audit.

## Restricted Vercel preview

Deploy the staging branch to Preview and require Vercel Authentication. The preview handler uses production safety controls and sets the allowed origin to the generated deployment URL. Supply `DATABASE_URL`, `PGPASSWORD`, `DATABASE_CA_PEM` and `SAFETY_DATA_KEY` in Preview settings. Teacher-demo registration requires a time-limited invitation configured with `TEACHER_DEMO_INVITE_HASH` and `TEACHER_DEMO_UNTIL`. The invited adults' tutor additionally requires `TUTOR_ENABLED=true` and a Preview-only `OPENAI_API_KEY`. Use sample accounts and questions for the demo.
