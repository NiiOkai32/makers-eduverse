# Makers EduVerse platform enhancement audit

## Baseline inventory

| Area | Baseline status | Implementation decision |
| --- | --- | --- |
| Existing accounts, lessons, progress, virtual labs and assessments | Implemented for current development workflows | Reused the existing application routes, role checks, lesson identifiers and simulation catalogue |
| Educator and guardian workspaces | Partially implemented | Reused educator applications, lesson planning, guardian verification and safeguarding. Hosted classroom authorization remains pending |
| Curriculum review and publication | Implemented for pathway mappings | Reused source checks, revision tracking and active mapping publication. Lesson supplements now have their own editorial review in Content Studio |
| Lesson authoring | Implemented but inaccessible for routine editing | The existing draft API and table were available. Added an editor and review queue for supplements linked to an existing lesson |
| Educational error reporting | Partially implemented | Existing curriculum alignment flags and confidential safeguarding intake cover different needs. Added a dedicated educational queue for lessons, questions and labs |
| Platform administration | Partially implemented | Linked content operations with staff administration, existing verification and safeguarding controls. Storage, backup operations, billing, AI cost dashboards and broader maintenance controls remain planned |
| Feature flags | Partially implemented | Added audited database controls for the AI tutor and educator Word export. Provider configuration, role enforcement and tutor eligibility remain prerequisites |
| Database reliability | Requiring improvement | Added PostgreSQL migration and row policy checks for an isolated CI database. Hosted rollout, backup recovery practice and further retention work remain pending |
| Educational analytics | Partially implemented | Existing pathway, curriculum and class summaries provide learning evidence. Platform-level aggregated adoption and performance reporting remain planned |
| Learning modes | Partially implemented | Lesson explanations, guided and scored practice, challenges, visual models and audio controls already exist. Unified mode selection and progress continuity are Phase 2 work |
| Printable resource centre | Partially implemented | Existing educator Word exports and lesson, lab and plan downloads provide a starting point. A central resource catalogue and broader format support are Phase 2 work |
| Advanced simulations | Partially implemented | Science experiments, microscopy-related observations, electricity models, maths and practical subject activities provide existing coverage. Circuit construction, molecular construction, hardware assembly, robotics, agriculture, financial scenarios, environmental investigations, technical drawing and mathematical construction need objective-by-objective review before expansion |
| Practical Skills Academy | Missing as a unified programme | Computing, business and research-related learning already exists in the catalogue. Phase 3 can reuse it for optional competency-based programmes |
| Career and university guidance | Missing as a dedicated centre | Phase 3 needs dated primary-source records for admissions and scholarships, plus private goals and application planning |
| Accessibility and performance | Partially implemented | Reused lazy loading, existing responsive panels, accessible form labels and reading preferences. Device and assistive-technology coverage still needs broader testing |

## Delivered workflows

Teachers can draft and preview a plain-text supplement attached to an existing lesson. A curriculum specialist or platform administrator other than its author can move it into review, request corrections, approve it, publish it or archive it. A reviewer can restore an archived supplement with a recorded approval. Approval and publication require an explicit checklist confirmation. Published supplements appear in the full application lesson view. This release includes no new lesson supplements and makes no new claims of curriculum verification.

Learners and staff can submit a category against a known lesson, question or laboratory. The report contains a catalogue reference and category. It has no reporter identity or free-text input. Staff can claim and triage issues, assign severity and record a correction. Revision checks and history record concurrent edits and review decisions. Confidential safeguarding reports continue through their existing workflow.

Platform administrators can pause the AI tutor and educator Word export. The API reads these flags before serving the protected operation. The tutor also rechecks the flag before delivery. Changes require the existing authenticated staff session and MFA. Each change is recorded in the flag history and audit log.

## Rollout and files

Migrations `018_content_operations.sql` and `019_content_operations_policies.sql` add the educational queue, workflow histories, feature flags and PostgreSQL row policies. The existing `lesson_drafts` table stores supplements. Local SQLite enables content operations by default. For a hosted runtime, apply the migrations in the private application schema with administrative credentials and grant the application role only its required operations. The runtime needs select, insert and update on the queue and feature flag tables, and select and insert on the corresponding history tables. Enable `CONTENT_OPERATIONS_ENABLED=true` only after the runtime-role check.

The backend integration is in `apps/api/content-operations.mjs`, `apps/api/app.mjs`, `apps/api/store.mjs` and `apps/api/educators.mjs`. UI integration uses `ContentOperations.tsx`, the main application, lesson types and the existing lab page. The API test uses synthetic accounts. The CI migration job applies migrations twice and checks reporter and administrator row permissions in a disposable PostgreSQL service.

## Next priorities

Finish Phase 1 with rich-text and equation editing, media governance, expanded feature controls and platform operations dashboards. Exercise backup recovery and runtime-role policies in authorized isolated infrastructure. Then unify lesson modes and discoverable exports before expanding simulations. For Phase 3, verify career sources and build the Academy on approved learning content and practical assessments.
