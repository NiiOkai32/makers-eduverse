# Student Studio

Open **Student studio** in Makers EduVerse 0.11.0. **Study setup** lets an individual learner choose a study year, subjects, a goal and available time. The Knowledge profile uses that preference and the existing roadmap to recommend an appropriate lesson. The setup links to the roadmap's starting checks. It never changes a child's verified age, guardian consent, account year or AI limits.

## Features

- **Activities.** Fourteen original tasks cover matching, fill-in responses, diagram labelling, chronological sequencing, reading comprehension, guided calculations, movement blocks and virtual circuit observations. Most award partial credit per correct step and explain corrections. The writing task uses self-review criteria instead of an automated essay grade. Dragging choices is optional. Select menus support keyboard and touch use.
- **Models.** Equal parts, a simplified cell, a position–time graph, virtual resistance, a wireframe cube, a fictional compass grid and event sequences complement the existing labs. Learners execute a fixed movement vocabulary, with no arbitrary code. Read-aloud uses an available on-device English voice and leaves the written story visible.
- **Workspace.** Save private notebook pages, linked excerpts and explanations, flashcards, weekly timetable blocks in Ghana time, project journals and whiteboards. Existing bookmarks and the roadmap are reused. **Save a lesson highlight** opens a workspace item linked to the lesson, ready for a short excerpt and comments. Saved pages are available on another authorized device. Updates use revisions to prevent stale edits from silently overwriting newer work.
- **Whiteboard.** Use freehand ink, lines, rectangles, circles and graph axes. Erase a chosen mark or undo a change. Keyboard users can add coordinate marks. Record intermediate reasoning in the accompanying note. The server stores bounded vector geometry, without image uploads.
- **Knowledge profile.** Existing quiz, prerequisite and lesson evidence is kept separate from studio practice results. The profile distinguishes demonstrated understanding, recorded quiz evidence and insufficient evidence. Personal milestone downloads describe observed platform learning. They do not constitute accredited qualifications.
- **Projects and dictionary.** Three original projects include objectives, affordable materials, safety guidance, steps, reflection and self-review rubrics. Eight authored English glossary entries include written pronunciation, an example and a related lesson. Reviewed Ghanaian-language entries are pending.

## Curriculum and safeguards

Thirteen activities link to existing catalogue lessons and the solar system introduction is enrichment. The service can show a published mapping from a related lesson, including its cohort and source page, when one exists. **Studio activity mappings are pending educator review.** No activity claims official approval. Server grading enforces the existing prerequisites for related lessons. Studio practice points cannot modify existing quiz marks, mastery, curriculum or safety records.

The studio uses the existing student permission and account session. Workspace entries and preferences are owner-only and are included in account export. Account deletion cascades to the new tables. Validated public catalogue data from a prior visit can be used offline, without the marking keys. Private pages and score records are excluded from the offline cache. A connection is required to save and mark. Unsaved changes live in the current tab. Live AI and payment restrictions remain closed.

## Implementation inventory

- `packages/learning/studio.mjs` contains content, public projections and step marking.
- `apps/api/student-studio.mjs` contains the service. `app.mjs` mounts it and extends export. `progression.mjs` supplies published mapping evidence. `store.mjs` loads the additions.
- `database/migrations/012_student_studio.sql` creates preferences, workspace entries and separate practice attempts. `013_student_studio_policies.sql` adds PostgreSQL owner policies. PostgreSQL deployment and row policies still need staging verification.
- `StudentStudio.tsx`, `StudyBoard.tsx`, `StudioVisuals.tsx` and `studio.css` provide the lazy-loaded interface. `main.tsx` and `LessonView.tsx` add navigation and linked notes.
- `apps/web/public/sw.js` and `scripts/offline.mjs` define the public-only cache addition. `package.json` and its lockfile update the version and test command.
- `tests/student-studio.test.mjs` and `tests/student-studio.browser.mjs` cover content, marking, ownership, safeguarding, sync, keyboard access, mobile layout and offline cache. Run `npm test`, `npm run build` and `npm run test:studio-browser`.

Remaining work includes independently approved mappings, expanded topics and authentic geography or history content, educator marking of writing and projects, reviewed translations, private offline synchronization, and broader assistive technology verification.
