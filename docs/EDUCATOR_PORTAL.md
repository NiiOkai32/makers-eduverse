# Makers EduVerse for Educators

## Architecture and foundation

The educator workspace runs in the existing React application and Express API. It uses the existing session cookie, role checks, TOTP, SQLite development store and PostgreSQL deployment store. Students keep their learning home. Teacher accounts land in the educator workspace, guardian accounts in the family dashboard, and administrators and verification officers in the administration workspace.

The curriculum explorer reads the shared subject registry, lesson catalogue, prerequisite graph and active published curriculum mappings. Teacher drafts copy the material selected at creation time so that a later catalogue update does not overwrite a teacher's edits. The explorer and all newly generated drafts use the latest published mapping. A mapping still awaiting publication is shown as pending. Scheme dates and generated activities are Makers EduVerse recommendations.

Teachers and applicants can create private lesson plans, reusable templates, schemes and teaching resources. Plan, scheme and resource generation uses the catalogue and deterministic templates. Saved plans autosave during editing. Saved documents can be downloaded as editable Word files, printed or saved to PDF. Worksheet drafts offer separate learner and teacher copies. Teacher presentation controls wrap the existing shared science and subject simulations. The synthetic classroom can pass a subject activity or an investigation's linked lesson to the existing assignment composer.

## Access and safeguarding

Registration can create a student, pending teacher applicant or pending guardian applicant when registration and the corresponding workspace are available. A teacher applicant can prepare private material. An administrator or verification officer with a verified authenticator records an independently checked professional reference or register decision. Approval or revocation clears the applicant's active sessions. Verified educators sign in again and set up or verify their authenticator before reaching privileged routes. Guardian verification and child relationship checks use the existing family workflow.

Classroom assignment and roster routes remain available in local SQLite for synthetic testing. Hosted rollout of learner-facing classroom tools depends on a verified guardian authorization and group invitation workflow. The educator foundation does not introduce child messaging or new AI or billing permissions.

Migrations 016 and 017 add educator applications, private teaching documents and PostgreSQL row-level policies. For a hosted release, apply them in the same private schema as migrations 014 and 015. Grant the runtime role SELECT and INSERT on both educator tables, UPDATE on review columns and document edit columns, and DELETE on educator documents. Verify the policies with actual non-owner runtime sessions before enabling the workspace. Production registration retains the existing server gate.

## Delivery order

1. Teacher foundation. Role-aware registration, verification, dashboards, shared curriculum, lesson planning, schemes and private resources.
2. Teaching preparation. Expand presentations, editable PowerPoint, structured assessment and question bank, remaining document formats, and educator AI with reviewed privacy and operating limits.
3. Classroom interaction. Add authorized invitations, guardian approval for groups, revocation checks, lab session assignments, and a gradebook.
4. Teaching intelligence. Add evidence-based analytics, differentiated instruction and teacher-reviewed grading suggestions.
5. Professional tools. Expand timetable, portfolio and professional development. Prepare commercial options only after explicit authorization.

Multiple simultaneous teacher and guardian roles require a session-scoped role model and matching database policies. The current account continues to have one authoritative role.

## Implementation map

- `apps/api/educators.mjs` owns educator verification, private planning, shared curriculum draft generation and authenticated exports. `apps/api/educator-docx.mjs` generates Word files.
- `apps/api/app.mjs`, `apps/api/store.mjs`, `apps/api/safety/routes.mjs` and `apps/api/teaching-workspace.mjs` connect existing authentication, migrations and classroom boundaries.
- `apps/web/src/EducatorPortal.tsx`, `apps/web/src/LabPresentation.tsx` and `apps/web/src/educators.css` provide the tools inside the shared app. The existing app shell, navigation, lesson view, labs, guide and classroom composer host these tools.
- `database/migrations/016_educators.sql` and `017_educators_policies.sql` define the private records and PostgreSQL policies. `tests/educators.test.mjs` checks the account lifecycle, document isolation, prerequisite schedules and exports.
