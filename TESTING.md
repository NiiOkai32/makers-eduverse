# Makers EduVerse verification

Current release 0.6.0: 69 automated checks and the production build pass. Prior counts below are historical snapshots.

Run `npm test`: 15 tests passed on 2026-12-04 covering API authentication, consent validation, privilege injection, session invalidation, Origin rejection, server scoring, retry deduplication, unique mastery rewards, private plan/progress isolation, ingestion URL allowlisting/shortcodes/candidates, fractions, circuits, quadratic roots and recommendations.

`npm run build` passed TypeScript and Vite production compilation. `npm run setup` initialized a real local database. Dependency audit after upgrading pdfjs-dist reported zero vulnerabilities.

Browser regression script: `node tests/browser.e2e.mjs` after build/start with APP_ORIGIN matching http://127.0.0.1:4000. It uses an existing Chromium executable from CHROME_PATH, or this machine?s installed browser cache. It creates and deletes a clearly labelled test account and checks registration, fraction manipulation, scoring, reload persistence, planner, bookmarks, themes and mobile overflow. Browser results are recorded after execution in PROGRESS.md.

Not verified: PostgreSQL migrations/RLS, Docker builds, live deployment, cross-browser/assistive-technology behavior, offline score sync (unimplemented), full accessibility audit, professional educational accuracy review and load testing. Official-source network ingestion failed and is not counted as passing curriculum integration.

Final browser result: passed in installed Chromium on 2026-12-04, including disconnected-network app/lesson rendering and keyboard dismissal. Screenshots in test-results/ were inspected for desktop/mobile/explorer layout. There was an initial planner test selector mismatch and a transient browser stall; the selector was corrected and the complete final flow rerun successfully. These do not constitute a full accessibility audit.

## Curriculum continuation verification
29 automated tests pass, including real synthetic PDF parsing, JHS/SHS/RME/Social Studies code formats, oversized/redirect download rejection, hash verification, staging deduplication, role restrictions, accepted-field requirements, concurrent review conflicts, rollback and parser upgrades that preserve reviewer decisions. npm run test:curriculum-browser passed a specialist login/review/audit flow against an isolated synthetic database; no live curriculum was approved by the test. The live 54-document catalogue passed subject search, JHS filtering and mobile overflow checks. Desktop/mobile captures were inspected. Production build and npm production audit passed.

## Science labs ? 2026-12-05
38 automated tests pass. New scientific checks cover projectile solutions and complementary launch angles, Mendelian genotype/phenotype probabilities, particle counts/shell populations/ion charge, and the logarithmic pH/ion-product relationship. Notebook tests cover authentication, validation, storage, export, cross-account read/delete isolation and account-deletion cascade.

Run npm run test:labs-browser after npm run build. This isolated Chromium regression checks all six experiments, controls/readings, local question feedback, notebook registration/save/settings/reload/deletion, mobile overflow and the existing fraction activity. An encoding issue in the extracted circuit component was found and corrected; a test selector was adjusted to account for concentration units. Screenshots in test-results/lab-*.png were visually inspected. No educator approval is asserted.

## Basic 1-6 verification - 2026-12-05
45 automated tests pass. Primary tests cover content/scoring-key integrity across six grades and three starter subjects, place-value/money calculations, B1-B6 source prefixes, registration for every Basic year, invalid-year rejection, private grade updates, no role escalation, grade-specific recommendations, preserved scores and the production guardian gate.
The isolated primary Chromium flow passed Basic registration, grade-specific dashboard/browsing, interactive counters/place value/arrays/fractions/money/percentages/word matching/ordering/comprehension, Science classification, server scoring, persistent grade updates, preserved attempts and 390 px mobile overflow. Existing six-experiment science lab browser checks also pass. Primary screenshots were visually inspected.

## Learning materials - 2026-12-05 (0.4.0)
Current result: 50 automated tests and the production build pass. New checks enforce complete resource packages across all 12 years, stable unique lesson/question identifiers, valid scoring keys, selected independently calculated numeric answers, compact catalogue summaries, question-key privacy and subject/band reference matching. No educator approval is inferred from these checks.

