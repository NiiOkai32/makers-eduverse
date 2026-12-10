# Makers EduVerse decisions

- Use makers-eduverse as root directory and package name; Makers EduVerse is the product name everywhere. Retain the full rebranded specification in docs/MASTER_SPECIFICATION.md.
- Use React/TypeScript/Vite and Node/Express. Share deterministic learning functions across modules. Avoid heavy 3D dependencies until their learning benefit is demonstrated.
- Use real SQLite for zero-credential Windows development, PostgreSQL for production. Never pretend browser storage is a server database. Production startup refuses SQLite.
- Use provider-independent server sessions instead of coupling the first increment to an unavailable hosted identity service. Email/recovery/MFA remain explicit production blockers.
- Do not fabricate NaCCA codes. All lessons remain development content pending source acquisition and educator review; coverage denominator stays unknown.
- Use first-party SVG and system fonts to minimize bandwidth, third-party requests and license ambiguity.
- Close production registration by default. Development consent is not verified guardian identity.
- Do not create a static-only hosted copy that would lose real authentication and database behavior. Full deployment needs PostgreSQL and a Node container host; none was provisioned or charged.

- Extend the application to Basic 1-6 as explicitly requested, retaining all JHS/SHS features. Share a canonical year list across client/server and default primary recommendations to the exact selected year.
- Add original starters across three subjects for every Basic year, rather than presenting a grade selector as completed primary coverage. All remain unreviewed development content.
- Preserve historical progress on a year change and require authenticated, audited profile updates. Do not infer school enrolment or examination cohort from a chosen learning year.
- Retain historical primary sources with explicit applicability notices, especially OWOP, rather than treating every publicly hosted PDF as currently applicable.
