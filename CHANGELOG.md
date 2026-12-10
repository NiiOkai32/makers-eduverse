# Makers EduVerse changelog

## 0.13.0 subject coverage and interactive learning – 2026-12-09

Registered Basic, JHS and SHS subject offerings with searchable aliases, grade and programme discovery, source references and explicit coverage status. Added 12 original lessons and eight linked activities for priority subjects, using the existing practice and progression workflow. Added device-specific subject choices during onboarding and in Settings. See the [subject coverage report](docs/SUBJECT_COVERAGE_REPORT.md) for sources and remaining education review.

## 0.7.0 student study chat - 2026-12-07
Added a floating student chatbox, navigation/support entry points and lesson/lab context. Added sign-in, connection/offline status, plain-text replies, bounded recent history, cancellation, clear/download tools and responsive light/dark layouts. Prepared a server-only OpenAI Responses adapter with input/output moderation, timeouts, safe errors and per-account request/concurrency limits. No key or live OpenAI call is included. AI stays off by default; Basic-year and production access remain blocked pending safeguarding work. No new transcript storage or database migration. Added isolated API/provider/browser tests and local environment loading.


## 0.6.0 human reproduction and SHS titration - 2026-12-07
Added dedicated JHS/SHS human reproduction modules with original male/female anatomy diagrams, organ selectors, stage-specific teaching notes, cycle/gamete/development interactions, health/respect topics, local revision checks and study-guide downloads. Added visible Biology reproduction and SHS Chemistry titration entry points. Retained the existing titration simulations and added a practical guide plus repeat-titre/concordance calculator. Registered the new modules in private notebooks and the source inventory; total lab activities are now 150. The requested JHS extension is explicitly awaiting curriculum mapping.

## 0.5.0 virtual investigations - 2026-12-05
Expanded six labs into 148 virtual investigations across Biology, Physics and Chemistry, with Primary/JHS/SHS filtering and search. Added 97 shared teaching models/stations and 142 presets, original schematic diagrams, apparatus matching, parameter sweeps, live readings, trial capture/comparison, plots and CSV export. New experiments use the existing private notebook API for current settings/readings. Added official source-page topic references and a metadata-only practical-page audit covering nine acquired curricula. The lab bundle is loaded separately and included in offline asset caching. Exact curriculum completeness, indicator mapping and educator approval remain pending.

## 0.4.0 learning materials - 2026-12-05
Expanded the library from 21 to 59 lessons, covering every year from Basic 1 through SHS 3. Added 118 learning notes, 118 multi-step worked samples and 59 independent tasks with hints/model responses; the library now has 177 original scored questions. Added a dedicated lesson reader with reveal/cover controls, printable solutions, temporary draft/download tools, document-level official references and lightweight catalogue resource counts. Preserved all original lesson/question identifiers, account records and marking behavior. Educator review and indicator mapping remain pending.

## 0.1.0 ? 2026-12-04
Created monorepo foundation, React learning interface, real authentication/session backend, original interactive learning sequences, server-side assessments, progress/recommendations, planner/bookmarks, account data controls, source manifest and bounded curriculum research worker. Added PostgreSQL foundation and owner policies, Docker/CI configuration and project documentation. Updated PDF parser to address a high-severity advisory. Entire platform remains in development.

## Curriculum acquisition and review increment
Acquired 54 official ministry-hosted curriculum documents. Added retry-safe downloads, directory discovery, JHS/SHS reference formats, source evidence, hash-verified atomic staging, review revision/audit handling, a public catalogue and specialist review workspace. Preserved all previous student features and increased the automated suite to 29 tests. No educator approval or verified lesson coverage is claimed.

## 0.2.0 science labs ? 2026-12-05
Added dedicated Biology/Physics/Chemistry navigation and six working experiments, original SVG diagrams, adjustable scientific models, model limitations and local understanding checks. Added authenticated, account-isolated notebooks with saved experiment settings, export and deletion. Reused the existing circuit component and retained lesson functionality. Added scientific/API/browser verification; automated suite now has 38 passing tests.

## 0.3.0 primary school - 2026-12-05
Added Basic 1-6 account/profile support, stage/year navigation, grade-specific starter lessons/recommendations, 18 interactive Math/English/Science lessons and 54 new practice questions. Acquired/staged 17 primary source PDFs, supported B1-B6 reference codes and labelled historical OWOP material. Production primary registration stays closed pending verified guardian support. Preserved secondary learning and science labs.

## 0.8.0 Safeguarding, family and staff controls

Added age assurance, guardian review and consent, AI access and time limits, privacy-first moderation, encrypted safeguarding cases, MFA, academic classroom controls and platform administration. Added operator guidance and policy drafts. Production AI remains disabled.

## 0.10.0 · Independent revision and reading preferences

Added a learner-owned revision notebook, server-timed recall intervals, device-level larger learning text and high contrast, and additive learner-only review storage. Standard app instances now close deferred school routes while preserving legacy records and safety restrictions. See the readiness audit and the five-phase development roadmap.

## 0.11.0 Student Studio

Added study preferences, 14 original activities, step marking, synchronized private notes and whiteboards, learning evidence, three projects, an English glossary and personal milestone downloads. Activity mappings await educator review.

## 0.12.0 · Navigation and in-app guide

Grouped navigation into Learn, Practice, Track progress, and Help & account. Added a searchable 24-topic guide, first-session checklist, contextual entry from the top bar, and direct links to relevant Studio tabs. The mobile drawer supports Escape, keyboard focus containment, and focus restoration on dismissal.
