# MASTER DEVELOPMENT PROMPT — MAKERS EDUVERSE

## 1. Project Overview

Act as a senior software architect, full-stack developer, UI/UX designer, educational technology specialist, curriculum researcher, instructional designer, AI engineer, database administrator, cybersecurity specialist and quality assurance engineer.

Your assignment is to design, develop, test and prepare for deployment a comprehensive, production-ready, web-based educational technology platform called **Makers EduVerse**, designed specifically for Ghanaian Junior High School (JHS) and Senior High School (SHS) students.

The platform must transform the official Ghanaian educational curriculum into an engaging, interactive, visually rich and personalised digital learning experience.

The platform should combine the educational capabilities of Khan Academy, Duolingo, PhET Interactive Simulations, Brilliant, Quizlet and AI-powered personal tutoring into a single platform tailored to Ghana's educational system.

This is a full-scale software development project, not a simple website, landing page, proof of concept or limited MVP.

**Begin actual development immediately. Do not merely describe how the system could be built. Create the project files, implement the functionality, execute available tests and progressively build the complete system.**

---

## 2. Core Project Objectives

The platform must:

- Cover the entire Ghanaian JHS and SHS educational curriculum.
- Support JHS 1, JHS 2, JHS 3, SHS 1, SHS 2 and SHS 3.
- Provide curriculum-aligned educational content for every officially supported subject.
- Make learning highly visual, interactive and engaging.
- Explain difficult concepts through animations, illustrations, simulations and interactive models.
- Provide personalised learning experiences based on student performance.
- Prepare students for BECE and WASSCE examinations.
- Support students, teachers, parents, schools and administrators.
- Provide AI-powered educational assistance.
- Operate efficiently on low-end devices and slow internet connections.
- Support offline learning.
- Be scalable to nationwide adoption.
- Be extensible to primary and tertiary education in the future.

---

## 3. Official Curriculum Acquisition and Integration

Before developing substantial educational content, research and acquire the official Ghanaian educational curriculum from authoritative sources.

Primary sources:

- https://nacca.gov.gh/
- https://ges.gov.gh/
- https://moe.gov.gh/
- https://waecgh.org/

Locate the current official:

- Common Core Programme curriculum.
- Secondary Education Curriculum.
- Subject combination guidelines.
- National curriculum framework.
- Assessment frameworks.
- Teaching and learning resource guidelines.
- Approved educational resources.
- BECE and WASSCE examination guidelines.

Download publicly accessible curriculum documents where permitted.

Create an automated curriculum ingestion pipeline capable of:

1. Discovering official curriculum documents.
2. Downloading and cataloguing documents.
3. Extracting structured information from PDF files.
4. Identifying subjects, year groups, strands and sub-strands.
5. Extracting content standards and learning indicators.
6. Identifying learning outcomes and assessment requirements.
7. Preserving original curriculum reference codes.
8. Recording source URLs, publication dates and curriculum versions.
9. Detecting duplicate or outdated curriculum records.
10. Flagging uncertain extractions for manual review.
11. Importing validated curriculum records into the database.
12. Supporting future curriculum updates.

Do not fabricate official curriculum references, learning indicators, subjects or academic requirements.

Distinguish legacy curricula from currently applicable curricula, including transitional arrangements affecting examination cohorts.

Respect copyright, licensing and redistribution restrictions. Develop original instructional content where existing materials cannot legally be reproduced.

Maintain a curriculum coverage dashboard showing the percentage of official learning indicators that have verified educational content.

---

## 4. Academic Coverage

### Junior High School

Support every officially applicable JHS subject, including:

- Mathematics
- English Language
- Science
- Social Studies
- Computing
- Career Technology
- Creative Arts and Design
- Religious and Moral Education
- Ghanaian Languages
- French
- Arabic
- Physical Education and Health

### Senior High School

Support all officially recognised SHS, SHTS and STEM subjects and subject combinations.

These should include applicable subjects within:

- General Science
- General Arts
- Business
- Agricultural Science
- Visual Arts
- Home Economics
- Technical Education
- Engineering
- Computing and ICT
- STEM Education
- Languages
- Creative and Performing Arts

The official curriculum documents must determine the definitive subject catalogue rather than relying exclusively on the example subjects listed above.

Allow students to select their programme, year group and approved subject combinations during onboarding.

---

## 5. Interactive Learning Philosophy

Every educational topic must be designed to promote active learning rather than passive reading.

