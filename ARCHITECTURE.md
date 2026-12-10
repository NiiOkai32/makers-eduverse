# Makers EduVerse architecture

React + TypeScript + Vite serve the responsive learning client. Express 5 owns authentication, authorization, grading and storage. Learning content and pure grading/simulation functions live in packages/learning. A separate worker ingests official source documents. No arbitrary student code is executed.

```mermaid
flowchart LR
  Browser[React learning client] --> API[Express API]
  API --> Auth[Scrypt and hashed cookie sessions]
  API --> Learning[Assessment and recommendation engines]
  API --> DB[(SQLite development / PostgreSQL deployment)]
  Worker[Curriculum research worker] --> Official[Allowlisted official HTTPS sources]
  Worker --> Queue[Hashed documents and review candidates]
  Queue -. Educator approval required .-> Curriculum[Versioned PostgreSQL curriculum]
```

Personal records are filtered by authenticated user IDs. PostgreSQL adds forced owner policies and per-query transaction-local identity via AsyncLocalStorage. School entities have deny-by-default RLS; their business workflows are not implemented. Authentication tables remain server-private and are never exposed through a database REST service.

Frontend lesson components use SVG/HTML and semantic controls. Published coverage remains separate from software capability. All current lessons are original development content, with no invented indicator code. AI and payment provider integration is intentionally unavailable pending verified content, provider configuration and safeguards.

Future boundaries: split learning components into a dedicated lesson engine; add background job queues, object storage, provider adapters, school-scoped APIs and verified curriculum publishing. Current static lesson definitions must be replaced by approved, versioned database content before nationwide deployment.

## Science laboratory components
Labs.tsx owns subject/experiment navigation and renders lightweight SVG/HTML activities. packages/learning/labs.mjs supplies shared deterministic projectile, genetics, atom and pH models used by the client and model tests. Simulation.tsx supplies the existing fraction/circuit/quadratic explorer and is reused by lessons and the Physics lab. Lab notebook APIs use the existing authentication, transaction and owner-scoping layers. No external simulation iframe, untrusted student code or 3D dependency is required.

## Primary school integration
The shared levels module defines all 12 supported year labels and their Primary/JHS/SHS stages. Original primary starter content lives in primary.mjs; PrimaryActivity.tsx renders reusable count, place-value, array, fraction, money, percent, matching, ordering and reading activities. Server-side lesson scoring/progress remains shared across years. No database rewrite or account migration was needed: existing level fields are text, and the API validates against the canonical year list.

## Expanded resource reader
Original lesson content is composed from foundation, primary expansion, JHS expansion and SHS expansion modules in packages/learning. Stable original lesson/question IDs preserve stored attempts. Notes/worked samples and independent tasks are instructional content, separate from private scored-question keys. The browser loads lightweight catalogue summaries, fetches a full lesson on opening it, and ignores stale open requests after navigation. Public summaries and full visited lessons are cacheable by the service worker; build precaching includes the summary and first fraction lesson. Curriculum source references are selected from the metadata manifest by stage/subject/primary band, with exact mapping explicitly pending. Paper drafts are temporary UI state with a local download, not persisted assessment data.

## Virtual lab expansion (0.5.0)
Labs is a lazy React chunk, with all built chunks included in the offline asset manifest. packages/learning/lab-models.mjs and lab-stations.mjs hold pure, bounded-input calculation/observation models. lab-catalogue.mjs binds model presets, fixed controls, stage applicability and original investigation prompts. Six original lab identifiers/components are retained. Shared TypeScript declarations define experiment, input, setting and reading contracts.

ExperimentBench implements parameter control, sweep playback, accessible apparatus matching, temporary predictions/trials, quantitative curve/scatter views, baseline comparisons and escaped CSV export. ExperimentScene renders original schematic apparatus, microscope fields, optics, biological structures and other model diagrams. Biological response curves and several qualitative physics curves are explicitly synthetic and cannot be interpreted as measured experimental datasets. Workbench snapshots use the existing private observation API; full trial tables are temporary and locally exportable.

The separate curriculum audit CLI scans private acquired page text, matches practical-instruction patterns and authored topic keywords, and emits only source metadata/page links. The public coverage endpoint exposes this generated report without source excerpts. Search matches are never promoted into educator approval or a verified coverage percentage. No student code, arbitrary formulas or uploaded reagent recipes are evaluated.

Version 0.6.0 adds a custom reproduction module contract alongside numerical experiments. Reproduction data/functions live in packages/learning/reproduction.mjs; ReproductionLab renders both level-specific experiences and emits bounded educational snapshots to the existing notebook API. The catalogue selects custom modules before numerical or legacy renderers. Featured Biology/SHS Chemistry entry points set the appropriate browse stage. The independent analyseTitres helper supports the SHS practical guide without changing existing titration physics or assessment marking. No schema migration is required.


## Study chat (0.7.0)
StudentChat.tsx is mounted once per account and owns temporary text history, cancellation, context toggle, connection/error status and downloads. App navigation supplies lesson context; the lazy lab module publishes only its selected catalogue ID/title. API requests remain outside service-worker caching.

API tutor.mjs implements an injectable native-fetch adapter: input moderation -> Responses generation -> output moderation. tutor-context.mjs selects only public original notes, samples and lab explanation data; scored quiz keys and private curricula/notebooks are excluded. createApp accepts an injected tutor transport for isolated tests; there is no runtime fake-answer mode. The real service uses server environment credentials, SHA-256 account pseudonyms, store:false, bounded output/deadline and fail-closed errors. No database change is required. Public student rollout and Basic-year calls are blocked pending age, guardian and operational safeguards. API activation is separate from implementing the chatbox.
