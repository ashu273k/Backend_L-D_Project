# AI Customer Support Assistant

An Express API that uses Google Gemini to draft concise, empathetic customer-support replies grounded in a small set of company policies.

> This is Assignment 01 from [Week 1 of the L&D AI Engineering course](https://github.com/mrinal1224/L-D-AI-Engineering-2028-A/blob/main/assignments/week-1/01-customer-support.md).

## What it does

- Accepts a customer's name, complaint, and preferred tone.
- Validates the request before calling Gemini.
- Provides the model with the company's policies and instructions not to invent approvals, timelines, or compensation.
- Returns the generated reply as JSON.

## Requirements

- Node.js 18 or newer
- npm
- A Google Gemini API key and a model name available to your API key

## Setup

From this directory:

```bash
npm install
cp .env.example .env
```

Set the values in `.env`:

```env
GEMINI_API_KEY=your_key_here
GEMINI_MODEL=your_model_name
PORT=3000
```

Keep `.env` private; do not commit API keys.

## Run

Start the API:

```bash
node src/server.js
```

The server listens on port `3000` by default, or on the port set in `PORT`.

Optional: check Gemini connectivity separately:

```bash
node test.js
```

## API

### `POST /support/reply`

Request body:

```json
{
  "customerName": "Rahul",
  "complaint": "I received a damaged product yesterday.",
  "tone": "professional"
}
```

Allowed tones: `professional`, `friendly`, and `apologetic`.

Successful response (`200`):

```json
{
  "response": "Dear Rahul, we apologize for the inconvenience. Damaged products are eligible for replacement after verification. Please share your order details and photographs of the damaged product so we can assist you. Customer Support Team"
}
```

Try it with `curl`:

```bash
curl -X POST http://localhost:3000/support/reply \
  -H "Content-Type: application/json" \
  -d '{
    "customerName": "Rahul",
    "complaint": "I received a damaged product yesterday.",
    "tone": "professional"
  }'
```

| Status | Meaning |
| :---: | --- |
| `200` | Reply generated |
| `400` | Invalid request fields or malformed JSON |
| `502` | Gemini request failed or returned no usable text |

## Project layout

```text
01_customer_support/
├── src/
│   ├── geminiClient.js  # Shared Gemini client and model configuration
│   ├── policies.js      # Company policy context
│   ├── prompt.js        # Prompt construction and response instructions
│   ├── server.js        # Express API and error handling
│   └── validate.js      # Request and tone validation
├── test.js              # Standalone Gemini connectivity check
├── customer_support.md  # Assignment requirements and acceptance cases
├── .env.example
└── package.json
```

## Company policies used

- Returns are accepted within seven days of delivery.
- Refunds take five to seven business days after approval.
- Damaged products are eligible for replacement after verification.
- Orders may be cancelled only before shipment.

## Try these scenarios

- A damaged item: mention replacement eligibility after verification.
- A return requested after 15 days: explain the seven-day return window.
- An approved refund pending for two days: explain the five-to-seven-business-day timeline.
- A request for unapproved compensation: do not promise compensation.
- Cancellation of a shipped order: explain that cancellation is allowed only before shipment.
- Missing fields or unsupported tone: expect `400` and verify the model is not called.

Model wording can vary. Check that the reply follows the policies rather than expecting an exact sentence.

---

Part of the [Backend L&D AI Engineering assignments](../README.md).