`npm run test:resources-browser` passed against an isolated in-memory database. It checks catalogue counts and year filters; substantive notes; progressive/full/covered worked solutions; hints and independent model responses; temporary drafts across tabs; actual text/JSON downloads and their contents; print-media visibility of every solution step and model answer; account creation/new secondary quiz marking and saved score; 390 px mobile layout; offline reading of a visited full lesson after reload. Browser print CSS is verified, not physical printer output or all browser pagination. Desktop/mobile/print screenshots were visually inspected. A cancelled Blob download and first-load cache timing issue were corrected during QA before the passing run.

`npm run test:primary-browser` and `npm run test:labs-browser` passed with the expanded catalogue/reader. A live anonymous smoke check at port 5173 confirmed all 59 catalogue cards, SHS 3 filtering, new Chemistry notes and worked samples without JavaScript errors. PostgreSQL, live hosting, full curriculum coverage, professional educational accuracy and broad assistive-technology behavior remain unverified. Earlier results above are historical snapshots.

## Virtual investigations - 2026-12-05 (0.5.0)
`npm test` passes 63 tests. Every new model is checked at all numeric input boundaries and every choice option for finite labelled readings. Known-solution checks cover density, buoyancy, Hooke/hydraulic relationships, pendulum timing, momentum/energy, heat capacity, critical angles, positive/negative lens images and infinity, series/parallel circuits, RC charging, ideal transformers, electrochemical emf/deposition and titration checkpoints. Qualitative checks include controls, excess ammonia and ammonium warming, salt routes, thermal carbonate stability, ideal fractionation, osmosis directions, germination conditions and representative ecology estimates. New API checks verify public coverage privacy/limitations and account-isolated expanded-model snapshots.

`npm run test:experiments-browser` passes. It renders all 142 new activity presets across 97 models/stations; checks numeric/qualitative readings, apparatus mismatch/correct placement, run/pause/reset, retained trials, plot points/theoretical curves, actual CSV contents, microscope focus/objective, anatomy hotspot selection, titrant delivery, official source links, registered notebook snapshots, stage filters, mobile overflow and offline reloading of the lazy lab chunk. Test account/database are isolated in memory. `npm run test:labs-browser`, `npm run test:primary-browser` and `npm run test:resources-browser` also pass.

Desktop/mobile science screenshots were inspected. A final local smoke check validates the default titration graph axis, dark-mode diagram label contrast and mobile chart scrolling after a small display improvement. These checks do not establish physical printer accuracy, scientific validation of synthetic curves, professional educational approval, full curriculum completeness, PostgreSQL behavior or broad cross-browser/assistive-technology compliance.

Final live result: passed at http://127.0.0.1:5173. The development-mode import-order failure found during the live check was corrected. The app then rendered all 148 activities, new titration controls and metadata; the default graph axis was delivered volume, dark-mode diagram labels remained legible, and the mobile plot scrolled within its own container without page overflow. The final build passed after the correction. Screenshots experiment-dark.png and experiment-mobile-final.png supplement the isolated browser captures.

## Reproduction and SHS titration - 2026-12-07 (0.6.0)
The full 69-test suite passes. New checks verify separate stage registration and honest JHS extension provenance; organ/function data and diagram coordinates; cycle-domain validation, phase separation and normalised patterns; chromosome reduction and development order; valid level-specific questions; SHS-only titration registration; concordant mean selection, discordant exclusion and invalid-value rejection.

`npm run test:reproduction-browser` passes against an isolated in-memory database. It checks both male/female explorers, nine structures per system, organ/hotspot selection, label covering, basic versus advanced content, the illustrative cycle, oogenesis stage controls, development play/pause/scrub, seven-question JHS revision without creating mastery attempts, actual study-guide contents, account notebook snapshots, source/stage navigation, titre comparison, existing pH calculations, responsive/dark layout and offline reproduction loading. `npm run test:experiments-browser` and `npm run test:labs-browser` also pass, preserving the expanded catalogue and original labs. Screenshots were visually inspected.

