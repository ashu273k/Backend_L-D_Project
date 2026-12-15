# Backend L&D — AI Engineering Assignments

[![Node.js](https://img.shields.io/badge/Node.js-ESM-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-5-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![Gemini](https://img.shields.io/badge/Google-Gemini-4285F4?style=for-the-badge&logo=google&logoColor=white)](https://ai.google.dev/)

A hands-on collection of backend AI engineering assignments based on the **[L&D AI Engineering 2028-A course assignments](https://github.com/mrinal1224/L-D-AI-Engineering-2028-A/tree/main/assignments)**. This repository demonstrates practical use of Gemini, prompt engineering, validation, Express APIs, agents, memory, and MERN application patterns.

---

## Table of Contents

- [Progress](#progress)
- [Current Assignment](#current-assignment)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [API](#api)
- [Roadmap](#roadmap)
- [Submission Guidelines](#submission-guidelines)
- [Author](#author)

---

## Progress

| Week | Theme | Status |
| :---: | --- | :---: |
| 1 | Gemini SDK, LangChain, search, tools and agents | 🟡 In Progress |
| 2 | Full-stack AI apps, MongoDB and workflows | ⚪ Upcoming |
| 3 | Conversation memory and persistent chat history | ⚪ Upcoming |

---

## Current Assignment

### Assignment 01 — AI Customer Support Assistant

**Week:** 1 · **Difficulty:** Easy · **Concept:** Google Gemini SDK

A policy-grounded Express API that drafts empathetic customer support replies. It validates request data before invoking Gemini and keeps company policy facts separate from generated output.

**Implemented concepts**

- Native `@google/genai` SDK integration
- Reusable Gemini client
- Express JSON API
- Policy-based prompt design
- Customer instruction isolation
- Tone selection
- Input validation
- Empty-response and upstream error handling

**Source assignment:** [customer_support.md](./01_customer_support/customer_support.md) · [Original assignment](https://github.com/mrinal1224/L-D-AI-Engineering-2028-A/blob/main/assignments/week-1/01-customer-support.md)

---

## Project Structure

```text
Backend_L-D_Project/
├── 01_customer_support/
│   ├── src/
│   │   ├── geminiClient.js    # Gemini SDK initialization
│   │   ├── policies.js        # Company policy context
│   │   ├── prompt.js          # Prompt construction
│   │   ├── server.js          # Express endpoint
│   │   └── validate.js        # Request validation
│   ├── test.js                # Standalone Gemini connectivity test
│   ├── customer_support.md    # Assignment specification
│   ├── .env.example           # Environment variable template
│   ├── package.json
│   └── package-lock.json
└── README.md
```

---

## Getting Started

### Prerequisites

- Node.js 18 or newer
- A Google Gemini API key
- npm

### 1. Open the assignment

```bash
cd 01_customer_support
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file from the example:

```bash
cp .env.example .env
```

Update `.env` with your own values:

```env
GEMINI_API_KEY=your_key_here
GEMINI_MODEL=your_model_name
PORT=3000
```

> Never commit your real API key or `.env` file.

### 4. Start the server

```bash
node src/server.js
```

The API will be available at `http://localhost:3000`.

### Optional connectivity test

```bash
node test.js
```

---

## API

### Generate a support reply

```http
POST /support/reply
Content-Type: application/json
```

**Request**

```json
{
  "customerName": "Rahul",
  "complaint": "I received a damaged product yesterday.",
  "tone": "professional"
}
```

**Successful response**

```json
{
  "response": "Dear Rahul, we apologize for the inconvenience. Damaged products are eligible for replacement after verification. Please share the order details and photographs of the damaged product. Customer Support Team."
}
```

**Example request**

```bash
curl -X POST http://localhost:3000/support/reply \
  -H "Content-Type: application/json" \
  -d '{
    "customerName": "Rahul",
    "complaint": "I received a damaged product yesterday.",
    "tone": "professional"
  }'
```

### Supported tones

- `professional`
- `friendly`
- `apologetic`

### Error responses

| Scenario | Status |
| --- | :---: |
| Missing or invalid fields | `400` |
| Unsupported tone | `400` |
| Malformed JSON | `400` |
| Gemini or network failure | `502` |

---

## Roadmap

### Week 1 — AI SDKs and Agents

- [x] 01 — AI Customer Support Assistant
- [ ] 02 — AI Interview Feedback System
- [ ] 03 — AI Career Research Assistant
- [ ] 04 — AI University Helpdesk Agent
- [ ] 05 — AI Smart Expense Assistant
- [ ] 06 — AI Shopping Advisor and Market Comparison Agent

### Week 2 — Full-stack AI Applications

- [ ] Personalized AI Study Plan Generator
- [ ] AI Interview Preparation Workspace
- [ ] AI Project Submission Review Dashboard

### Week 3 — Conversation Memory

- [ ] Memory-Enabled Coding Tutor
- [ ] Multi-Conversation AI Chat UI
- [ ] Persistent AI Conversation History

---

## Submission Guidelines

Each assignment should include:

- A separate or clearly labeled assignment folder
- Source code and package files
- `.env.example` with placeholders
- A README with setup and API documentation
- Input validation and meaningful HTTP errors
- Multiple positive and negative test cases
- No committed API keys or sensitive data

---

## Author

**Ashutosh Kumar**

- GitHub: [@ashu273k](https://github.com/ashu273k)
- Course repository: [L-D-AI-Engineering-2028-A](https://github.com/mrinal1224/L-D-AI-Engineering-2028-A)
