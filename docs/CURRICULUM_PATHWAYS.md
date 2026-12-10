# Curriculum sequencing and progression operations

## Student and family use

Open **Learning roadmap**, select a class or subject, then use **Continue learning**. The roadmap lists authored lessons, required and helpful preparation, available checks, and the most recent guided lesson. Users can preview public lessons and revisit previous material. Guided starts and graded assessment submissions check mandatory prerequisites on the server. Independent lessons remain available. A signed-in student can download their learning-path records with their account data.

Recommended edges are Makers EduVerse teaching suggestions pending educator review. Groups support alternatives, and separate required groups must all be met. For example, the JHS 2 ratio and percentage lesson requires Basic 6 ratio evidence plus either Basic 6 percentage evidence or JHS 1 fraction evidence. The path can be satisfied with the available starting checks. Six existing labs link to suggested preparation topics. These connections remain pending educational review. Simulations, public lesson previews and offline notes remain learning resources. They do not earn practical competency evidence by themselves.

The default score bands are below 50% for foundation revision, 50–69% developing, 70–79% practice recommended, 80–89% proficient and 90–100% strong proficiency. Classroom plans can adjust these thresholds. A strong one-time starting check may meet a conceptual prerequisite. The initial bank includes 12 distinct short-answer and multiple-choice checks across the seven authored subjects. Graded lesson quizzes continue to use their existing question IDs. Repeated unsuccessful quiz attempts followed by a passing score call for independent confirmation before progression. The roadmap also lists recently missed questions to revisit, and supplies the lesson's original worked examples, guided practice and paper tasks. Practical lessons require teacher observation before mastery.

A verified guardian can open their linked learner's roadmap from **Safety & family**. It shows learning summaries and a suggested home activity. It does not expose tutor messages or safeguarding records.

## Teacher operations

Verify your authenticator in **Safety & family**. Under an assigned classroom, expand **Curriculum planning and practical evidence**.

- Save an academic year, dated periods, teaching weeks and thresholds. Dates are local school planning values. A teaching, revision or assessment week can reference several catalogue lessons. The API rejects out-of-range weeks, overlapping periods, duplicate weeks, wrong-year lessons and stale writes. The roadmap retains unscheduled material and the report lists it.
- Record observed competency or approve an educational unlock for a specific learner and lesson. Use a concrete learning rationale. An unlock changes the guided path without awarding mastery or changing safeguarding settings. Where more than one classroom plan applies to a learner and year, the highest value for each mastery threshold applies.
- Download the weekly lesson plan for objectives, foundations, independent work and assessment notes. Download the academic report for assigned learners and teaching coverage. These are school records. Apply the existing access and handling policies.

Example plan shape

```json
{
  "academicYear": "2026/2027",
  "level": "JHS 2",
  "periods": [{"label": "Term 1", "start": "2026-09-14", "end": "2026-12-11"}],
  "weeks": [{"period": 0, "week": 1, "kind": "teaching", "lessonIds": ["jhs-2-ratio-percentage"]}],
  "thresholds": [50, 70, 80, 90]
}
```

The dates above illustrate the format and carry no official GES calendar status.

## Source and publishing operations

1. Use the established curriculum acquisition pipeline and the **Curriculum** reviewer screen. A hash-verified extraction is evidence for review. Confirm the source page, actual official code, content standard, strand, sub-strand, subject, edition and class/cohort applicability.
2. In **Curriculum versions and publishing**, create a draft scoped to a catalogue class and subject. Supply a graph keyed by stable lesson ID and map each reviewed lesson using its accepted indicator candidate ID, accepted content standard code, source edition and cohort. A graph field uses groups such as `{"kind":"mandatory","anyOf":["fractions","basic-6-percentages"]}`. A missing graph entry uses the baseline suggestion. An empty group list explicitly clears edges for that lesson.
3. Advance draft → pending verification → under review → approved → published. A second qualified reviewer is required for approval. Check source interpretation and educational rationale in the review record. Source revisions after approval require another version. Published versions replace the active version for the same class and subject, archiving the predecessor. Revisions, decisions and existing learner history are retained.
4. Download **Curriculum alignment by class and subject** to review catalogue mapping coverage, unmapped reviewed indicators, missing assessments, duplicate catalogue topics, placement differences, stale mappings and source subject gaps. Exact title matching is a review aid. Aliases, elective groups and complete required-indicator inventories still require educational review.
5. Confirm curriculum calendars and cohort applicability independently before institutional rollout. This implementation has one active published version per class and subject, with source edition and cohort recorded in the mapping. It does not automatically select a Ghanaian cohort or programme from a learner's enrolment year.

Source documents and checks

