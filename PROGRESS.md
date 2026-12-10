# Makers EduVerse progress - 0.7.0

## Student chat increment - 0.7.0 (2026-12-07)
Implemented the student chatbox, lesson/lab context, transient history/download/clear, authentication and visible unavailable/offline states. Implemented server-only Responses/moderation transport with safe bounds, rate/concurrency limits and no transcript persistence. No credential was supplied, no real AI reply was verified and nothing was publicly deployed. Adult development opt-in only; production and Basic AI release gates remain closed. Full curriculum RAG and educational/safeguarding validation remain outstanding.

# Human reproduction and SHS titration - 2026-12-07 (0.6.0)

Added dedicated JHS and SHS human reproduction modules in Biology, each covering male/female anatomy and functions, puberty, an illustrative menstrual cycle, gamete comparisons, fertilisation, implantation, development/birth, health/respect and local revision. SHS adds detailed organ notes, spermatogenesis/oogenesis, hormonal feedback and synthetic hormone-pattern diagrams. Original interactive diagrams have numbered/keyboard-accessible selectors and readable function panels. Learners can play/scrub the development sequence and download original study guides. Existing notebooks save bounded educational snapshots, not personal cycle dates or clinical measurements. Revision checks do not award mastery.

Visible Biology entry points open each level. A prominent SHS Chemistry entry opens the existing titration model; a new practical guide and repeat-titre calculator support endpoints, burette readings, concordance and mole-ratio reasoning. The calculator uses a selectable teaching tolerance and identifies excluded discordant readings; no WAEC marking rule is claimed. The catalogue now contains 150 activities: 46 Biology, 60 Physics and 44 Chemistry. Existing lesson IDs, scores, lab IDs and notebook schema remain intact.

The JHS reproduction module is a requested foundation extension: no direct human-reproduction match was found in the acquired JHS Science document. This is explicit in the source report and UI. SHS topic references and scientific concept links are supplied separately. Professional educational review and exact curriculum mapping remain pending for both levels. All anatomy is schematic; cycle patterns are synthetic teaching illustrations rather than health/fertility predictions.

Validation: 69 automated tests and the TypeScript/Vite build pass. The dedicated Chromium flow passed JHS/SHS depth, both anatomy systems, label/hotspot controls, cycle/gamete/development interactions, non-persistent revision scoring, study-guide contents, real account notebook snapshots, titre averaging, SHS-only activity filtering, mobile/dark layout and offline use. Expanded-investigation regression still renders all 142 numerical/station presets across 97 shared models and passes setup/plot/export/notebook checks. The original six-lab regression also passes. Desktop/mobile/male/female/dark screenshots were inspected. A keyboard skip-link capture artifact was corrected without removing it from tab order; the live app check confirmed keyboard navigation, both reproduction modules, SHS titration pH and updated coverage metadata without JavaScript errors.

The app is running at http://127.0.0.1:5173. Production PostgreSQL/hosting, broader accessibility review and qualified educator approval remain unverified. Earlier increment reports below are historical snapshots.

# Virtual investigation expansion - 2026-12-05 (0.5.0)

Expanded six original science labs to 148 activities: 44 Biology, 60 Physics and 44 Chemistry. The 142 new presets use 97 shared calculation/qualitative models or observation/planning stations. Primary/JHS/SHS stage filtering, subject navigation and experiment/topic search are implemented. Original cell, inheritance, circuit, projectile, atom and pH experiences remain intact.

The new workbench has original SVG apparatus/microscope/anatomy views, accessible apparatus matching with drag/drop or placement buttons, prediction drafts, variable control, run/pause/step sweeps, animation inspection, live readings, up to 30 captured trials, baseline comparisons, quantitative scatter/model curves and CSV export. Titration includes a virtual delivery button and ideal strong/weak-acid charge balance. Microscopy includes focus, illumination and objective controls. Qualitative stations compare prepared samples/reagents. Trial tables and predictions are temporary/exportable; private notebooks persist observations with current settings/readings. Science checks remain ungraded.

Nine acquired science-related curricula are scanned into metadata-only topic references and a public coverage report. The scan detects 67 pages with explicit practical-instruction wording, all with related activities. This detector can miss or overinclude activities. Zero unmatched detected pages does not establish exhaustive official experiment coverage or correct practical-level implementation. Exact mapping, edition applicability and qualified educator approval remain pending; approved lab mappings remain zero. Biological response curves are explicitly illustrative; diagrams are schematic and no empirical measurement claim is made.

