# Makers EduVerse API

All endpoints use JSON. Mutating requests require `X-Eduverse-Client: web`; browser Origin must exactly match APP_ORIGIN. Authentication uses the HttpOnly me_session cookie. Response errors include `error`; validation adds field details. Default global limit: 180 requests/minute/IP; auth: 20/15 minutes/IP. Reverse proxy configuration must be reviewed before production.

- GET /api/health: service status and disabled integrations.
- POST /api/auth/register: email, password (12?128 chars), name, level, adultConsent=true. Creates student only; production closed by default.
- POST /api/auth/login: email/password. GET /api/auth/me: authenticated profile. POST /api/auth/logout: revokes current session.
- GET /api/lessons and /api/lessons/:id: public lessons without scoring keys. New subject lessons can include an original glossary and a linked subject activity.
- GET /api/subjects: public stable subject IDs, aliases, school stages and grade availability, programme discovery tags, document-level sources and authored lesson IDs. Programme tags support browsing. Actual combinations and curriculum mapping require review.
- GET /api/curriculum: official source manifest and honest coverage state.
- POST /api/attempts: lessonId, answers keyed by question ID, submissionId UUID. Scores on server; complete submissions only; same submission retry is idempotent.
- GET /api/progress: own attempts, unique mastery, XP, bookmarks and recommendations.
- POST /api/bookmarks/:id: toggle known lesson bookmark.
- GET /api/plans; POST /api/plans with title/dueDate YYYY-MM-DD; PATCH /api/plans/:id with done boolean. Owner-filtered.
- GET /api/account/export: own personal records. DELETE /api/account with password: confirm and erase account/records.
- GET /api/admin/audit: platform_admin only.
- GET/POST /api/author/drafts: teacher/curriculum_specialist/platform_admin only. POST accepts title and typed text/fraction/circuit/quadratic components. Persists private drafts; no publish endpoint.
- GET /api/tutor/status and POST /api/tutor: connection status and authenticated study chat; see the 0.7.0 contract below. Replies remain disconnected until development configuration is enabled.

Roles cannot be selected or elevated through public registration. Provision educator roles only through a trusted administrative process; its management UI remains outstanding.

## Curriculum endpoints
- GET /api/curriculum/catalogue: public document metadata, counts and honest coverage state; no source snippets.
- GET /api/curriculum/review: curriculum_specialist/platform_admin only; filters documentId, status, kind, q and page; fixed 25-row pagination.
- POST /api/curriculum/review/:id: specialist/admin only. Body: decision accepted/rejected, revision integer, notes (10?2000 chars); acceptance also requires definition, strand and subStrand. Stale revisions return 409. Decisions and review events commit atomically. No lesson publication occurs.

## Science lab notebooks
- GET /api/labs/notebook?experiment=cells|genetics|circuits|projectiles|atoms|ph: authenticated learner?s latest 50 observations for the selected experiment. Returns parsed control snapshots.
- POST /api/labs/notebook: experimentId, observation (5?2000 characters) and controls (up to 25 flat string/finite-number settings). Persists the authenticated owner ID and server timestamp. Limits each account to 500 saved observations.
- DELETE /api/labs/notebook/:id: removes only an observation owned by the authenticated learner.
- GET /api/account/export now includes labObservations. Account deletion cascades to lab observations.

Exploration questions are local, ungraded learning checks. They are not examinations and do not award lesson mastery or XP.

## Primary years and learning profile
Registration level now accepts Basic 1-6, JHS 1-3 and SHS 1-3, using the shared levels module. Production Basic self-registration returns 503 while guardian verification is unavailable.
PATCH /api/account/profile accepts {level}; it updates only the authenticated user's year and records an audit event. Invalid years fail validation and roles cannot be changed through this endpoint. All prior progress is retained. Progress recommendations use lessons matching the user's selected year; existing secondary cohorts with no exact starter use same-stage revision lessons.
GET /api/lessons now includes 18 original primary starters. Scored question answer keys remain private; guided activity hints/checks are intentionally client-side and do not award grades.

## Learning resources (0.4.0)
GET /api/lessons retains the full public lesson collection for compatibility. GET /api/lessons?summary=true returns catalogue metadata plus workedExampleCount/practiceCount, omitting learning notes, examples, tasks and question bodies. GET /api/lessons/:id returns a full lesson with sections, workedExamples (problem/steps/answer), commonMistakes, paperTask/paperHint/paperAnswer and a nullable curriculumSource document reference. The reference is explicitly indicator-mapping-pending. Every question strips answer and explanation until authenticated server marking. Worked-sample and paper-task solutions are intentionally public instruction, not assessment keys. Unknown lesson IDs return 404.

## Virtual investigations (0.5.0)
GET /api/labs/coverage returns the generated, metadata-only lab source audit: document title/stage/URL/hash/page count, candidate practical page numbers, related experiment IDs, unmatched pages, experiment/model counts and review limitations. It is public and contains no source excerpts, local paths or learner information. If no audit has been generated, it returns 503. Regenerate with npm run labs:audit after acquiring sources.

The existing lab notebook GET/POST/DELETE endpoints accept all 148 registered experiment identifiers. New model controls include a model identifier, current numeric/choice inputs, recordedTrials count and short formatted reading fields. Validation still bounds entries and string/number fields; it does not certify learner observations as physical measurements. Records remain account-scoped, exported with the account and deleted with it. Full trial arrays are not uploaded by the workbench; users export their temporary trial table as CSV. No new database migration is needed.

Version 0.6.0 registers human-reproduction-jhs and human-reproduction-shs with the existing notebook endpoints. Their primitive snapshots include learningStage, selected structure, topic, illustrativeCycleDay and development stage. The coverage API now includes customActivityCount and requestedExtensions, distinguishing the unmatched requested JHS extension from official source-topic matches. No new endpoint, clinical record or assessment-score API is introduced.


## Student chat (0.7.0)
GET /api/tutor/status is public and returns available, code, message and text/history limits, never a key or provider error. Availability indicates configuration eligibility, not a completed provider health check.
POST /api/tutor requires a session and X-Eduverse-Client:web. Body: {messages:[{role:"user"|"assistant",content:string}],context?:{kind:"lesson"|"lab",id:string}}. Body/profile/system prompt extensions are rejected. History begins/ends with user and alternates, with at most 11 messages, 1,000 characters for the current question, 4,000 per earlier message and 12,000 total characters. The server resolves the selected catalogue entry, never client-supplied learning prose.

Success: {answer,kind:"answer"|"support",historyAccepted:boolean,context?:{kind,id,title}|null,references:[{title,url}]}. Support redirects are explicitly labelled and excluded from future client history. References are supplied learning materials, not verified generated citations. Failure: {error,code?}, using 400 invalid input, 401 sign-in, 403 Basic AI gate, 409 account request already active, 429 local rate limit, 502 incomplete response, 503 unconfigured/disabled/provider unavailable or 504 timeout. One active request and 12 attempts/minute/account apply; failed attempts count. No provider retry, automatic grade, transcript database or chat-history endpoint exists. Disconnects abort provider requests. NODE_ENV=production blocks the real adapter regardless of key/opt-in settings.

## Safeguarding API (0.8.0)

The /api/safety namespace exposes public help plus authenticated profile, MFA, private reporting, guardian consent, classroom assignment, verification, case review, privacy request and platform administration routes. Privileged roles use recent session MFA. The tutor applies central policy before spend and response delivery, and every external model call rechecks policy. See the [safeguarding guide](docs/SAFEGUARDING.md).
