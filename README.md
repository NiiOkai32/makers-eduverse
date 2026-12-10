# Makers EduVerse
Learn. Explore. Create. Master.

An actively developed educational platform for Ghanaian Basic 1-6, JHS and SHS learners, with extensible country and curriculum versions. This is an initial functional development increment of the full 31-section specification, not a completed or production-ready platform.

## Run on Windows
Requires Node.js 24.12 or newer. From this directory:

```powershell
npm install
npm run setup
npm run dev
```

Open http://127.0.0.1:5173. The API runs at http://127.0.0.1:4000. Create your own development account; no fixture users or passwords are seeded. Development consent is self-attested and must not be used as a production safeguarding workflow.

```powershell
npm test
npm run build
$env:APP_ORIGIN='http://127.0.0.1:4000'
npm start
```

The built application is then at http://127.0.0.1:4000. npm run dev and npm start load a root .env file when present; environment variables already set in the shell take precedence. npm scripts use cross-platform Node commands.

## Working features
Real accounts and sessions; student year selection; responsive dashboard with activity-derived metrics; searchable development lesson library; fraction, ideal circuit and quadratic explorers; step-by-step worked samples; independent paper tasks with hints and model responses; printable notes and solutions; lesson/work downloads; server-scored quizzes; persistent progress and mastery; personal recommendations; bookmarks; study goals; data export and password-confirmed deletion; light/dark themes; public lesson caching. Draft-authoring API is restricted to educator roles.

## Research and deployment
`npm run ingest -- --discover` discovers official PDFs, downloads internally, extracts pages and codes, hashes versions and emits a manual-review queue. Official ministry-hosted JHS and SHS PDFs have now been acquired and staged as unreviewed reference candidates. No verified lesson coverage is claimed. See CURRICULUM_COVERAGE.md.

See PROGRESS.md, KNOWN_ISSUES.md and DEPLOYMENT.md before hosting. Production requires PostgreSQL, TLS, educator review, verified guardian consent and account verification/recovery work. Docker Compose is a development alternative and was not executed here. AI is off by default and payments are disabled. The study chat UI and server adapter are implemented; live AI verification awaits a key. No external deployment or paid resources have been created.

## Browser regression
With the built server running at port 4000 and APP_ORIGIN matching that origin, run `npm run test:browser`. Set CHROME_PATH to an installed Chromium executable on another machine. The regression includes offline reading and deletes its successful test account. Captured screenshots are local QA artifacts, not seeded production analytics.

## Official curriculum acquisition and review
Open **Curriculum** in the application for the live source catalogue. Source PDFs are retained privately in curriculum/sources; page text and reference evidence are in curriculum/extracted. See curriculum/manifests/acquisition-summary.json for the current acquisition metadata.

```powershell
npm run ingest -- --only-discovered --preferred
npm run curriculum:import
npm run curriculum:report
```

Windows uses system curl with HTTPS verification, retry-safe temporary files, bounded downloads and no automatic redirect following. Use --transport=native to use Node fetch. Add --retry-failed to resume failed source IDs only. --preferred downloads one representative per duplicate-upload filename family; it does not decide which curriculum edition is current. Run ingestion jobs sequentially so report files remain consistent.

For a trusted development reviewer, first create your own account through the app, then use the local administration script:

```powershell
node scripts/assign-role.mjs --email=your-existing-email@example.com --role=curriculum_specialist
```

Reload the app and open Curriculum ? Review extractions. Check the official source page before recording a definition, strand, sub-strand and review notes. Review decisions are versioned; acceptance does not publish a lesson or establish cohort applicability. Public registration cannot assign privileged roles.

## Biology, Physics and Chemistry labs
Open Virtual labs, then select a subject and experiment. Biology includes plant/animal cells and inheritance; Physics includes electric circuits and projectile motion; Chemistry includes atom/ion construction and pH. Change controls, inspect outputs, use Reset experiment and try the explanation check. Sign in to save notebook observations with the current settings. Observations are included in account exports and removed when the account is deleted.