Validation: 63 automated tests pass, including all model input boundaries/options, independent scientific checkpoints, qualitative controls, source metadata privacy and new experiment notebook isolation. TypeScript/Vite build passes with separately loaded dashboard/lab bundles and precaching of lazy assets. Expanded Chromium flow renders all 142 new presets across all 97 models/stations and passes apparatus matching, playback, trial plots/export, microscopy focus, anatomy selection, titration, account notebook persistence, stage filtering, mobile overflow and offline lazy loading. Existing six-lab, Basic 1-6 and learning-resource browser regressions pass. Desktop/mobile science views were visually inspected. The running app at http://127.0.0.1:5173 passes an anonymous smoke check for the 148-activity catalogue, source API, live titration, default graph axis, dark-mode diagram contrast and mobile chart containment. A development-only lazy-import ordering failure discovered during this check was corrected, then both the running app and the production build were rechecked. No PostgreSQL/live hosting/professional educational accuracy approval is asserted.

Earlier increment reports below are historical snapshots.

# Expanded learning materials - 2026-12-05 (0.4.0)

Expanded the original library from 21 to 59 lessons: 30 Primary, 14 JHS and 15 SHS. Every Basic/JHS/SHS year has original material. Every lesson now has two learning notes, two worked samples with at least three reasoning steps, an independent paper task with a hint/model response and three scored questions. Totals are 118 learning notes, 118 worked samples, 59 independent tasks and 177 original scored questions. Subjects remain selective; full curriculum coverage is not claimed.

A separate lesson reader provides step-by-step reveal/cover controls, conceptual notes, model reasoning, independent draft responses, lesson/work downloads and browser print layouts. Catalogue cards show sample/question counts and load lightweight summaries. Full lesson requests wait briefly for first-visit service-worker control; visited public lessons remain readable offline. Server marking and persistent progress remain online. Original assessment identifiers and existing accounts/attempts are preserved. Every lesson has an official subject-document reference with indicator mapping explicitly pending; no raw curriculum excerpts or WAEC papers were republished.

Validation: 50 automated tests pass; TypeScript/Vite production build passes. The isolated learning-resource Chromium flow passes catalogue/notes, reveal-next/full/cover controls, hints/model responses, retained in-lesson drafts, both download types, print visibility, new secondary-lesson marking, mobile overflow and offline visited-lesson reading. Existing Primary and six-experiment science lab browser regressions pass. Desktop/mobile/print screenshots were inspected. Download URL timing and a first-visit caching race found during QA were corrected and rechecked. The running app at http://127.0.0.1:5173 was checked with 59 lessons and new SHS 3 resources, without JavaScript errors.

All content remains awaiting qualified educator review and exact official indicator mapping. Full subject/topic coverage, licensed examinations, teacher marking, server-persisted independent drafts and verified production guardian workflows remain outstanding. The source archive is refreshed without private curriculum PDFs/extractions, local accounts or dependencies. Earlier increment reports below are historical snapshots.

# Primary school increment - 2026-12-05

Basic 1-6 is implemented across registration, the dashboard school-stage picker, year/subject browsing, saved profile settings and recommendations. There are 18 original primary starter lessons: Mathematics, English Language and Science for each of the six years, with 54 automatically scored practice questions. The existing 3 JHS/SHS lessons and 6 science lab experiments remain available. The library now contains 21 lessons and 63 scored lesson-practice questions; these are not licensed BECE/WASSCE past papers.

Primary activities include touch counters, tens/ones blocks, multiplication arrays, fraction exploration, cedis/pesewas decimals, percentages, vocabulary matching, sentence/food-chain ordering and reading comprehension. Browser read-aloud appears only when an English voice is available. Primary learners get their selected year's lessons first; grade changes preserve historical progress. Production primary self-registration is blocked pending a verified guardian workflow. Development consent remains self-attested, not verified guardian consent.

17 unique primary source PDFs were downloaded and staged, bringing the catalogue to 71 documents, 10,251 pages and 12,278 unreviewed reference candidates. Primary B1-B6 prefixes are supported. Historical OWOP documents have explicit applicability notices. No educator-reviewed lesson coverage is claimed.

45 automated tests and the production build pass. Chromium verified registration, Basic 1-6 lesson browsing, all interactive activity families, server scoring, persisted grade changes, preserved attempts and mobile layout. Existing science-lab browser regressions passed. Visual desktop/mobile checks completed. Primary subjects beyond the three starter subjects, comprehensive content, educator review, verified mappings and guardian verification remain outstanding.

# Science labs increment ? 2026-12-05

