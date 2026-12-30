# Assignment 05 — Smart Expense Assistant

`npm install`; set `GEMINI_API_KEY` in `.env` copied from `.env.example`; `npm start`. POST `/expenses/chat` with `{"prompt":"Which category costs most and how much budget remains?"}`. Four LangChain custom tools calculate real numeric results in JavaScript. Reference: spend ₹13,500, remaining ₹6,500; shopping ₹5,500, food ₹2,200. Tools log execution. Data is fictional, in-memory, and read-only. Run `npm test` for seven deterministic checks.