Where appropriate, structure each lesson around the following stages:

1. Introduction and learning objectives.
2. Prior knowledge assessment.
3. Real-world Ghanaian examples.
4. Visual explanation.
5. Interactive demonstration.
6. Guided experimentation.
7. Step-by-step worked examples.
8. Independent practice.
9. Immediate feedback.
10. Knowledge assessment.
11. Lesson summary.
12. Recommended revision activities.

Avoid creating lessons that consist exclusively of long paragraphs of text.

Use educational techniques such as:

- Active recall.
- Spaced repetition.
- Retrieval practice.
- Mastery-based learning.
- Scaffolded instruction.
- Worked examples.
- Dual coding.
- Adaptive difficulty.
- Immediate corrective feedback.

Visual elements must support measurable learning objectives rather than serve merely as decorations.

---

## 6. Universal Interactive Lesson Engine

Develop a reusable, component-based interactive lesson engine.

The engine must support:

- Interactive diagrams.
- Clickable illustrations.
- SVG animations.
- Canvas-based simulations.
- WebGL and 3D models.
- Drag-and-drop exercises.
- Interactive timelines.
- Flashcards.
- Interactive maps.
- Graph plotting.
- Mathematical equation editors.
- Fill-in-the-blank exercises.
- Matching exercises.
- Image-based identification.
- Ordering and sequencing.
- Multiple-choice questions.
- Multiple-response questions.
- True or false questions.
- Short-answer questions.
- Interactive storytelling.
- Branching scenarios.
- Audio explanations.
- Video lessons.
- Virtual experiments.
- Interactive tables.
- Code execution environments.
- Step-by-step problem-solving.
- Interactive games.
- Accessible alternatives to visual interactions.

Each component must be reusable across multiple subjects and academic levels.

Develop a visual lesson builder that allows authorised educators to assemble interactive lessons without writing programming code.

Support content versioning, previews, approval workflows and scheduled publication.

---

## 7. Mathematics Learning Environment

Build a comprehensive interactive mathematics environment.

Include:

- Fraction visualisers.
- Number lines.
- Algebra manipulators.
- Interactive equation solvers.
- Graph plotting.
- Geometry construction tools.
- Angle manipulators.
- Shape transformations.
- Coordinate geometry.
- Probability simulations.
- Statistics visualisers.
- Set theory diagrams.
- Trigonometry simulators.
- Matrix visualisers.
- Vector manipulation.
- Calculus visualisations where applicable.
- Financial mathematics calculators.
- Interactive measurement tools.
- Step-by-step solution explanations.

Students must be able to change mathematical variables and observe corresponding changes immediately.

For example, a student learning quadratic equations should be able to modify coefficients and observe changes in the graph, roots, turning point and axis of symmetry.

Use mathematically correct calculations and test them against known solutions.

---

## 8. Science and Virtual Laboratories

Create a fully interactive virtual science laboratory covering applicable JHS and SHS science subjects.

### Physics

Implement simulations for:

- Electrical circuits.
- Ohm's law.
- Series and parallel circuits.
- Magnetism.
- Electromagnetism.
- Motion.
- Forces.
- Gravity.
- Projectile motion.
- Simple machines.
- Pressure.
- Density.
- Waves.
- Sound.
- Light.
- Reflection and refraction.
- Energy transformations.
- Heat transfer.
- Newton's laws.

### Chemistry

Implement:

- Interactive periodic table.
- Atomic structure visualisation.
- Molecular structure models.
- Chemical bonding.
- Chemical equation balancing.
- Virtual chemical reactions.
- Acids, bases and indicators.
- Titration simulations.
- Electrolysis.
- Solutions and concentration.
- States of matter.
- Organic chemistry models.

### Biology

Implement:

- Interactive human anatomy.
- Three-dimensional organ models.
- Plant and animal cell exploration.
- Photosynthesis animations.
- Respiration simulations.
- Digestion animations.
- Blood circulation.
- Nervous system visualisation.
- Genetics and inheritance.
- Punnett square simulators.
- Ecosystem simulations.
- Food chains and food webs.
- Cell division animations.
- Plant growth simulations.

Virtual experiments should include:

- Experiment objectives.
- Equipment selection.
- Interactive experimental procedures.
- Adjustable variables.
- Observations.
- Data collection.
- Graphs.
- Results.
- Discussion questions.
- Conclusions.
- Automatic feedback.
- Experiment assessment.

