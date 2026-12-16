# Approved Makers EduVerse prototype review

The visual reference is [eduverse-reference/prototype.html](../eduverse-reference/prototype.html). Its README describes the source and the role and theme controls. The application adopts the reference’s full-width header, wordmark, navy workspace sidebar, blue active links, gradient hero, SVG illustration, statistics, subject tiles, and activities and chart grid. The 650 px breakpoint changes the 174 px sidebar to a 48 px icon rail, hides the header search, and stacks the activity panels.

## Integration

| Reference surface | Application source |
| --- | --- |
| Global search and role selection | The existing educational search catalogue, owner-only search, registration eligibility and authenticated account role |
| Student subjects and activity | The existing curriculum registry, lesson year, subject preferences, verified lesson mastery, practice attempts, planner and classroom deadlines |
| Teacher workspaces | Existing educator documents, planner, scheme editor, classroom tools, presentation controls and classroom assignments |
| Teacher overview counts | The existing teaching API’s authenticated classroom gate and a scoped overview endpoint returning classroom counts, assignment counts and upcoming assignment titles |
| Family progress | The existing verified guardian summary and authenticator requirements. The overview clears restricted data when verification expires |
| Lessons, experiments and assessment | Existing practice, scoring, readings, lab controls, educational content and versioned records |

The supplied illustration and icons are React SVG components. The reference’s visual tokens and dimensions are in `apps/web/src/prototype.css`. Common controls, focus behaviour and reading preferences continue to use the shared styles. Student, teacher and parent views share the same header, navigation and dashboard components.

The reference’s sample names, percentages and activity bars are replaced with account data. The student third statistic counts submitted practices because the application records submissions. Teacher classroom counts show an em dash where the existing authorization or environment gate makes them unavailable. Family figures come from a verified, linked learner’s recent practice. The additional learning view picker and navigation actions provide access to existing tools beyond the prototype.

## Visual comparison

See the [before-and-after gallery](../test-results/approved-prototype/index.html). The gallery links the earlier learner baseline at 1440, 768 and 390 px. It also contains the approved reference and actual browser render for all three roles at each width in both themes. The image pairs share viewport dimensions, and the application captures use synthetic records.

`tests/approved-design.browser.mjs` opens the reference directly from disk, renders the production build against an isolated database, and measures shared geometry, colours, radii and type sizes. It also exercises real routes through the redesigned interface. The harness writes detailed measurements to `test-results/approved-prototype/layout-comparison.json`.

All 18 reference comparisons passed across the three roles, three viewport widths and two themes. The 117 automated tests, TypeScript check and both production builds passed. Additional browser checks passed for academic history, account-scoped search and preferences, timed practice, classroom tools, virtual instruments and the offline public demo.

The local review server runs at `http://127.0.0.1:4015` with the existing synthetic teaching demo accounts. Hosted Supabase and GitHub remain outside this verification run.

## Main files

- Shell, data and components. `apps/web/src/ReferenceShell.tsx`, `ReferenceArtwork.tsx`, `StudyDashboard.tsx`, `prototype.css` and `main.tsx`.
- Existing destinations. `apps/web/src/EducationalSearch.tsx` and `EducatorPortal.tsx`.
- Scoped classroom overview. `apps/api/teaching-workspace.mjs`.
- Browser and authorization checks. `tests/approved-design.browser.mjs`, `tests/teaching-workspace.test.mjs` and `tests/learning-enhancements.browser.mjs`.
