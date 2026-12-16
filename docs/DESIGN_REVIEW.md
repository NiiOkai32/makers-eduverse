# Makers EduVerse interface redesign

## Design audit

| Area | Findings | First rollout |
| --- | --- | --- |
| Shell, navigation and search | The desktop rail took a fixed amount of screen space. Mobile navigation required opening the full menu for common routes. The search entry was inside that menu. | Collapsible desktop rail, mobile destination bar and a global search control. Existing role destinations and routes share the shell. |
| Learner dashboard and public landing | The same dashboard voice served guests and signed-in learners. Four statistics competed with the start button, and the main action sat below the stage picker. | A different opening section for guests and learners. The learner action uses available learning records and sits above the toolkit, schedule and mastery. The landing includes curriculum, laboratory, demonstration and family information. |
| Subjects, lessons and exam practice | Catalogue text was particularly small on narrow screens. Long lesson reading, example panels and practice used several spacing and heading scales. | Shared typography, field and card treatments. Lesson reading keeps a comfortable measure and provides previous and next controls within the same subject and year. Existing topic filters, learning roadmap and exam marking remain available. |
| Laboratories | The workspace sits below several layers of navigation. Connected simulations use their own semantic colours and label scales. | Shared workspace treatment, visible reset and a browser full-screen control for the active investigation. Scientific diagrams, graphs, variables, instruments and teacher presentation use the existing engine. |
| Educator and family workspaces | The educator welcome had no direct planning action. A verified guardian with several linked children had to scan a single long page. | Lesson planner action from educator home and an independently verified learner selector for families with multiple linked learners. |
| Forms, dialogs, accessibility and system states | Password visibility was missing. Several controls inherited low-contrast muted styles and focus rings varied. The old palette’s dark tokens did not cover every surface. | Password reveal, higher-contrast core colours, visible focus, system-aware theme, and reduced-motion support. Dashboard, navigation and auth use one type and spacing system. |
| Other private workspaces | Student studio, academic history, revision notebook, planner, chat, safety, content and staff pages share the app shell. Several retain older component-level CSS. | Shared tokens and navigation apply where those screens use common components. Screen-by-screen table, chart, tooltip, pagination and state review remains open. |

## Design system

| Token | Light | Dark |
| --- | --- | --- |
| Canvas | `#F5F7FB` | `#0C1829` |
| Surface | `#FFFFFF` | `#13243A` |
| Main text | `#172B43` | `#E9F1FC` |
| Muted text | `#516478` | `#B1C2D8` |
| Primary fill | `#1F56D2` | `#2A65E5` |
| Links | `#184DB9` | `#A6C5FF` |
| Success text | `#087252` | `#8CE0BD` |

Deep navy `#102B46` anchors the identity. Royal blue `#2563EB` is the light focus colour, emerald `#10B981` marks progress, and warm gold `#F4B740` adds a small accent. Typography uses the installed Inter, Segoe UI and system font stack. Titles scale with the viewport, learning text has a constrained reading measure and the shell uses 8, 16, 24 and 32 px spacing. Controls use a 9 px radius, panels a 16 px radius and navigation uses a 150 ms transition where the user permits motion.

The design system styles the existing button, form, card, dialog, error, loading and notification primitives. The dashboard composes shared shortcut cards, a native progress indicator, an account-backed study schedule and mobile navigation. The existing authorization gates, server-backed learning evidence and offline public content support these interfaces.

## Browser previews

The local review script captures the existing build and the updated build with identical synthetic accounts at 1440 px and 390 px, plus updated dark mode and mobile registration. Local screenshots are stored in `test-results/design-review/before` and `test-results/design-review/after`. The groups are student, educator and parent dashboards, subjects, lesson, laboratory, examination centre, mobile student dashboard, sign-in and registration, and public landing.

Open the [local before-and-after gallery](../test-results/design-review/index.html) to compare captures side by side.

Run `node tests/design-review.browser.mjs` after building. Use `--before` with a copy of the original build at `test-results/design-review/baseline-build`. Install Playwright Chromium or provide an installed binary with `CHROME_PATH`.

## Contrast and build weight

The browser measured 5.32:1 or better for the five core light-mode text and control pairings and 5.13:1 or better in dark mode. These checks cover body text, muted text, links, primary buttons and success text. They measure selected design tokens against the normal-text minimum. [WCAG 2.2 contrast criterion](https://www.w3.org/TR/WCAG22/#contrast-minimum)

The dashboard artwork is an 87,694-byte JPEG served from the application. The design adds no frontend packages or hosted font requests. Vite’s main compressed JavaScript and CSS together grew by about 4 kB compared with the baseline build. This compares build sizes. Device load times and Core Web Vitals still need field measurement.

## Verification

- TypeScript, the full application build and the public demo build passed. The 117 automated API and domain tests passed.
- Chromium checked reflow at 360, 390, 430, 768, 1024 and 1440 CSS pixels on the learner dashboard, plus educator and family reflow at 360 pixels.
- The browser exercised sidebar collapse, keyboard menu focus, global search focus, password reveal and masking, Escape dismissal, dark mode, reduced motion, the mobile navigation targets, the verified family selector, and entry to and exit from the full-screen lab.
- Existing Chromium checks passed for academic confirmation, private search, cross-device preferences, the walkthrough, tutorials, timed exam practice, classroom tools and the offline public demo.

## File inventory

- **Shared design and layout**. `apps/web/src/design-system.css`, `apps/web/src/main.tsx`, `apps/web/src/AppNavigation.tsx`, `apps/web/src/StudyDashboard.tsx` and `apps/web/index.html`.
- **Existing workspaces**. `apps/web/src/EducationalSearch.tsx`, `apps/web/src/EducatorPortal.tsx`, `apps/web/src/SafetyHub.tsx`, `apps/web/src/Labs.tsx` and `apps/web/src/FullscreenButton.tsx`.
- **Artwork, offline and verification**. `apps/web/public/learning-lab.jpg`, `scripts/offline.mjs`, `tests/design-review.browser.mjs` and this report.

## Remaining work

The first rollout is ready for visual review. Full WCAG 2.2 AA conformance requires a wider audit that includes assistive technology, text zoom, every experiment control and long-form legacy pages. Equivalent offline media and interaction testing on an affordable physical Android handset also remains pending. Account recovery, further educator tooling and calendar-aware subject planning remain product work.