Implemented separate Biology, Physics and Chemistry lab navigation, with two working experiments per subject. Biology: plant/animal cell structure exploration and a monohybrid inheritance/Punnett model. Physics: reusable Ohm?s law explorer and projectile motion with graph, launch controls, gravity selection and flight-position inspection. Chemistry: first-18-element atom/ion model and logarithmic pH explorer at 25 ?C. Each activity has a stated learning objective, model limitations, reference link, reset control and an ungraded understanding check.

Authenticated lab notebooks save real observations together with control settings. Notebook records are account-scoped, included in personal data exports and removed on account deletion. PostgreSQL notebook RLS is authored but remains unexecuted. The student lesson viewer retains its existing fraction, circuit and quadratic explorers after a component extraction.

38 automated tests passed, including known scientific calculations, notebook persistence/export/access isolation and deletion. Chromium verified all six experiments, control updates, practice feedback, notebook settings, reload persistence, mobile overflow and the existing fraction explorer. Desktop/mobile screenshots were inspected. Production build passed. These are development activities awaiting educator review and official indicator mapping; no verified curriculum coverage or examination question-bank coverage is added.

# Current curriculum build increment

Acquired 54 unique official ministry-hosted curricula (12 JHS subject areas, 42 secondary documents), 8,311 pages and 8,369 unreviewed source-reference candidates. Download retries, JHS/SHS reference formats, provenance, hash deduplication, atomic staging, specialist review, optimistic revision checks and audited decisions are implemented. Public curriculum catalogue/search/stage filters and a protected review workspace are implemented. No curriculum content has been professionally approved or published.

29 automated tests passed; TypeScript/Vite production build passed; specialist Chromium review flow passed; the actual 54-document catalogue was checked on desktop and at 390 px mobile width. Dependency audit reported zero known production vulnerabilities. The development app is available at http://127.0.0.1:5173. PostgreSQL/Docker/live hosting are still unverified.

Next executable tasks: verify source editions/cohorts and full strand hierarchy; have qualified educators review extractions; connect accepted indicators to original, reviewed lesson versions; finish consent/account-verification controls; validate PostgreSQL/RLS; continue institutional and AI modules. The earlier first-increment log below is historical.

# Makers EduVerse progress ? 2026-12-04

This repository began in an empty workspace. No previous implementation was overwritten.

- Phase 1: In progress. Monorepo layout, source manifest, documentation and ingestion worker implemented. Official PDFs located through search; network downloads failed. Curriculum verification blocked on access and educator review.
- Phase 2: In progress. Student registration/login/logout, server authorization, persistent progress, quizzes, bookmarks, planner, audit events and account export/deletion implemented. Core SQLite API integration tests passed. PostgreSQL schema and forced owner policies implemented but not executed in this environment.
- Phase 3: In progress. Student learning interface, year selection, theme switching and navigation implemented. Institutional dashboards not started.
- Phase 4: In progress. Three interactive explorers and original quizzes implemented; mathematical model tests passed. Restricted lesson draft API implemented. Visual builder not started.
- Phase 5: In progress. Three original learning sequences, nine original questions, no educator-reviewed official mappings. Complete curriculum production not started.
- Phase 6: In progress. Explainable best-score mastery recommendations implemented and tested. Study chat and the moderated server API adapter are implemented in 0.7.0, off by default and awaiting live verification. Public production and Basic AI remain blocked. Full curriculum RAG and spaced repetition are not started.
- Phase 7: Not started. Original topic practice is available. Licensed exam banks and institution workflows remain outstanding.
- Phase 8: In progress. Public app/lesson cache, offline indicator, lesson JSON exports and lightweight SVG interactions implemented. IndexedDB and offline progress synchronization not started.
- Phase 9: In progress. Automated tests and production build executed; Docker files and CI provided. PostgreSQL, Docker, deployment and professional educational review remain unverified.

No feature is marked Reviewed without independent review. See TESTING.md for actual verification results. Read this file and KNOWN_ISSUES.md before continuing. Do not restart the project.

## Final verification for this increment
15 automated core tests passed. TypeScript/Vite production build passed; built JS is approximately 83 KB gzip and CSS 6 KB gzip. Chromium regression passed registration, quiz scoring, reload persistence, planner/bookmarks, themes, 390 px mobile overflow, actual offline lesson loading, Escape dismissal and account deletion. Desktop, mobile and fraction screenshots were inspected; an SVG sizing issue was corrected. This is software UI verification, not educator review. npm production audit reported zero known vulnerabilities. PostgreSQL/Docker/live hosting remain unexecuted.
