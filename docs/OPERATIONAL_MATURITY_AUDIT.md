# Makers EduVerse operational maturity audit

| Workstream | Baseline | This increment |
| --- | --- | --- |
| Academic lifecycle | Partial. Browsing year, diagnostics, curriculum publication, academic pacing and progress histories existed. | Added administrator-defined terms or semesters, explicit learner confirmation, enrollment and promotion history, a review of current-class practice evidence and a snapshot of active published pathway versions. Verified guardians can read the history for a linked learner. |
| Educational search | Partial. The subject registry and separate lesson and lab filters already existed. | Added a centralized search over approved catalogue fields and owner-only private titles, with synonym matching, type and year filters and links into existing workspaces. |
| Cross-device continuity | Partial. Coursework, bookmarks, notes, studio preferences, reviews, lesson plans and laboratory observations already persisted on the server. | Added revision-checked learning-subject and reading preferences. The browser keeps public learning materials available offline. Conflicted preference saves require a reload. |
| Personalized planning | Partial. Learning roadmap, study goals, revision scheduling, practice exams and classroom assignments were available in their respective views. | The Updates inbox links due items to those existing workflows. Personalized weekly schedule composition remains planned. |
| Administrator command centre | Partial. Existing administration supports verification, curriculum, content review, feature flags, audit access and separate safeguarding roles. | Added academic calendar controls, a count of configured periods, and aggregate student, teacher and guardian account counts. Storage, billing, AI-cost and backup status reporting remain planned. |
| Notifications | Inaccessible as a central workflow. Updates had an empty state and verified guardians had scoped summaries. | Added an in-app inbox for due revisions, study goals and available classroom deadlines. Quiet hours, reminders by channel and unread state remain planned. |
| Customer support | Partial. Educational reports and confidential safeguarding reports have separate queues. | The existing help and report paths are available. A general account and technical support ticket workflow remains planned. |
| Accessibility profiles | Partial. Font size and contrast were device preferences. | Added account-level text size, contrast and reduced motion. Device-local guest preferences remain available. Caption, audio and activity format choices continue in their respective experiences. |
| Optional challenges | Partial. Studio, exam practice and virtual labs support optional tasks with private feedback. | The existing challenges remain available. A separate scheduled challenge programme and consent-reviewed showcase remain planned. |
| Educational impact | Partial. The platform records diagnostic, revision and lesson practice evidence. | Academic review describes recorded activity from the current class. Institutional aggregation, practical participation evaluation and causal impact studies remain planned. |
| Internationalization | Partial. Ghanaian levels, subjects, source mappings, dates and cedi contexts are established. | Terms and semesters use the existing Ghana catalogue. Configurable regional frameworks, calendars, currencies and grading remain planned. |
| Operational documentation | Partial. The repository already documents roles, deployment, GitHub and Supabase, curriculum, safeguarding and testing. | Added usage, migration, security and recovery notes below. |

## Local workflows

- **Student**. Open **Academic history** to review current-class quiz evidence, follow starting checks in the learning roadmap and confirm your class in an active period. A new enrollment preserves earlier quizzes, notes, mastery and bookmarks. Subsequent confirmations allow the same class or the next class.
- **Teacher**. Open **Educational search** to find shared content and titles of your own teaching documents. Open a result in the existing document editor.
- **Guardian**. Sign in and verify your authenticator before opening **Confirmed academic history** in the linked learner’s family summary.
- **Administrator**. Open **Administration** to add calendar periods and check period and aggregate account counts. Use the existing educator verification, curriculum and Content Studio controls for their respective tasks. Confidential incident handling remains with safeguarding officers.
- **Any signed-in user**. Save reading settings and subject choices in **Settings**. Account preferences load after sign-in on another device. Unsent edits stay in the current form during a connection failure. Reload if the server reports that another device saved a newer revision.

## Database, testing and release

Migrations `021_academic_workspace.sql` and `022_academic_workspace_policies.sql` add periods, confirmed enrollments and workspace preferences. Apply migrations in order to the private application schema before starting a hosted runtime. The runtime role needs select access to the academic tables, insert access for calendar and enrollment records, and select, insert and update access to account preferences. Row-level policies restrict enrollment changes to the learner, calendar creation to administrators and private preferences to their owner. Guardian reads recheck the independently verified link and expiry. Hosted verification should use synthetic accounts and the non-owner runtime role.

Run `npm test`, `npm run build` and `npm run build:pages`. With both builds ready, run `node tests/academic-workspace.browser.mjs` using Playwright Chromium or set `CHROME_PATH` to an installed Chromium binary. CI uses a disposable PostgreSQL service to apply the migrations twice and check enrollment and preference access under the runtime role. The authenticated preview uses the same-origin Node API. Pages exports the public index and public learning content. Private search, academic confirmations and account preferences require the full application.

## Changed files

- **Database and API**. `database/migrations/021_academic_workspace.sql`, `database/migrations/022_academic_workspace_policies.sql`, `apps/api/store.mjs`, `apps/api/app.mjs`, `apps/api/academic-workspace.mjs` and `apps/api/educational-search.mjs`.
- **New screens and controls**. `AcademicWorkspace.tsx`, `EducationalSearch.tsx`, `LearningUpdates.tsx`, `WorkspacePreferences.tsx` and `academic-workspace.css` in `apps/web/src`.
- **Existing screens**. `main.tsx`, `AppNavigation.tsx`, `SafetyHub.tsx`, `StudentStudio.tsx`, `EducatorPortal.tsx`, `LessonView.tsx`, `Labs.tsx`, `SubjectDiscovery.tsx`, `ReadingPreferences.tsx` and `reading-preferences.css` in `apps/web/src`.
- **Public demo and offline content**. `apps/web/src/public-demo.ts`, `apps/web/public/sw.js` and `scripts/public-demo.mjs`.
- **Verification**. `tests/academic-workspace.test.mjs`, `tests/academic-workspace.browser.mjs` and `scripts/check-postgres-migrations.mjs`.

## Access boundaries

The public search index uses an explicit list of public fields and excludes scored answer keys, private notes and teaching documents. The signed-in search returns titles for the current account from owner-scoped queries. Administrative counts use account totals and configured periods. Confirmed student enrollment records are visible to their owner and verified, currently linked guardians. Clearing the session stops private search and synced preferences from loading. The public service worker caches public learning materials.

## Operational references

Use the [GitHub and Supabase guide](GITHUB_SUPABASE.md) for the development branch and environment configuration. Use the [user guide](USER_GUIDE.md) for existing learner and family workflows, the [educator portal guide](EDUCATOR_PORTAL.md) for teaching tools, and the [safeguarding guide](SAFEGUARDING.md) for reporting and operational roles. The [platform enhancement audit](PLATFORM_ENHANCEMENT_AUDIT.md) covers content review and publication.

Before a database rollout, use the approved Supabase backup arrangement and verify a restore in an isolated environment. Record the schema version, recovery point and the results of account, authorization and data-integrity checks. Confirm that the restored application uses the same restricted runtime role. For account recovery or a security incident, follow the existing account verification, session revocation and escalation process with an authorized operator. Keep password, encryption and provider secrets in the protected backend environment.

Next priorities are offline edit reconciliation, reminder preferences, structured support tickets, and verified operational dashboards.