Use scientifically accurate models and clearly communicate simplifications.

Where appropriate, integrate legally permitted PhET simulations and other openly licensed educational resources.

---

## 9. Computing and Programming Environment

Develop an interactive computing laboratory.

Features should include:

- In-browser programming editor.
- Syntax highlighting.
- Safe code execution.
- Programming challenges.
- Algorithm visualisation.
- Flowchart builder.
- Pseudocode exercises.
- Binary and decimal converters.
- Logic gate simulator.
- Boolean algebra exercises.
- Computer hardware visualisation.
- Networking simulations.
- Database exercises.
- HTML and CSS playground.
- JavaScript playground.
- Python exercises.
- Spreadsheet simulations.
- Cybersecurity awareness lessons.
- Digital literacy activities.

Programming exercises should provide automatic feedback, test cases, hints and worked solutions.

Execute untrusted code in isolated, restricted environments with resource limits. Never execute arbitrary student code directly on the production server.

---

## 10. Humanities, Business and Language Subjects

Develop subject-specific interactive learning experiences.

### Geography

- Interactive geographical maps.
- Ghanaian regional maps.
- Climate and weather simulations.
- Landform animations.
- Population distribution visualisations.
- Map reading exercises.
- GIS-style activities.

### History

- Interactive historical timelines.
- Historical maps.
- Ghanaian history learning experiences.
- Cause-and-effect exercises.
- Historical source analysis.
- Interactive storytelling.

### Government and Social Studies

- Government structure visualisations.
- Mock elections.
- Civic responsibility scenarios.
- Interactive community decision-making.
- Constitutional education.
- Public institution simulations.

### Economics

- Demand and supply simulators.
- Market equilibrium.
- Inflation visualisations.
- Economic indicators.
- Budget simulations.
- Opportunity cost exercises.
- Production possibility curves.

### Accounting and Business

- Interactive cashbooks.
- General ledgers.
- Journal entries.
- Trial balances.
- Financial statement builders.
- Business transaction simulations.
- Entrepreneurship challenges.
- Virtual business management exercises.

### Languages

- Interactive grammar exercises.
- Sentence construction.
- Vocabulary flashcards.
- Reading comprehension.
- Pronunciation audio.
- Listening exercises.
- Essay writing assistance.
- Contextual conversations.
- Speech practice where technically supported.

### Agriculture

- Virtual farming environments.
- Crop production simulations.
- Soil type identification.
- Irrigation exercises.
- Pest identification.
- Agricultural equipment visualisation.
- Farm budgeting.

All activities must be appropriate to the relevant curriculum, academic level and educational context.

---

## 11. AI-Powered Personal Tutor

Develop an integrated AI tutor using the OpenAI API or a configurable alternative AI provider.

The tutor should:

- Understand the student's academic level.
- Understand the student's selected subjects.
- Retrieve relevant verified curriculum content.
- Explain difficult concepts in simple language.
- Generate worked examples.
- Provide hints rather than immediately revealing answers.
- Explain mistakes.
- Generate practice questions.
- Recommend revision topics.
- Adapt explanations to student performance.
- Explain uploaded questions and images.
- Support educational conversations.
- Use Ghanaian examples where appropriate.
- Support multilingual explanations where reliable.
- Provide voice-based interaction where available.
- Generate personalised study plans.

Implement retrieval-augmented generation using verified curriculum content and approved instructional materials.

The AI tutor should cite relevant educational sources where applicable and communicate uncertainty when information cannot be verified.

Implement:

- AI provider abstraction.
- Token usage monitoring.
- Rate limiting.
- Cost controls.
- Prompt injection protection.
- Age-appropriate content controls.
- Privacy safeguards.
- Conversation reporting.
- Educational accuracy evaluation.
- Teacher-configurable assistance restrictions.
- Safeguards against academic cheating.

Do not expose API keys to the frontend.

Provide a functional non-AI learning experience even when no AI API key is configured.

---

## 12. Personalised and Adaptive Learning

Develop an adaptive learning engine that analyses:

- Student assessment results.
- Topic mastery.
- Incorrect answers.
- Time spent on activities.
- Frequently repeated mistakes.
- Learning consistency.
- Completed lessons.
- Revision history.
- Question difficulty.
- Curriculum prerequisites.

Use this information to:

- Identify knowledge gaps.
- Recommend appropriate lessons.
- Adjust question difficulty.
- Generate personalised revision schedules.
- Recommend prerequisite topics.
- Identify subjects requiring additional practice.
- Track progress towards academic goals.

