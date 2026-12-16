# Makers EduVerse deployment

## Classroom demo

The unified portal uses the account, database and migration setup described in [Makers EduVerse for Educators](docs/EDUCATOR_PORTAL.md). Hosted educator planning can be enabled independently of the synthetic classroom routes.

Run `npm run build` followed by `npm run demo:teaching` and open `http://127.0.0.1:4011`. The loopback demo uses synthetic accounts and a separate SQLite database. Credentials are saved locally in the ignored `data/teaching-demo/accounts.json`. Staff set up their authenticator in **Safety & family**, then open **Classroom workspace**. Use the learner account to complete assignments and submit writing. Use the business learner to try the SHS 1 profit and loss starting check in **Learning roadmap**.

For a hosted pilot, apply migrations `014_teaching_workspace.sql` and `015_teaching_workspace_policies.sql` within the private application schema. Give the app runtime role `SELECT` and `INSERT` on the four new teaching tables, plus column-level `UPDATE` for writing feedback, exercise progress and flag resolution. Verify row policies with separately authenticated teachers and learners in different classes. Enable `TEACHING_WORKSPACE_ENABLED=true` after testing the policies and configuring `SAFETY_DATA_KEY`. Teachers and curriculum reviewers use their provisioned staff roles and MFA. A platform administrator enrols eligible existing learner accounts.

GitHub stores the source and Supabase provides PostgreSQL. The existing Node server runs the full application. A separately built, read-only GitHub Pages demonstration serves public lesson and simulation content.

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

## GitHub Pages and Supabase

See the [GitHub and Supabase transition](docs/GITHUB_SUPABASE.md) for the public demo build, the read-only Edge Function, remaining backend requirements and branch update commands.
