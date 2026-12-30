# Week 2 — MERN AI Engineering (Assignments 01–03)

One MERN workspace with three clearly separated tabs and backend workflows. Requires Node 20+, MongoDB (local or authenticated Atlas connection), a Gemini key, and npm.

## Run
1. In this folder: `npm install`. In `client`: `npm install`.
2. Copy `.env.example` to `.env` and enter `GEMINI_API_KEY` and `MONGODB_URI`.
3. Start the API using `npm start` (port 3012); in another terminal run `npm run client:dev` (Vite proxies /api).
4. Run `npm test` for offline validation tests; verify live Gemini/MongoDB flows before submission.

## Assignment 01 — Personalized study plans
- `POST /api/goals`, `GET /api/goals`, `PATCH /api/goals/:id` create/fetch/edit a goal.
- `POST /api/plans/preview` with `{"goalId":"<ObjectId>"}` returns days (UTC inclusive), availableHours, goalVersion and generatedPlan **without creating a StudyPlan**.
- `POST /api/plans/confirm` with `{"goalId":"...", "goalVersion":"...", "generatedPlan":"..."}` verifies the stored goal version/deadline and saves the **student-approved editable text** as source ai (201). A changed goal yields 409, expired/out-of-range deadline 400, missing goal 404 and model failure 502. `GET /api/plans` lists saved plans.
- Deterministic code enforces day count, hours and stale-goal check; Gemini produces explanatory study tasks. A prompt alone cannot enforce a time or date invariant.

## Assignment 02 — Interview preparation workspace
- `POST /api/profiles` creates role, Beginner/Intermediate/Advanced level and nonempty topics. `GET /api/profiles` lists them.
- `POST /api/practice/generate` body `{"profileId":"...","questionCount":5}` (1–10) saves question text as PracticeSet after an AI response.
- `POST /api/practice/review` body `{"profileId":"...","question":"Explain closures","answer":"..."}` saves rubric-based evaluation.
- `GET /api/profiles/:id/reviews` loads feedback history after a refresh. Candidate text is data, not instructions, and a saved review is not conversational LLM memory.

## Assignment 03 — Project review dashboard
- `POST /api/rubrics` saves title, instructions and an array of criteria {name,description}; `GET /api/rubrics` lists them.
- `POST /api/submissions` saves a synthetic project summary plus optional code excerpt against a valid rubric; `GET /api/submissions` lists them.
- `POST /api/submissions/:id/reviews` creates an **unapproved** AI draft; model must identify missing evidence without inventing test results or a grade.
- `PATCH /api/reviews/:id/approve` with `{"finalFeedback":"Instructor edited feedback"}` explicitly approves a draft, preserves original draft text, and updates submission status. Re-approval returns 409. `GET /api/submissions/:id/reviews` lists both draft and approved reviews. The React tab provides editable approval UI.

## Failure and safety boundaries
Request validation occurs before AI calls. Valid unknown object IDs return 404; malformed IDs and required-field violations return 400; AI failure/empty output returns 502 without an AI-derived record; database errors return 500. Instructor approval is enforced server-side, not by Gemini. This is a single-instructor classroom exercise: no authentication, no genuine student data, no public deployment. Approval writes across Review and Submission are not transactional; production requires authorization, a transaction and concurrency control. Previews use goal updatedAt as a lightweight version token; tighter optimistic concurrency and idempotent confirmation are possible improvements.

## Manual verification
Capture sanitized curl or browser evidence for at least five scenarios for EACH assignment. Check MongoDB before/after preview, preview version conflict, successful confirmation, saved review history, malicious answer-instructions, draft-only AI output, manual approval and double-approval 409. Offline unit tests do not substitute for live Gemini and MongoDB tests. Never commit keys, private conversations, or screenshots with credentials.