Create a curriculum knowledge graph that connects concepts, prerequisites and related topics.

Ensure recommendations are explainable and do not permanently restrict students based on earlier performance.

---

## 13. Assessment and Examination Engine

Build a comprehensive assessment system.

Support:

- Diagnostic assessments.
- Topic quizzes.
- Class assignments.
- Homework.
- End-of-topic assessments.
- End-of-term examinations.
- Mock examinations.
- BECE preparation.
- WASSCE preparation.

Question formats:

- Multiple choice.
- Multiple response.
- True or false.
- Short answer.
- Numerical answer.
- Essay.
- Matching.
- Drag and drop.
- Diagram labelling.
- Graph interpretation.
- Mathematical expressions.
- Practical experiments.
- Programming questions.

Features:

- Automatic marking where appropriate.
- Rubric-based assessment.
- Teacher marking workflows.
- Timed examinations.
- Question randomisation.
- Question banks.
- Difficulty categorisation.
- Topic-based filtering.
- Worked solutions.
- Detailed performance reports.
- Exam history.
- Printable examination papers.
- PDF result reports.
- Assessment analytics.

Past examination questions must only be imported from authorised or appropriately licensed sources.

Otherwise, create original practice questions aligned with official examination formats.

AI-assisted essay marking must be clearly identified and allow human review.

---

## 14. User Roles and Access Control

Implement role-based access control.

### Student

- Personal dashboard.
- Subject selection.
- Interactive lessons.
- Virtual laboratories.
- AI tutoring.
- Assignments.
- Examinations.
- Progress reports.
- Achievements.
- Bookmarks.
- Personal study planner.

### Teacher

- Classroom management.
- Lesson assignment.
- Student management.
- Assessment creation.
- Assignment grading.
- Lesson authoring.
- Performance analytics.
- Curriculum tracking.
- Student intervention recommendations.
- Printable teaching materials.

### Parent or Guardian

- Linked student accounts.
- Academic performance overview.
- Learning progress.
- Assignment completion.
- Attendance and participation information where applicable.
- Progress notifications.
- Downloadable reports.

### School Administrator

- School profile.
- Teacher management.
- Student enrolment.
- Classroom management.
- Academic year configuration.
- School-wide analytics.
- Institutional subscriptions.
- Curriculum coverage monitoring.

### Curriculum Specialist

- Curriculum verification.
- Educational content review.
- Learning indicator mapping.
- Content approval.
- Assessment validation.

### Platform Administrator

- User management.
- Role and permission management.
- Curriculum management.
- Content management.
- School management.
- System analytics.
- AI usage monitoring.
- Subscription management.
- Security monitoring.
- Audit logs.
- System configuration.
- Backup management.

Enforce authorisation at both frontend and backend levels. Never rely exclusively on client-side role checks.

---

## 15. Gamification

Create an educational reward system.

Include:

- Experience points.
- Learning levels.
- Achievement badges.
- Topic mastery badges.
- Learning streaks.
- Daily learning challenges.
- Weekly goals.
- Subject milestones.
- Course completion certificates.
- Personal learning records.
- Optional classroom competitions.

Reward genuine understanding and consistent progress rather than excessive screen time.

Avoid gambling-like reward mechanisms, manipulative engagement practices and publicly humiliating students based on academic performance.

---

## 16. Student Dashboard

Create a modern student dashboard featuring:

- Personalised welcome message.
- Current academic level.
- Selected subjects.
- Continue learning section.
- Daily learning goals.
- Upcoming assignments.
- Recommended revision topics.
- Overall academic progress.
- Subject mastery levels.
- Recent assessment results.
- Learning calendar.
- Achievements.
- AI tutor shortcut.
- Virtual laboratory shortcut.
- BECE or WASSCE countdown where applicable.

Use meaningful charts, interactive progress indicators and visual summaries.

All production dashboard metrics must be derived from actual user activity rather than hardcoded statistics.

---

## 17. Teacher and School Analytics

Develop a comprehensive analytics system.

Include:

- Student performance trends.
- Subject performance.
- Topic mastery.
- Class averages.
- Assignment completion.
- Assessment results.
- Curriculum coverage.
- Frequently missed questions.
- Knowledge gap identification.
- Learning participation.
- Individual student reports.
- School-wide reports.
- Academic period comparisons.