The original six activities remain available alongside the expanded investigation library below. Exact coverage of all official practicals and a licensed BECE/WASSCE practical question bank remain unverified. Educator review and official learning-indicator mapping remain pending. Use npm run test:labs-browser to run the lab browser regression against an isolated database.

## Basic school (Basic 1-6)
Choose Basic 1-6 on the dashboard, or select a Basic year when creating a development account. Existing users can change Your learning year in Settings. My subjects and Practice let you filter by school stage and year. Grade changes keep previous attempts, bookmarks and achievements.

Each Basic year currently has original Mathematics, English Language and Science starter lessons. There are 30 primary lessons and 90 primary practice questions: five lessons per Basic year. Primary source documents appear under Curriculum -> Primary: Basic 1-6. Other primary subjects and full topic coverage still require content production and review.

For young learners, a parent or guardian should help with account creation and supervised learning. The development permission checkbox does not verify guardian identity. Production primary self-registration remains closed until a verified guardian workflow is available, even if general registration is enabled. No static login/password is added.

Run npm run test:primary-browser after a production build to check the primary flow in an isolated database.

## Expanded learning materials - 0.4.0
The library contains 59 original development lessons across Basic 1-6, JHS 1-3 and SHS 1-3: 30 primary, 14 JHS and 15 SHS. Every lesson includes two learning notes, two worked samples with at least three reasoning steps, one independent paper task with a hint/model response and three server-scored questions. Totals: 118 notes, 118 worked samples, 59 independent tasks and 177 scored questions.

Open My subjects, choose a stage/year, then open a lesson. Explore contains the notes and available interactive activities. Worked example lets you reveal reasoning step by step, cover solutions, draft an independent response, download your work and print the notes/solutions. Downloads of lessons include instructional solutions, while scored question keys remain private. Drafts are temporary while the lesson is open; download to retain them. Visited public lessons work offline; scoring still requires a connection.

Secondary additions cover Mathematics, English Language, JHS Computing/Science and SHS Biology, Chemistry and Physics. Official subject-document references are provided as context; exact indicator mappings and qualified educator review remain pending. This is expanded development content, not complete curriculum or licensed WAEC past papers.

Run `npm run test:resources-browser` after `npm run build` to check notes, step reveals, downloads, print styles, scoring, mobile layout and offline reading in an isolated database.

## Expanded virtual investigations - 0.5.0
Open Virtual labs to browse 148 activities: 44 Biology, 60 Physics and 44 Chemistry. There are 142 new presets using 97 shared numerical/qualitative models or investigation stations, alongside the original six interactive labs. Search by experiment name/topic and filter by Primary, JHS or SHS. Activities include microscopy, osmosis, photosynthesis, enzymes, food tests, ecology, mechanics, heat, optics, waves, circuits, electronics, titration, qualitative analysis, gas setup selection, separation, electrochemistry and organic evidence stations.

In the new workbench, match apparatus to its role using drag/drop or keyboard-friendly placement buttons, predict a result, change conditions, run/pause/step a parameter sweep, inspect the animation, capture up to 30 trials, compare with a baseline, plot quantitative readings and export CSV. Notebook observations save the current model settings and displayed readings to your account. Full trial tables and prediction drafts are temporary; export them before changing experiments or resetting. Qualitative stations record observations rather than inventing numerical measurements. All checks are ungraded exploration checks.

Related official curriculum PDF pages are available under each activity. Open Curriculum investigation coverage and review status to inspect the source scope and limitations. `npm run labs:audit` scans acquired private extraction files and regenerates metadata-only topic references and curriculum/manifests/lab-coverage.json. The current nine-document scan found 67 pages matching explicit practical-instruction patterns, all with related activities. Machine matching can miss or overinclude activities: zero unmatched detected pages is not proof of complete national experiment coverage. Exact practical mapping and educator approval remain pending.

