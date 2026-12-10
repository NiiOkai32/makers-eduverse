# Makers EduVerse curriculum acquisition and coverage

The current subject audit and authoring work are documented in the [subject coverage report](docs/SUBJECT_COVERAGE_REPORT.md) and [coverage matrix](docs/SUBJECT_COVERAGE_MATRIX.csv). The historical inventory snapshots below record earlier releases.

Acquired and staged: **71 unique official-source PDFs**, **10,251 pages**, **12,278 machine-extracted reference candidates**. The acquisition set includes **17 primary documents**, **12 JHS subject documents** and **42 secondary documents**. Some primary files are historical and are marked accordingly. All extractions remain pending educational review. Candidates include standards and assessment references as well as learning indicators.

Educator-accepted extractions: **0**. Verified published lesson indicators: **0**. The complete verified official indicator denominator is unknown; no coverage percentage is claimed. The 59 original development lessons, including 30 primary lessons, are not counted as verified curriculum coverage.

Sources: [Ministry of Education resource microsite](https://curriculumresources.edu.gh/), [JHS teacher subject listing](https://curriculumresources.edu.gh/jhs/trs_jhs2/), [secondary source index](https://curriculumresources.edu.gh/wp-content/uploads/2024/11/), [later secondary source index](https://curriculumresources.edu.gh/wp-content/uploads/2025/07/). NaCCA direct-host downloads still fail from this network; ministry-hosted official PDFs supplied the acquired collection.

## Local evidence

- curriculum/sources/: private downloaded PDFs, original filenames/source IDs and immutable SHA-256-named copies.
- curriculum/extracted/: private page text, source codes, all source-page occurrences and review flags.
- curriculum/manifests/discovered.json: official URLs discovered from downloaded indexes, including duplicate-upload variants.
- curriculum/manifests/ingestion-report.json: per-source success/failure results.
- curriculum/manifests/acquisition-summary.json: metadata-only database snapshot, refreshed with npm run curriculum:report.

The database deduplicates identical document hashes and stages references by document hash plus source code. Imported records never grant educator approval. Parser updates append missing candidates, preserve prior decisions and invalidate stale pending evidence revisions. Review history retains reviewer identity, notes and revision. Source-page snippets are restricted to curriculum specialists and platform administrators; public APIs expose metadata only.

## Reproducible workflow

```powershell
npm run ingest -- --only-discovered --preferred
npm run curriculum:reparse
npm run curriculum:import
npm run curriculum:report
```

Windows defaults to system curl with verified HTTPS, retry-safe files, size/time limits and no automatic redirects. --transport=native selects Node fetch. --retry-failed resumes failed IDs; --collection=moe-shs-supplement-index selects a specific collection. Run CLI ingestion jobs sequentially.

--preferred chooses one representative per repeated upload filename family. It does not infer publication date, current edition or cohort applicability. Remaining failed URLs include legacy NaCCA endpoints and an alternate Science upload; JHS Science was acquired from its official ministry subject-page link. The catalogue is a documented acquisition set, not a declaration that every national subject/edition has been verified.

## Human review and publication

The Curriculum screen offers subject search, stage filtering, direct official PDF links and provenance. Authorized specialists can review extracted references with definitions, strands, sub-strands and notes. Accepting an extraction does not publish a lesson. Approved programme combinations, legacy/new-cohort transitions, full hierarchy validation and lesson mapping remain outstanding.

[WAEC private-candidate guidance](https://waecgh.org/wp-content/uploads/2026/08/UPDATED-2026-PC-2-REG.-MANUAL.pdf) distinguishes old and new curricula; it is not treated as a blanket school-cohort rule. Redistribution rights require review; official PDFs and extracted text are excluded from the distributable source archive.

## Primary school acquisition
The [Ministry primary teacher resource index](https://curriculumresources.edu.gh/basic/trs_basic1/) and its [primary PDF directory](https://curriculumresources.edu.gh/basic/wp-content/uploads/2026/05/) supplied 17 unique primary PDFs. The displayed upload date does not establish an edition or effective date; inspected subject documents identify the 2019 curriculum. Basic 1-3 and Basic 4-6 sources are retained with immutable hashes and source-page evidence.

[NaCCA curriculum guidance](https://nacca.gov.gh/curriculum/) states that the standalone primary Our World Our People module ceased from 2024/2025, with content integrated into related subjects. OWOP PDFs are retained for historical research, flagged in the catalogue and are not used as a claim of a currently applicable standalone subject. No primary lesson has a fabricated official indicator code.

## Original learning resources
The development library now has 59 lessons (30 primary, 14 JHS, 15 SHS), 118 learning notes, 118 multi-step worked samples, 59 independent paper tasks with suggested responses and 177 original automatically scored questions. Every year group has material. Topics remain selective and do not exhaust the official subject programmes. Each full lesson links to the acquired subject document for the appropriate stage/primary band, without assigning an official indicator or implying review approval. No private PDF excerpts are included in the original lesson downloads.

## Laboratory investigation inventory - 0.5.0
The application now offers 148 original virtual investigations: 44 Biology, 60 Physics and 44 Chemistry. Counts include quantitative simulations, illustrative biological/physical models and qualitative identification/planning stations; several activities share a model with different fixed presets. They are not 148 individually approved official practicals.

Nine acquired documents are scanned: Primary Science B1-B3 and B4-B6, JHS Science, and SHS Biology, Chemistry, Physics, General Science, Agricultural Science and Biomedical Science. Original task configuration is in packages/learning/lab-catalogue.mjs. Metadata-only topic references are generated in packages/learning/lab-references.mjs; curriculum/manifests/lab-coverage.json records scope, source hashes/URLs, detected practical pages, related activity IDs and limitations. The current detector identifies 67 practical-instruction candidate pages, all with at least one related activity. Broader topic links can also refer to conceptual or resource pages.

This detector is not an exhaustive official practical parser. It may miss implicit investigations or overinclude instructions. Keyword/page matches do not demonstrate that an activity implements every step of a particular practical or that the curriculum edition is applicable to a learner. The verified official experiment denominator and verified experiment coverage remain unknown; educator-approved mappings remain zero. Qualified specialist review of each activity against each source practical is still required before completeness or publication approval can be claimed. No private curriculum text or raw excerpt is published in the coverage API.

## Reproduction learning extensions - 0.6.0
Two dedicated human reproduction modules are registered for JHS and SHS, bringing the activity count to 150. Both include male/female systems; SHS includes additional gametogenesis/hormonal-control detail. The acquired SHS Biology source contains relevant human reproduction discussion around PDF pages 115-116. Other source links remain machine-found topic matches awaiting checking.

A direct human-reproduction topic match was not found in the acquired JHS Science document. The JHS module is therefore explicitly labelled a requested foundation extension awaiting official mapping; no unrelated page or fabricated indicator is assigned. The generated audit exposes this in requestedExtensions and customActivityCount. Scientific concept references are provided separately from official curriculum references. The unchanged 67 detected practical pages do not measure coverage of these custom teaching modules.

Titration already had SHS acid-base, weak-acid and redox activities. New navigation makes them visible under SHS Chemistry, with a practical workflow and a selectable-tolerance titre comparison. This adds instructional access and calculation support rather than inflating the experiment count with duplicate titration entries.