- NaCCA describes the standards-based primary curriculum and the B7–B9 Common Core Programme. Its primary teacher resource pack includes guidance for schools preparing their schemes of learning. No programme-wide term and week calendar was transcribed. [NaCCA curriculum development](https://nacca.gov.gh/curriculum/), [Common Core Programme](https://nacca.gov.gh/common-core-programme-ccp/), [Primary teacher resource pack](https://nacca.gov.gh/wp-content/uploads/2019/06/TEACHER-RESOURCE-PACK-P1-P6.pdf).
- Reviewed local acquisition extracts include a Basic 2 place-value reference on PDF page 41 and a Basic 4 unit-fraction reference on page 37. The JHS mathematics source contains benchmark fraction conversions on page 47 and foundational right-triangle ratios on page 175. The secondary mathematics source places a quadratic equation outcome on page 314 in the SHS 3 section. The app records these five comparisons as pending. [Lower Primary Mathematics](https://curriculumresources.edu.gh/basic/wp-content/uploads/2026/05/MATHEMATICS-BASIC-B1-B3.pdf), [Upper Primary Mathematics](https://curriculumresources.edu.gh/basic/wp-content/uploads/2026/05/MATHEMATICS-BASIC-B4-B6-2.pdf), [JHS Mathematics](https://curriculumresources.edu.gh/jhs/wp-content/uploads/2026/08/MATHEMATICS-JHS1-JHS3.pdf), [SHS Mathematics](https://curriculumresources.edu.gh/wp-content/uploads/2024/11/Mathematics-Curriculum.pdf).
- Use official GES and NaCCA guidance for current school schedules, source applicability and terminology. Cohort-by-cohort SHS schemes, all teaching packs, Kindergarten content, compulsory subject inventories and complete indicator denominators remain pending. [Ghana Education Service](https://ges.gov.gh/), [NaCCA secondary education curriculum](https://nacca.gov.gh/secondary-education-curriculum/).

## Implementation inventory

- The dependency graph, mastery and roadmap are in `packages/curriculum/pathways.mjs`. The authored checks are in `packages/curriculum/diagnostics.mjs`. Page-level source comparisons are in `curriculum/manifests/pathway-evidence.json`.
- `apps/api/progression.mjs` implements the targeted student, parent, teacher, approval and coverage APIs. `apps/api/app.mjs` reuses that service in graded assessments, existing progress and tutor context. `apps/api/tutor.mjs` uses a minimal learning summary and existing AI approval rules.
- `database/migrations/008_progression.sql` adds visit, diagnostic, evidence, plan, publication and review records. `009_progression_policies.sql` adds PostgreSQL row policies. `apps/api/store.mjs` loads the additive migrations. Existing lesson IDs, quizzes and learner attempts remain available.
- `Roadmap.tsx`, `PathwayStaff.tsx` and `pathways.css` implement the new views, linked from `main.tsx`, `LessonView.tsx` `SafetyHub.tsx` and `Labs.tsx`. `package.json` and the lockfile update the version and test command.
- `tests/pathways.test.mjs`, `tests/pathways.browser.mjs` and the expanded tutor API test exercise progression, consent separation, isolation and curriculum context.

The current content manager versions graph rules and source mappings for existing catalogue lessons. Creating new subjects, lessons, labs or assessment types still uses the existing authored content workflow. The app needs a larger reviewed curriculum library, deeper diagnosis by indicator, a full cohort/programme-aware publication model, and staging verification of PostgreSQL and school policies before institutional use. Live production AI and child AI remain disabled.

## Baseline catalogue coverage

All figures describe authored content. At baseline zero lesson mappings are published and national coverage percentages are unknown. The running coverage API reflects authorised review decisions.

- Basic 1 ? English Language 2, Mathematics 2, Science 1.
- Basic 2 ? English Language 2, Mathematics 2, Science 1.
- Basic 3 ? English Language 2, Mathematics 2, Science 1.
- Basic 4 ? English Language 2, Mathematics 2, Science 1.
- Basic 5 ? English Language 2, Mathematics 2, Science 1.
- Basic 6 ? English Language 2, Mathematics 2, Science 1.
- JHS 1 ? Computing 1, English Language 1, Mathematics 2, Science 1.
- JHS 2 ? Computing 1, English Language 1, Mathematics 1, Science 2.
- JHS 3 ? Computing 1, English Language 1, Mathematics 1, Science 1.
- SHS 1 ? Biology 1, Chemistry 1, English Language 1, Mathematics 1, Physics 1.
- SHS 2 ? Biology 1, Chemistry 1, English Language 1, Mathematics 1, Physics 1.
- SHS 3 ? Biology 1, Chemistry 1, English Language 1, Mathematics 1, Physics 1.