Provide appropriate filters by:

- Academic year.
- Term or semester.
- School.
- Class.
- Subject.
- Student.
- Topic.
- Assessment type.

Support exporting authorised reports to PDF, CSV and Excel.

Protect student information and prevent unauthorised access between schools.

---

## 18. User Interface and User Experience

Build a premium, modern and visually engaging interface.

Design inspiration may be drawn from:

- Khan Academy.
- Brilliant.
- Duolingo.
- Apple Education.
- Notion.
- Coursera.
- PhET Interactive Simulations.

Do not directly copy proprietary interfaces or brand assets.

### Design Requirements

- Modern minimalist layout.
- Professional educational branding.
- Emerald green or deep forest green primary colour.
- Blue, gold and purple accent colours.
- Clean typography.
- Responsive navigation.
- Smooth transitions.
- Interactive cards.
- Modern dashboard layouts.
- Light and dark modes.
- Accessible colour contrast.
- Clear visual hierarchy.
- Touch-friendly controls.
- Loading skeletons.
- Meaningful empty states.
- Clear error messages.
- Mobile-first responsiveness.

Create a distinct visual identity for each subject while maintaining consistent platform branding.

Develop:

- Public landing page.
- Authentication pages.
- Onboarding flow.
- Subject catalogue.
- Learning dashboard.
- Lesson viewer.
- Interactive laboratory.
- Assessment interface.
- AI tutor interface.
- Teacher dashboard.
- Parent dashboard.
- School dashboard.
- Administration dashboard.
- Settings pages.
- Help centre.
- Privacy and terms pages.

The interface must work on desktop computers, laptops, tablets and smartphones.

---

## 19. Offline Learning and Low-Bandwidth Support

Ghanaian internet connectivity and device limitations must be considered throughout development.

Implement:

- Progressive Web App functionality.
- Installable web application.
- Service worker caching.
- IndexedDB local storage.
- Downloadable lesson packages.
- Offline quizzes.
- Offline progress tracking.
- Automatic synchronisation when connectivity returns.
- Low-data mode.
- Adaptive image quality.
- Compressed media.
- Lazy loading.
- Route-based code splitting.
- Lightweight alternatives to 3D simulations.
- Network failure recovery.
- Offline status indicators.

Do not make essential learning activities dependent on high-speed internet.

Heavy 3D assets and videos must load only when required.

AI tutoring and other network-dependent features must communicate their offline limitations clearly.

---

## 20. Recommended Technology Stack

### Frontend

- React.
- TypeScript.
- Vite.
- Tailwind CSS.
- shadcn/ui.
- React Router.
- TanStack Query.
- Zustand.
- React Hook Form.
- Zod.
- Recharts.
- Motion.

### Interactive Learning

- Three.js.
- React Three Fiber.
- React Three Drei.
- SVG.
- HTML5 Canvas.
- GSAP where appropriate.
- JSXGraph.
- KaTeX.
- Matter.js.
- Leaflet.
- Monaco Editor.
- Web Workers.
- Custom educational simulation engines.

### Backend

- Node.js.
- Express.js.
- TypeScript.
- RESTful APIs.
- PostgreSQL.
- Supabase Auth.
- Supabase Storage.
- Supabase database.
- PostgreSQL full-text search.
- pgvector where needed.
- Background processing for document extraction and content indexing.

### Artificial Intelligence

- OpenAI API or configurable equivalent.
- Retrieval-augmented generation.
- Embedding-based educational search.
- Structured response validation.
- AI provider abstraction.

### Testing

- Vitest.
- React Testing Library.
- Playwright.
- Supertest.
- Automated accessibility testing.
- API integration tests.
- Database permission tests.

### Deployment

- Docker.
- GitHub Actions.
- Vercel or equivalent frontend hosting.
- Render, Railway or equivalent backend hosting.
- Supabase-managed PostgreSQL.

Use compatible, supported dependency versions and verify current documentation before installation.

Keep the architecture modular so that individual providers can be replaced in the future.

---

## 21. Database Architecture

Design a properly normalised relational database with migrations, indexes, constraints and appropriate row-level security policies.

Include entities for:

- Users.
- User profiles.
- Roles.
- Permissions.
- Schools.
- Academic years.
- Academic periods.
- Classrooms.
- Enrolments.
- Parent-student relationships.
- Curriculum sources.
- Curriculum versions.
- Academic levels.
- Year groups.
- Programmes.
- Subject combinations.
- Subjects.
- Strands.
- Sub-strands.
- Content standards.
- Learning indicators.
- Topics.
- Lessons.
- Lesson versions.
- Lesson components.
- Interactive activities.
- Simulations.
- Media assets.
- Content reviews.
- Questions.
- Question banks.
- Question versions.
- Assessments.
- Assessment attempts.
- Student answers.
- Assignments.
- Student progress.
- Topic mastery.
- Learning recommendations.
- Study schedules.
- Bookmarks.
- Achievements.
- Experience points.
- AI conversations.
- AI usage records.
- Notifications.
- Subscriptions.
- Payments.
- Audit logs.
- System settings.

Create an entity-relationship diagram and document all important relationships.

Use curriculum versioning so that future curriculum updates do not destroy historical student progress or assessment records.

---

## 22. Security, Privacy and Child Protection

Implement production-level security from the beginning.

Requirements:

- Secure authentication.
- Role-based authorisation.
- Row-level security.
- Strong password policies.
- Secure session management.
- Email verification.
- Password recovery.
- Input validation.
- Output sanitisation.
- SQL injection protection.
- Cross-site scripting protection.
- CSRF protection where applicable.
- Secure file uploads.
- API rate limiting.
- Audit logging.
- Encryption in transit.
- Secure secret management.
- Database backups.
- Account recovery.
- Multi-factor authentication for privileged administrators.
- School-level data isolation.

The platform serves minors, so privacy and safeguarding are mandatory.

Research and implement applicable Ghanaian data protection requirements, including obligations under the Data Protection Act, 2012 (Act 843), and any applicable subsequent legislation or regulations.

Implement appropriate:

- Guardian consent mechanisms.
- Data minimisation.
- Account deletion.
- Data retention policies.
- Personal information access controls.
- Content reporting.
- Moderation.
- Child-appropriate AI interactions.
- Restrictions on unsolicited communication.
- Educational data protection.

Do not sell student data or use behavioural advertising targeted at children.

---

## 23. Subscription and Payment System

Design an optional, configurable subscription system.

Support:

### Free Tier

- Core educational lessons.
- Basic interactive activities.
- Practice quizzes.
- Essential progress tracking.
- Basic examination preparation.

### Premium Tier

- Expanded AI tutoring.
- Advanced simulations.
- Personalised study plans.
- Additional examination preparation.
- Extended offline learning packages.
- Advanced performance reports.

### Institutional Tier

- School management.
- Teacher accounts.
- Classroom analytics.
- Institutional assessment tools.
- Custom reports.
- Bulk student enrolment.

Support Ghanaian cedi pricing and appropriate payment methods through a provider such as Paystack.

Include:

- Mobile Money.
- Card payments.
- Payment verification.
- Secure webhook handling.
- Subscription management.
- Payment history.
- Receipts.
- Refund administration.

Keep payment features disabled until valid provider credentials are configured.

Essential educational functionality should remain accessible without payment.

---

## 24. Project Structure

Create a maintainable monorepo similar to:

    makers-eduverse/
    ├── apps/
    │   ├── web/
    │   ├── api/
    │   └── worker/
    ├── packages/
    │   ├── ui/
    │   ├── shared/
    │   ├── types/
    │   ├── curriculum-engine/
    │   ├── lesson-engine/
    │   ├── simulation-engine/
    │   ├── assessment-engine/
    │   ├── adaptive-learning/
    │   └── ai-engine/
    ├── curriculum/
    │   ├── sources/
    │   ├── extracted/
    │   ├── validated/
    │   └── manifests/
    ├── database/
    │   ├── migrations/
    │   ├── seeds/
    │   └── policies/
    ├── scripts/
    ├── tests/
    ├── docs/
    ├── infrastructure/
    ├── docker-compose.yml
    ├── .env.example
    ├── package.json
    └── README.md

Adjust the structure where justified, but maintain clear separation of concerns.

---

## 25. Development Phases

Build the complete system incrementally.

### Phase 1: Project Foundation and Curriculum Research

- Inspect the existing repository or initialise a new one.
- Configure the monorepo.
- Research official curriculum sources.
- Create the curriculum manifest.
- Develop the curriculum ingestion pipeline.
- Design the system architecture.
- Create the database schema.
- Configure development environments.

### Phase 2: Backend Development

