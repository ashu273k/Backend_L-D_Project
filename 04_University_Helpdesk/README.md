# Assignment 04 — University Helpdesk Agent

`npm install`; copy `.env.example` to `.env` and set `GEMINI_API_KEY`; `npm start`. POST `/helpdesk/chat` with `{ "prompt": "When do examinations begin and when are fees due?" }`. Uses six fictional policies through the logged LangChain `get_university_information` custom tool (not Tavily). `npm test` covers lookup and request validation. Successful response: `{ "response": "..." }`; invalid input 400; provider failure 502. Policy facts must come from actual tool execution.