A live anonymous Chromium check at port 5173 passed keyboard skip-link focus, JHS and SHS reproduction entry points, both anatomy systems, the prominent SHS titration workflow, expected model pH at equivalence and coverage API totals (150 activities, two custom activities). These are software/content-consistency checks, not independent professional educational approval, clinical validation or proof of exact official curriculum coverage.


## Student study chat - 2026-12-07 (0.7.0)
81 automated tests and the production build pass. New service tests cover server-only credentials, fixed endpoints, store:false, pseudonymous identifiers, private-profile exclusion, trusted catalogue context, hidden-reasoning exclusion, input/output moderation, support/refusal paths, malformed provider data, bounded replies, timeout, no retry, Basic/production/default-disabled gates and safe error messages. API tests cover authentication, history/role validation, unknown context, client profile rejection, no transcript DB/audit writes, account concurrency and rate limits. All provider responses are test fixtures; no live API connection or educational quality is certified.

The existing isolated reproduction/titration Chromium regression passes with the new lab chat entry point. It covers JHS/SHS anatomy, stage depth, cycles/gametes/development, guides, notebooks, repeat titres, stage filtering, mobile/dark and offline behavior. Chat screenshots are QA fixtures, not real student conversations or live AI output. npm run test:chat-browser runs the separate isolated chat flow after a build.


The isolated student-chat Chromium regression passes: guest/sign-in behavior, real registration, disconnected compose/send states, injected test replies, lesson/lab context and deselection, bounded follow-up history, escaped script-like text, secret-pattern rejection, transcript downloads, safe error/retry, abort-on-clear without late-message restoration, refresh/logout isolation, Basic UI gate, offline status, mobile bounds, dark theme and Escape/focus behavior. It found a notification overlap; both desktop and mobile toast rules were corrected and the full flow rerun successfully. No live OpenAI requests were made.

## Safeguarding verification (0.8.0)

The local automated suite passed all 88 tests. The new synthetic fixtures cover age bands, role and classroom isolation, guardian approval and withdrawal during an active request, consent versioning, daily time and schedule limits, privileged MFA and code replay, case confidentiality and encryption, account deletion, privacy screening, contextual moderation, and production AI restrictions. Tutor tests use simulated responses.

The production build, safeguarding mobile and keyboard flow, chat regression and curriculum specialist MFA regression passed. The production dependency audit reported zero known vulnerabilities. The running preview served the safeguarding help endpoint. PostgreSQL staging policies, live provider behaviour and independent accessibility and safeguarding reviews remain unverified.

## Curriculum pathways (0.9.0)

The pathway suite covers invalid and circular graphs, optional and alternative prerequisites, server-side graded locks, single-use diagnostics, practical and repeated-attempt evidence, school schedule validation, teacher scope and audit, reviewer separation, exact indicator and standard provenance, stale evidence, publication, archival and historical visits. The existing tutor API test confirms that learning context excludes the account email.

The production build and browser regressions passed for the mobile roadmap, primary school, curriculum reviewer, simulated chat, and reproduction and titration labs. A chat transcript download was cancelled during a parallel browser run and passed on an isolated rerun. PostgreSQL policies require staging verification.

## Revision notebook (0.10.0)

All 95 automated tests passed, including schedule intervals, historic misses, account isolation, duplicate quiz submissions, concurrent review answers, future due restrictions, export and cascade deletion. The standard app rejects school and classroom routes, and older synthetic classroom tests continue only against explicitly opted-in memory fixtures. The mobile browser test verified the quiz-to-review flow, keyboard focus, feedback, larger text and contrast persistence, narrow viewport and the offline notice. PostgreSQL policies and real learner environments remain unverified.

## Student Studio (0.11.0)

All 97 automated tests passed, including private owner access, stale writes, partial grading, preference isolation, account export and cascading deletion. The build passed. The mobile browser flow verified onboarding, marking, keyboard coordinate drawing and undo, a separately authorized browser context reopening saved work, glossary discovery, and public-only offline catalogue caching. Studio results do not alter scored lesson attempts. Activity approval and PostgreSQL staging policy checks remain outstanding.