- Implement authentication.
- Implement roles and permissions.
- Create database migrations.
- Create curriculum APIs.
- Create subject and lesson APIs.
- Implement user management.
- Implement progress tracking.
- Implement assessment APIs.
- Implement school management.
- Implement media management.
- Implement audit logging.
- Write backend integration tests.

Complete the core backend before building the complete frontend.

### Phase 3: Frontend Development

- Implement the design system.
- Create responsive layouts.
- Develop the public website.
- Develop authentication and onboarding.
- Develop student dashboards.
- Develop subject navigation.
- Develop the lesson viewer.
- Develop teacher, parent, school and administrator interfaces.

### Phase 4: Interactive Learning Engine

- Build reusable interactive lesson components.
- Build mathematical visualisation tools.
- Build science simulations.
- Build interactive diagrams.
- Build virtual laboratories.
- Build computing exercises.
- Build humanities and language activities.
- Build the visual lesson authoring interface.

### Phase 5: Curriculum Content Production

- Map all official learning indicators.
- Develop original educational content.
- Generate interactive activities.
- Develop assessment questions.
- Produce worked examples.
- Create subject-specific visual assets.
- Establish teacher review workflows.
- Populate all supported year groups.
- Track actual curriculum coverage.

Prioritise Mathematics, Science, English and Computing for the first implementation cycle, but retain full JHS and SHS coverage as the project objective.

### Phase 6: AI and Adaptive Learning

- Implement the AI tutor.
- Implement curriculum retrieval.
- Implement AI safeguards.
- Implement personalised recommendations.
- Implement mastery tracking.
- Implement adaptive assessments.
- Implement spaced repetition.

### Phase 7: Examination and Institutional Features

- Build BECE preparation.
- Build WASSCE preparation.
- Build mock examinations.
- Build teacher analytics.
- Build parent reports.
- Build school administration.
- Build institutional subscriptions.

### Phase 8: Offline Learning and Optimisation

- Implement PWA functionality.
- Implement offline content.
- Implement synchronisation.
- Optimise media.
- Improve mobile performance.
- Conduct accessibility testing.

### Phase 9: Testing and Deployment

- Conduct functional testing.
- Conduct integration testing.
- Conduct end-to-end testing.
- Conduct security testing.
- Conduct database permission testing.
- Conduct performance testing.
- Validate educational simulations.
- Review educational content.
- Prepare deployment infrastructure.
- Produce technical documentation.
- Produce user documentation.

---

## 26. Testing and Quality Assurance

Do not consider a feature complete simply because its interface has been created.

Every major feature must be functional and tested.

Test:

- Authentication and account recovery.
- Role restrictions.
- School-level data isolation.
- Curriculum import accuracy.
- Lesson rendering.
- Interactive simulations.
- Mathematical calculations.
- Scientific accuracy.
- Assessment scoring.
- Progress tracking.
- AI response safeguards.
- Payment verification.
- Offline synchronisation.
- Mobile responsiveness.
- Keyboard accessibility.
- Browser compatibility.
- Error recovery.

Use automated tests wherever possible.

Document tests that could not be executed and provide clear reproduction instructions.

Do not claim tests passed unless they were actually executed successfully.

Educational content must be reviewed by appropriately qualified educators before being represented as fully verified.

---

## 27. Documentation and Final Deliverables

Provide:

1. Complete frontend source code.
2. Complete backend source code.
3. Database schema and migrations.
4. Curriculum ingestion scripts.
5. Curriculum source manifest.
6. Interactive lesson engine.
7. Virtual laboratory components.
8. AI tutor implementation.
9. Assessment engine.
10. Adaptive learning engine.
11. Administrative dashboards.
12. Teacher and parent portals.
13. Offline learning functionality.
14. Automated tests.
15. API documentation.
16. System architecture diagrams.
17. Database ERD.
18. Installation guide.
19. Local development guide.
20. Deployment guide.
21. Administrator manual.
22. Teacher manual.
23. Student manual.
24. Security documentation.
25. Environment configuration template.
26. Curriculum coverage report.
27. Known limitations report.
28. Third-party asset and licensing register.
29. Complete downloadable project archive.

The local setup should be as straightforward as possible, ideally using documented commands such as:

    npm install
    npm run setup
    npm run dev

Provide Docker-based setup as an alternative.

Document any unavoidable external credentials, database configuration and infrastructure requirements.

Support Windows development environments.

---

## 28. Mandatory Development Rules

Follow these rules throughout the project:

- Do not create a superficial prototype and call it a completed platform.
- Do not produce only a development plan.
- Do not use non-functional buttons.
- Do not create fake authentication.
- Do not create fake database operations.
- Do not hardcode production analytics.
- Do not fabricate curriculum content or references.
- Do not claim regulatory compliance without verification.
- Do not claim educational content has been professionally reviewed unless it has.
- Do not expose API credentials.
- Do not silently ignore implementation errors.
- Do not remove existing functionality when adding new features.
- Do not duplicate code unnecessarily.
- Do not use pseudocode in place of required working implementations.
- Do not require unnecessary manual configuration.
- Do not use placeholder educational content as completed curriculum coverage.
- Do not execute unsafe or destructive infrastructure operations.
- Do not deploy paid resources or incur charges without appropriate authorisation.
- Do not stop after developing the landing page or dashboard.

Clearly label development fixtures, test accounts and incomplete educational content.

Use meaningful error handling, accessible loading states and appropriate security controls.

Maintain clean, modular, documented and extensible code.

---

## 29. Continuous Project Management

Create and continuously maintain the following files:

- PROJECT_PLAN.md
- ARCHITECTURE.md
- PROGRESS.md
- CURRICULUM_COVERAGE.md
- DATABASE_SCHEMA.md
- API_DOCUMENTATION.md
- SECURITY.md
- TESTING.md
- CHANGELOG.md
- DECISIONS.md
- KNOWN_ISSUES.md
- CONTENT_LICENSES.md
- DEPLOYMENT.md

Track every development phase and feature using:

- Not started.
- In progress.
- Implemented.
- Tested.
- Reviewed.
- Blocked.

A feature is only complete when its implementation and relevant verification are complete.

Maintain a record of technical decisions and their justifications.

If development spans multiple sessions, inspect the existing repository and progress documentation before continuing. Never unnecessarily restart the entire project.

When encountering blockers, document them, implement a safe alternative where possible and continue working on independent components.

---

## 30. Production Readiness Criteria

The project must ultimately satisfy the following:

- All officially supported JHS and SHS subjects are catalogued.
- Curriculum references are traceable to official sources.
- Published lessons are mapped to verified learning indicators.
- Interactive components function correctly.
- Student progress persists reliably.
- All supported user roles are functional.
- School data is securely isolated.
- Assessments are correctly scored.
- AI tutoring operates within configured safeguards.
- Core lessons work under low-bandwidth conditions.
- Supported offline activities function correctly.
- The platform is responsive and accessible.
- Critical security tests pass.
- Deployment instructions are reproducible.
- Curriculum coverage is accurately reported.
- Educational content has passed appropriate review before publication.

Distinguish clearly between implemented software features, verified curriculum content and content awaiting educational review.

Do not describe the entire platform as complete until these criteria have been satisfied.

---

## 31. Immediate Execution Instruction

**START DEVELOPMENT NOW.**

Use the available coding environment, repository access, terminal, file management tools and connected services.

Your first execution sequence must be:

1. Inspect the working environment and any existing repository.
2. Initialise the Makers EduVerse project if it does not exist.
3. Create the monorepo and project management documentation.
4. Research and locate the official Ghanaian JHS and SHS curriculum documents.
5. Create the official curriculum source manifest.
6. Implement the initial curriculum ingestion pipeline.
7. Design and implement the PostgreSQL database schema.
8. Configure authentication and role-based access control.
9. Begin implementing the backend API.
10. Execute available backend tests.
11. Develop the frontend design system and core navigation.
12. Implement an end-to-end learning experience containing curriculum-mapped lessons, working interactive activities, assessments and persistent progress.
13. Verify that the application runs successfully.
14. Record completed work, outstanding work and any blockers.
15. Continue implementing the remaining modules in dependency order.

Make reasonable technical and design decisions independently when requirements are clear.

Only request additional information when an essential dependency genuinely prevents meaningful progress, such as an unavailable credential or necessary deployment authorisation.

Do not ask unnecessary confirmation questions.

Do not wait for approval between routine development stages.

Do not limit the project to a basic MVP.

If the entire project cannot be completed within one execution session, deliver the maximum amount of functional, tested implementation possible, preserve all existing progress and clearly document the next executable tasks.

**The ultimate goal is to build Ghana's most comprehensive, interactive, curriculum-aligned digital educational platform for Junior High and Senior High School students.**

Begin by creating the actual project files and implementing Phase 1, followed immediately by backend development.