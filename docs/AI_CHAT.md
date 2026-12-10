# Makers EduVerse study chat

The chatbox and API adapter are implemented. No API key has been supplied or live provider response verified. The default interface shows that replies are disconnected. No fake answers are shipped.

## Approved adult development evaluation

Keep your provider credential in the API server's ignored environment. Live evaluation requires an independently verified adult age band and an assured secondary learning year, the platform AI switch and explicit server opt-in. See [Safeguarding operations](SAFEGUARDING.md) for the staff workflow and settings. The default chat uses local support and learning resources. Use the synthetic fixtures during development.

## Current scope and data handling

The API authenticates users and sends bounded recent question/reply history plus selected original public lesson/lab material. The current profile contributes only a school-year label and a hashed account identifier; names, emails, notebooks, scored quiz answer keys and private source PDF text are not added. Text typed by a user may still include personal information: avoid it. Context can be deselected for general questions. Reference materials shown under replies do not prove generated claims are correct.

Input and output moderation, a minor-appropriate developer prompt, fixed provider URLs, cancellation/deadline, bounded responses, request/concurrency limits and generic errors are implemented. Replies are plain escaped text, with no code execution, browsing, tools, grade changes or automatic assessment submission. These controls are not a child-safety certification. Local support redirects are labelled separately from generated answers.

App transcripts stay in the open React session's memory, are excluded from API caches and are not stored in the application database. Clear, refresh and account change remove them; a deliberate download saves a local text copy. Requests set `store:false`. Provider abuse monitoring and organization-level data controls still apply; this setting does not establish approved Zero Data Retention.

## Student release gates

The real adapter blocks all child requests, all assured Basic-year requests and all `NODE_ENV=production` requests, regardless of the key and opt-in settings. There is no deployment bypass flag. The assurance workflow requires independent human review and uses a verified age band and year. Development activation is for adult evaluators only, not permission to release AI to students.

Verified age/guardian workflows, applicable provider data controls for young children, safeguarding operations/escalation, answer-quality evaluation, educational review and privacy review remain unfinished. These need implementation and validation before public student enablement. The rest of the learning platform and the disconnected chatbox remain available.

## Verification

Run `npm test`, `npm run build` and `npm run test:chat-browser`. Provider tests use mocked HTTP responses, and browser tests inject an isolated test transport. They do not use real keys, call OpenAI or certify live educational quality.

Official integration references: [API quickstart](https://developers.openai.com/api/docs/quickstart), [Responses API](https://developers.openai.com/api/reference/resources/responses/methods/create), [moderation](https://developers.openai.com/api/docs/guides/moderation), [under-18 guidance](https://developers.openai.com/api/docs/guides/safety-checks/under-18-api-guidance), [data controls](https://developers.openai.com/api/docs/guides/your-data).
