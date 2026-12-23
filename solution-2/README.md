# AI Interview Feedback System

Backend API built with Express and LangChain (`ChatGroq`) to evaluate technical interview answers.

## Setup

```bash
cd solution-2
npm install
cp .env.example .env
```

Add your `GROQ_API_KEY` (and optional `GROQ_MODEL`, `PORT`) to `.env`.

## Run

```bash
npm start
```

## Endpoint

`POST /interview/evaluate`

Request body:

```json
{
  "topic": "JavaScript",
  "difficulty": "beginner",
  "question": "What is a closure in JavaScript?",
  "candidateAnswer": "A closure is when a function is inside another function."
}
```

Response (`200 OK`):

```json
{
  "response": "Score: ..."
}
```

Errors:
- `400`: invalid JSON or missing/blank string fields
- `502`: upstream AI error or empty response
