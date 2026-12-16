# GitHub and Supabase transition

See the [backend migration audit and pilot guide](BACKEND_MIGRATION.md) for the current hosted schema findings, route matrix, and invitation workflow.

## Source and full application

The application retains a single React frontend, Express API, shared curriculum and PostgreSQL-backed account system. The `teacher-portal` development branch starts from the protected-demo history on `staging-supabase`. The Vercel wrapper and rewrites were removed from the development branch. The baseline retains them for historical recovery. No Vercel deployment workflow, scheduled task, client package or OAuth redirect was tied to this application.

For local synthetic testing, run `npm ci`, `npm run build` and `npm run demo:teaching`. Open `http://127.0.0.1:4011`. For full hosting use the existing Node server with same-origin HTTPS, the server-only Supabase `DATABASE_URL`, certificate `DATABASE_CA_PEM`, and protected `SAFETY_DATA_KEY`. Set `DATABASE_AUTO_MIGRATE=false`. Keep tutor credentials in the server secret store and retain the eligibility and moderation gates. GitHub Pages and its build job need no database, encryption or OpenAI secrets.

## Public demonstration

`npm run build:pages` writes `dist-pages` separately from the normal build. It packages published source metadata, public lesson projections, laboratory preparation, and curriculum pathways from a fresh in-memory build database. It omits accounts, progress, confidential assessment keys, guardian links, private teacher work, and live AI. The PWA is scoped to `/makers-eduverse/`. Lesson and section links use hash routes and can be reopened directly. The service worker stores the shell and public material, including lessons visited online.

The Pages workflow builds on pushes to `teacher-portal`. A repository maintainer or administrator can select **Settings → Pages → GitHub Actions** and opt into publication with the `PUBLISH_PUBLIC_DEMO` repository variable. The intended address is `https://niiokai32.github.io/makers-eduverse/`. Confirm the deployed site URL and open it as a signed-out visitor after publication. Keep this build limited to a public, non-commercial learning demonstration. [GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) · [Publishing from GitHub Actions](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Supabase

The connected Makers EduVerse project is `tabjjhuzsqfqnzfhikum`. Its existing app tables are in the private `makers_eduverse` schema. Metadata inspection confirmed the pilot migration and runtime-role migration, and no table privileges for `anon` or `authenticated` in that schema. Sensitive learning and safeguarding tables selected for review use forced RLS. Some private runtime authentication and curriculum tables rely on schema grants and server-side checks. This metadata inspection leaves an end-to-end restricted-role test pending.

The local SQL files `014`–`017` add classroom assignments, private writing and assessment reviews, educator verification, teaching documents, and their policies. These tables were absent during the hosted inspection. Apply migrations and test runtime identities in an authorized isolated database before a hosted rollout. The transition requires no alteration to live student records.

`npm run build:edge` generates the `read-catalogue` function snapshot from the shared public API. The function handles `GET /subjects` and `GET /pathways/lab/:id` under its function URL. It accepts only allowlisted public responses and requires the Supabase gateway's JWT validation when deployed. It has no connection to learner tables or secret providers. [Supabase Edge Functions deployment](https://supabase.com/docs/guides/functions/deploy)

The Node server handles password hashing, same-origin cookies and MFA, guardian authorization, assessments and progress, assignments, teacher documents, and the moderated AI tutor. Moving them to Supabase Auth or Edge requires a session and identity migration with cross-role verification, secret rotation planning and permission tests. Password recovery needs a verified mail and recovery flow. GitHub Pages uses packaged public snapshots. A fully authenticated web pilot needs the existing Node backend on an authorized host or a separately verified Supabase Auth and Edge migration. The AI teaching assistant, full gradebook, and examination builder remain part of the educator roadmap.

## Future development updates

```sh
git clone https://github.com/NiiOkai32/makers-eduverse.git
cd makers-eduverse
git switch teacher-portal
git pull --ff-only
npm ci
npm test
npm run build
npm run build:pages
git add <reviewed-paths>
git commit -m "Describe the verified changes"
git push origin teacher-portal
```

Keep credentials, build output, local databases, extracted curriculum source text, and test artifacts out of commits.
