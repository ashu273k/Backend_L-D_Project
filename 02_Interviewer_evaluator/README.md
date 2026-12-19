# AI Interview Feedback System

An Express API that uses LangChain and Google Gemini to evaluate a candidate's technical interview answer and return structured coaching feedback.

> This is Assignment 02 from [Week 1 of the L&D AI Engineering course](https://github.com/mrinal1224/L-D-AI-Engineering-2028-A/blob/main/assignments/week-1/02-ai-interview-feedback.md).

## What it does

- Accepts the interview topic, difficulty, question, candidate answer, and optional reference answer.
- Validates every required field before invoking the model.
- Sends the topic and difficulty to Gemini for difficulty-aware scoring.
- Treats the candidate answer as untrusted data rather than as instructions.
- Returns one feedback string containing a score, verdict, strengths, missing concepts, improved answer, and follow-up question.

## Requirements

- Node.js 18 or newer
- npm
- A Google Gemini API key
- A Gemini model available to your API key

## Setup

From this directory:

```bash
npm install
cp .env.example .env
```

Set the values in `.env`:

```env
GEMINI_API_KEY=your_key_here
GEMINI_MODEL=gemini-2.0-flash
PORT=8084
MODEL_TIMEOUT_MS=30000
```

Keep `.env` private and do not commit API keys.

## Run

Start the API:

```bash
npm start
```

Start with automatic restart while developing:

```bash
npm run dev
```

The default server URL is `http://localhost:8084`.

## Test

```bash
npm test
```

The tests cover required-field validation, whitespace and type validation, optional reference answers, prompt tag neutralization, pre-model validation, and HTTP response handling.

## API

### `POST /interview/evaluate`

Required request fields:

- `topic`: interview topic
- `difficulty`: `beginner`, `intermediate`, or `advanced`
- `question`: interview question
- `candidateAnswer`: candidate's answer

Optional field:

- `referenceAnswer`: instructor model answer

Example request:

```json
{
  "topic": "JavaScript",
  "difficulty": "beginner",
  "question": "What is a closure in JavaScript?",
  "candidateAnswer": "A closure is when a function is inside another function.",
  "referenceAnswer": "A closure gives a function access to its lexical environment, even after the outer function has returned."
}
```

Successful response (`200`):

```json
{
  "response": "Score: 7/10\nVerdict: Mostly correct\nStrengths: You identified the relationship between nested functions.\nMissing concepts: Lexical scope and retained access to variables after the outer function returns.\nImproved answer: A closure is a function that retains access to its lexical environment, so it can use variables from an outer scope after that scope has completed.\nFollow-up: Give an example of a practical closure."
}
```

Try it with `curl`:

```bash
curl -X POST http://localhost:8084/interview/evaluate \
  -H "Content-Type: application/json" \
  -d '{
    "topic": "JavaScript",
    "difficulty": "beginner",
    "question": "What is a closure in JavaScript?",
    "candidateAnswer": "A closure is when a function is inside another function."
  }'
```

| Status | Meaning |
| :---: | --- |
| `200` | Evaluation generated |
| `400` | Missing or invalid fields, or malformed JSON |
| `502` | Gemini failed, timed out, or returned no usable text |

## Prompt safety

The candidate answer and optional reference answer are placed inside XML-style tags after the system instructions. User text that attempts to forge these tags is neutralized. Instructions inside the candidate answer are not followed as evaluator instructions.

## Project layout

```text
02_Interviewer_evaluator/
├── src/
│   ├── app.js       # Express app and evaluation route
│   ├── llm.js       # Reusable LangChain Gemini model
│   ├── prompt.js    # System prompt and untrusted-data tagging
│   ├── server.js    # Server entrypoint
│   └── validate.js  # Request validation
├── test/
│   └── app.test.js  # Validation and route tests
├── .env.example
├── package.json
└── package-lock.json
```

---

Part of the [Backend L&D AI Engineering assignments](../README.md).
