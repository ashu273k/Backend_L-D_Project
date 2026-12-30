# Assignment 06 — Shopping Advisor

`npm install`; copy `.env.example` to `.env` and configure Gemini and Tavily; `npm start`. POST `/shopping/chat` with `{ "prompt": "Which 16GB laptop is in stock for at most 60000?" }`. The agent has three logged catalogue tools and Tavily for explicit external comparison. Catalogue prices/stock are fictional and in INR; never claim an exact online model match based on incomplete identifiers. Run `npm test` for offline catalogue checks.
