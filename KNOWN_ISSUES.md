# Makers EduVerse known issues and next tasks

This increment does not satisfy all production readiness criteria.

1. Acquisition is now implemented for 71 unique ministry-hosted curriculum PDFs. Direct NaCCA URLs and some duplicate-upload variants still fail intermittently. Verify editions/cohorts, approved subject combinations and redistribution rights. Review/import workflows now exist; qualified educator decisions, complete hierarchy validation and published lesson mapping remain outstanding.
2. PostgreSQL schema/RLS is authored but unexecuted. Provision a test instance, use non-superuser/no-BYPASSRLS, exercise account-isolation/cascade tests, separate migration/runtime users and introduce migration locking.
3. Authentication lacks email verification, recovery, privileged MFA and verified guardian consent. Complete these before public student registration. No regulatory compliance claim is made.
4. 59 original lessons are awaiting educator review. A source catalogue for 17 primary, 12 JHS and 42 secondary documents exists. English and Computing now have selective original material. Complete subject/topic coverage, verified indicator mappings, licensed examinations, accessible media and content publication workflows remain outstanding.
5. Production AI/RAG, payments, teacher/parent/school dashboards, institutional analytics and visual authoring UI are not implemented. Restricted draft API and schema foundations do not complete those modules.
6. Service worker caches visited public lessons and built assets only. Public lesson JSON and work drafts can be downloaded; no IndexedDB queue, conflict handling, offline marking, sync or managed offline course packages. Cache version must change when shipping breaking frontend changes.
7. Lesson reading, primary activities, curriculum and lab screens are separate components; dashboard/account/planner navigation remains in the React entry module. Add route-level lazy loading as modules grow. Error and loading states exist but require broader accessibility and browser review.
8. Docker and remote deployment not executed; Docker and Git were not available on PATH at initial inspection. No repo remote or live URL is configured. Source archive excludes private local records and dependencies.
9. Curriculum specialist review and student offline lesson reading passed browser checks; institution policies, full threat model, backups and nationwide performance remain unverified.

Next executable order: validate PostgreSQL and policies; unblock official sources; build review/validated import; implement verified identity/consent; add educator publishing; map reviewed content; add school-scoped workflows; implement RAG with evaluated safeguards; finish offline sync; complete release audits and deploy.

Science labs now contain 150 activities (46 Biology, 60 Physics, 44 Chemistry), including 142 new presets across 97 shared models/stations the original six labs and two dedicated reproduction modules. Private notebooks save current settings/readings. Exact source-practical completeness, professional educational review, official indicator mapping and graded practical assessments remain outstanding. PostgreSQL notebook policies are supplied but unexecuted.

Basic 1-6 now has working account/year selection, 30 original Math/English/Science lessons, interactive activities and persistent assessments. It does not yet cover every primary subject or official learning indicator. Educator review, verified lesson mapping, full multilingual/accessibility review and verified guardian workflows remain outstanding. The 17 acquired primary PDFs include historical OWOP sources with applicability notices.

Worked samples and independent model responses are instructional and intentionally public. Only lesson MCQs are automatically marked. Independent writing/reasoning drafts are not server-saved or teacher-marked; the interface states this, and a local download keeps a copy. Printing is implemented through browser print styles; font/pagination differences across browsers still require wider review.

The lab source audit scans nine acquired science documents and finds 67 pages with explicit practical-instruction wording; all have related keyword/topic activities. This is not an exhaustive practical denominator or verified implementation coverage. Broad topic matches and concept stations must be checked against actual source procedures. No educator-approved lab mapping is claimed.

Many biological and some physical response curves are illustrative. Their readings are model outputs, not empirical student measurements. Microscopy and anatomy images are schematic, not real micrographs. Prepared qualitative tests simplify observations. Full trial tables and prediction drafts are held only while an activity is open and must be exported; notebooks persist a written observation and current snapshot, not the whole trial table. Existing six labs retain their earlier interfaces. Broader browser/assistive-technology and educational usability review remains pending.

Reproduction 0.6.0 uses original schematic diagrams and a synthetic, fixed 28-day cycle example. It is not a cycle tracker, clinical diagnostic model or individual fertility prediction. No personal dates or sexual history are requested. Study guides and local self-checks support revision; they do not award lesson mastery. The JHS module is a requested extension without a direct topic match in the acquired JHS Science source. Both levels still require specialist curriculum/educational review.

The new titre calculator uses a user-selected teaching tolerance and the closest agreeing pair when all entered readings do not agree. It does not certify an examination-board marking rule. Local entries must be recorded in a notebook to retain the result; they are not automatically uploaded. Existing titration model assumptions continue to apply.


Student chat 0.7.0: UI and bounded, moderated Responses API adapter are implemented. No API key is configured by this change and no live model response, account model access, educational answer quality or moderation effectiveness has been verified. AI is off by default. Only selected original public material is supplied; this is not a reviewed curriculum retrieval system. Reference links do not verify generated claims. Conversation history is memory-only, with no server transcript store or cross-device sync.

AI requests for Basic years and all production deployments are blocked. School year is self-selected and does not prove age; development enablement is for adult evaluation only. Verified age/guardian workflows, the required provider data controls for young children, safeguarding monitoring/escalation, educational evaluation and privacy review remain release prerequisites. store:false does not establish organization-approved Zero Data Retention.

## Safeguarding operational dependencies

The implementation requires independent human age and relationship review, staffed case triage, explicit platform policy approval, staged PostgreSQL verification and lawful data request fulfilment. Local AI screening may miss or overblock content. See [the release checklist](docs/SAFEGUARDING.md).
