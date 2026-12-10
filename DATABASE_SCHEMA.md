# Makers EduVerse database schema

Runtime storage: users, sessions, attempts, bookmarks, plans, audit_logs, lesson_drafts. Parameterized queries are shared between SQLite and PostgreSQL. SQLite enables foreign keys and WAL. Session values are SHA-256 hashes; passwords use salted scrypt. Attempts preserve answers and time; XP derives from unique mastered lessons.

PostgreSQL migration 001 adds schools, memberships, academic years, classrooms, enrolments, guardian links, curriculum sources/versions, subjects, strands, sub-strands, standards, learning indicators, lessons/versions/mappings, content reviews, prerequisites, question banks/questions, assessments/questions, assignments, media assets and AI usage. These foundations do not imply functioning institutional modules. Lesson/indicator mappings and versions preserve history.

Migration 002 forces owner isolation for attempts/bookmarks/plans/drafts and denies institutional access until scoped workflows exist. Production must use a non-superuser role without BYPASSRLS. Run migrations with a controlled owner connection; separate runtime/migration credentials before release. Current setup runs idempotent DDL at startup and needs production migration locking/version tracking.

```mermaid
erDiagram
  users ||--o{ sessions : owns
  users ||--o{ attempts : submits
  users ||--o{ plans : schedules
  users ||--o{ bookmarks : saves
  schools ||--o{ school_memberships : contains
  schools ||--o{ classrooms : organizes
  curriculum_sources ||--o{ curriculum_versions : versions
  curriculum_versions ||--o{ learning_indicators : defines
  subjects ||--o{ strands : contains
  strands ||--o{ sub_strands : contains
  sub_strands ||--o{ content_standards : contains
  content_standards ||--o{ learning_indicators : specifies
  lessons ||--o{ lesson_versions : versions
  lesson_versions ||--o{ lesson_indicator_mappings : maps
  learning_indicators ||--o{ lesson_indicator_mappings : aligns
```

## Curriculum staging and review increment
Migration 003 adds curriculum_documents (immutable SHA-256 identity, official URL, stage, pages, source metadata), curriculum_candidates (document/code unique key, page evidence, review state and revision), and curriculum_review_events (append-only decision history). SQLite and PostgreSQL adapters now support atomic transactions. SQLite operations are serialized to avoid unrelated requests entering another transaction. Only specialist/admin APIs expose evidence and permit review. Public catalogue endpoints expose provenance/counts without copied source text. PostgreSQL execution remains unverified.

## Lab notebook storage
Migration 004 adds lab_observations (UUID text ID, user FK with cascade deletion, experiment identifier, JSON control snapshot, observation and server creation time), indexed by user/experiment/time. Migration 005 forces owner-only PostgreSQL RLS using the same transaction-local identity as student progress. SQLite API isolation, notebook deletion/export and cascade deletion are tested; PostgreSQL policy execution remains unverified.

## Primary year support
Users.level now accepts the canonical Basic 1-6, JHS 1-3 and SHS 1-3 values through validated APIs. Profile updates change only the authenticated row and audit the change; attempts keep their existing lesson IDs and are not reset. Primary source documents use stage Primary in curriculum staging. Existing curricula and user data were preserved.

Virtual investigations 0.5.0 retain the existing lab_observations schema. The application experiment registry now validates 148 identifiers. New model snapshots include the model ID, bounded current settings, captured-trial count and short formatted readings. Full trial arrays are not persisted by the workbench; local CSV export retains them. No schema migration is required for the new catalogue. Existing owner policies and account-deletion cascades still apply.

## Safeguarding schema (0.8.0)

Migration 006 adds separate profile, verification, hashed link invitation, consent, guardian control, daily usage, incident, review event, notification, privacy request, directory, MFA, classroom and account-access records. Migration 007 adds PostgreSQL row-level policies. Tests use SQLite. The production PostgreSQL permission and retention workflows require staged verification.

Sensitive case excerpts, review notes, privacy responses and authenticator secrets use authenticated encryption. Removing an account cascades dependent learning-access records. Case records have a nullable learner reference and may remain under the approved retention or preservation process.

## Private revision schedules (0.10.0)

Migration 010 adds personal_review with a composite owner, lesson and question key, due timestamp, spacing state, miss/review counters and optimistic revision. Migration 011 enables PostgreSQL row-level isolation by authenticated owner. New schedule writes are atomic with attempts. Earlier misses can appear from a bounded history until the learner reviews them. Account export includes persisted schedule metadata, and account deletion cascades. SQLite is exercised locally. Validate the new policy against the real PostgreSQL runtime role before rollout.