`npm run test:experiments-browser` checks every new preset plus apparatus matching, controls, graphs/export, microscopy, titration, notebook persistence, responsive layout and offline loading against an isolated database. `npm run test:labs-browser` checks the original six activities. The lab module loads separately so the dashboard does not wait for all scientific models; built public assets include the lazy lab bundle in offline caching. Saving notebook records still requires a connection.

## Human reproduction and SHS titration - 0.6.0
Open Virtual labs -> Biology -> Human reproduction, then choose JHS or SHS. Both modules include selectable male and female anatomy, structure/function notes, puberty, an illustrative cycle, gamete comparisons, a fertilisation-to-birth sequence, reproductive-health/respect notes, original revision questions and a downloadable study guide. SHS adds detailed anatomy, spermatogenesis/oogenesis, hormone feedback and normalised hormone-pattern diagrams. These are educational schematics; the cycle is a fixed teaching example, not a personal health or fertility tracker.

Open Virtual labs -> Chemistry -> Open SHS titration. This sets the SHS filter and opens the existing burette model. A new guided practical explains aliquots, endpoint/equivalence, initial/final readings, rough versus accurate titres and mole-ratio calculations. The repeat-titre calculator averages readings meeting a selectable teaching tolerance and excludes discordant values. Use the teacher's required tolerance; no examination-board criterion is assumed. Calculator entries remain local while the activity is open.

There are now 150 lab activities (46 Biology, 60 Physics, 44 Chemistry), including two dedicated reproduction modules. The acquired JHS Science document did not provide a direct human-reproduction topic match; the JHS module is a requested foundation extension with curriculum mapping pending. SHS topic references and scientific reading are linked separately. Exact curriculum mapping and educator approval remain pending for both levels. No personal dates or sexual-history inputs are requested.

Run `npm run test:reproduction-browser` after `npm run build` to verify the complete reproduction/titration flow in an isolated database. Existing accounts, lesson marking and notebooks are retained.


## Student study chat - 0.7.0
Use **Ask a question** in navigation or the floating button. Lessons and labs also have context-specific entry points. Sign in, type a question, use Shift+Enter for another line and send. The panel displays the connection state, supports temporary conversation history, cancellation, clearing and a local transcript download. It renders plain text and never asks for API credentials.

AI replies are disconnected until the platform owner configures the API server. See [AI chat setup](docs/AI_CHAT.md). No key has been supplied or live OpenAI request verified. The adapter is limited to adult development evaluation using secondary-year test profiles. Basic 1-6 requests and NODE_ENV=production are blocked while verified age/guardian controls and child-safety operations are unfinished. Self-selected school year is not age verification.

Run `npm run test:chat-browser` after `npm run build`. Its connected replies are injected test fixtures, never a public demo mode or proof of live model quality.

## Safety and family (0.8.0)

Open **Safety & family** for learner help, guardian consent and approved staff functions. Independent age and relationship assurance, MFA, privacy screening and incident review supplement the development app. Production AI remains disabled. Read [the operations guide and policy drafts](docs/SAFEGUARDING.md).

## Curriculum progression (0.9.0)

Use Learning roadmap to follow the recommended lesson sequence and resume guided learning. Curriculum publishes source-backed mappings after educational review. Safety & family carries the linked guardian summaries and classroom planning tools. See [Curriculum sequencing and progression operations](docs/CURRICULUM_PATHWAYS.md).

## Independent learners and families

Sign in and open **Revision notebook** to revisit missed graded questions. Review feedback remains separate from course marks. **Settings & help** contains larger learning text and high contrast. The [development roadmap](DEVELOPMENT_ROADMAP.md) and [readiness audit](docs/READINESS_AUDIT.md) describe current coverage and rollout dependencies.

## Student Studio (0.11.0)

Open **Student studio** for activities, study preferences, private working, projects and the glossary. See the [Student Studio guide](docs/STUDENT_STUDIO.md) for usage, curriculum review status, database changes and testing.
