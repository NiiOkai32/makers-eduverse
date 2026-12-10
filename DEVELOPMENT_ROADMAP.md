# Makers EduVerse individual and family development roadmap

The scope is individual learners and verified families. Release gates apply to the user-facing experience and its APIs. School records and prior implementation are retained, with school management routes disabled in the standard app. Test-only institution fixtures run only against in-memory stores. This project remains in local development.

Priority **P0** blocks a real-student rollout. **P1** is the next independently verifiable learner improvement. **P2** follows after the earlier gates. Each phase updates [the readiness audit](docs/READINESS_AUDIT.md) and records evidence in [TESTING.md](TESTING.md).

## Phase 1 · Educational foundation

- **P0 · Verify curriculum coverage.** Adopt approved editions by cohort and subject. Use the existing source registry, reviewer role and versioned mappings. Define the complete required indicator set and first review the material with year-placement differences. Acceptance requires traceable indicator, standard, page, cohort and two independent review roles. Report missing and stale rows with the actual denominator. Preserve all existing lesson and learner identifiers.
- **P0 · Stage authentication, authorization and safeguarding.** Run PostgreSQL migrations and role tests in staging, exercise safe guardian verification and withdrawal, incident review and data access/deletion. Assign trained reviewers and verify the Ghana help directory. Acceptance requires cross-account isolation, reliable suspension, controlled MFA recovery and an operational escalation drill. AI stays within its existing release gates.
- **P0 · Restore and rollback.** Set up encrypted backups, recover into an isolated database and validate lesson attempts, consent, review schedules and audit logs. Verify application error alerts with synthetic traffic, without capturing questions or reports. Acceptance requires a documented restore time and a tested rollback with the previous app version.
- **P1 · Improve assessment evidence.** Current sequencing and 12 original starting checks provide a base. Expand reviewed question variants, rationale-first scoring and independent practical evidence. Acceptance requires graders to agree on expected answers, test items to have clear objectives, and one quiz attempt never to stand in for practical mastery.

Exit gate: independently approved curriculum tranche, verified authorization on the production database engine, documented incident staffing, and a successful backup restore. These gates are open.

## Phase 2 · Learning experience

- **P1 · Private revision notebook delivered in 0.10.0.** Reuses scored lesson quizzes, retains historic misses from a bounded history, spaces recall across 1, 3, 7, 14 and 30 days, and keeps practice evidence separate from coursework. Acceptance covers duplicate submissions, learner isolation, feedback, scheduling, export, deletion and offline notices.
- **P1 · Accessible learning materials.** Larger learning text and device-specific high contrast are delivered. Audit lab graphs and canvas-based simulations with keyboard and screen readers, test affordable devices and constrained connections, and establish a reviewed transcript workflow. Acceptance includes keyboard operation without traps, readable measurements and focus indicators, no horizontal overflow at narrow widths, and transcript access for new narrated material.
- **P1 · Digital library and offline practice.** Extend public lesson downloads into curated subject packs with rights metadata. Design authenticated offline quiz reconciliation around stable local submission IDs and user-confirmed sync. Acceptance covers restart, account switch, expiry and duplicate upload. Public practice can be offline only if its assessment stakes and answer handling are explicit.
- **P2 · Adaptive review and simulation reuse.** Add reviewed variants for recorded misconceptions and reuse deterministic simulation controls across mathematics, mapping and computational thinking. Validate models against reference cases before adding to curriculum tracks.

## Phase 3 · Student and parent experience

- **P1 · Personal week and performance summaries.** Extend existing study goals and linked guardian summaries to a learner-owned calendar and downloadable subject reports. Use only relevant academic results, with guardian access rechecked on every read. Acceptance requires multiple-child separation, export accuracy and understandable coverage caveats.
- **P1 · BECE and WASSCE preparation.** Start with clearly labelled original mock sets, trusted timers, scoring rubrics and revision by weak topic. Add official material only after written rights clearance. Acceptance requires verifiable provenance, legal terms for publication, item-level mapping review, timer-resume tests and printable versions. Readiness estimates need validation before display.
- **P2 · Projects and portfolios.** Start with curated project prompts and private evidence records. Add moderation and file risk controls before uploads, and keep student work private by default. Acceptance requires reviewer rubrics and export/delete controls.

## Phase 4 · Commercialization

- **P2 · Individual and family access.** Model adult-owned subscriptions, scholarships, sponsored access and promotion rules behind server entitlements. Agree affordability and free-access policy before coding price points. Acceptance includes benefit segregation, cancellation, reconciliation and entitlement expiry tests.
- **P2 · Mobile Money and AI cost controls.** Obtain provider approval and use authorized sandbox transactions first. Verify signatures, idempotency, refunds, renewal consent and reconciliation. Define per-plan spend and provider access controls. Acceptance requires adult checkout, zero billable operations during fixture tests and confirmed account-level budgets. Keep production payments off pending explicit authorization.

## Phase 5 · Expansion

- **P2 · Reviewed Ghanaian language support, careers, social studies, creative learning and coding.** Partner with qualified local educators for terminology, measurable objectives, licensing and age suitability. Use safe bounded coding exercises with no arbitrary server code execution. Pilot with local readers and accessibility reviewers before publishing.
- **P2 · International expansion.** Introduce country, language and framework metadata when a second verified curriculum is selected. Test cohort switches, civil-time schedules, applicable safeguards and preservation of prior academic records. Institutional product scope remains separate.

## Working links

- [Readiness audit and capability register](docs/READINESS_AUDIT.md)
- [Curriculum operations and class-by-subject coverage](docs/CURRICULUM_PATHWAYS.md)
- [Safeguarding operations and notices](docs/SAFEGUARDING.md)
- [Deployment and production gates](DEPLOYMENT.md)
