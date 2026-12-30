# Assignment 03 — Career Research Assistant

Run `npm install`, copy `.env.example` to `.env`, add Gemini and Tavily credentials, and run `npm start`. POST `/career/analyze` with `targetRole`, `currentSkills` (array), `experienceLevel`, and `location`. Optional `weeksAvailable` is accepted, although the required output remains a four-week plan. The agent must use live Tavily evidence for market claims and include returned URLs. Errors: 400 invalid input, 502 failed search/model. Run `npm test` for isolated HTTP tests without credentials; live market claims must be verified separately.
