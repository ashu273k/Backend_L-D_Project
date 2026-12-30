# Week 3 — Conversation Memory Assignments (01, 02, 03)

This folder implements **three distinct milestones** with one compatible API.

## Install / run
Node 20+, MongoDB and a Gemini API key. In this folder run `npm install`; in `client` run `npm install`. Copy `.env.example` to `.env` and configure keys (never commit it). `npm start` runs the API on 3013, `npm run client:dev` runs the Vite React UI. Run `npm test` for offline backend assertions.

### A01 — Memory-enabled tutor
Run with `MEMORY_MODE=map npm start`. In `server/memory.js`, `createSharedArrayDemo` intentionally demonstrates how a global array leaks other users' context; `createMapMemory` isolates by ID. `POST /api/tutor/stateless` sends only the current prompt, while `POST /api/tutor/chat` sends the selected Map history followed by the current prompt once. `DELETE /api/tutor/conversations/:id` returns 204 and clears only one Map entry. A model error or empty response does not store turns. Restart discards RAM.

### A02 — React multi-chat UI
`client/src/App.jsx` generates one UUID per chat, stores transcripts in React state, supports New Chat and switching, and disables switching/sending during pending requests. The API reply is assigned to the originating chat ID. Failed requests show an error and keep draft text; they do not create fake assistant replies. Refresh resets the UI.

### A03 — MongoDB persistent conversations
Default `MEMORY_MODE=mongo`; MongoDB must be running. Conversation schema uses string ID and first prompt as title; Message schema stores roles/content with `{conversationId,createdAt,_id}` index. New turns retrieve only that conversation's projected chronological history, invoke Gemini, and persist a successful message pair (after upserting metadata). `GET /api/conversations` returns newest activity first, and `GET /api/conversations/:id/messages` retrieves ordered messages or 404. An unknown conversation returns 404; malformed IDs return 400. Existing IDs remain usable after restart.

## Example request
```bash
curl -X POST http://localhost:3013/api/tutor/chat -H 'Content-Type: application/json' -d '{"conversationId":"chat-1","prompt":"I prefer JavaScript. Explain closures."}'
```
Follow up with the **same** ID: `{"conversationId":"chat-1","prompt":"Which language do I prefer?"}`. Use `chat-2` for independent preferences.

## Boundaries and evidence
For at least five scenarios per assignment, verify live Gemini requests and capture sanitized terminal/network evidence. Automated tests use a mock model, not live credentials. Conversation IDs partition data but **are not authentication**, so do not deploy publicly. Concurrent messages for the same ID may race, and MongoDB writes are not transactional; interruption could leave a partial pair. History grows without a token limit; this is a classroom-only app with synthetic inputs. Mongo mode intentionally rejects Map deletion rather than silently remove stored data.
