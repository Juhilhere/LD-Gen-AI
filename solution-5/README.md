# AI Smart Expense Assistant

Express backend using LangChain `createAgent` with four deterministic JavaScript tools for INR expense and budget queries.

## Setup

```bash
cd solution-5
npm install
cp .env.example .env
```

Set `GEMINI_API_KEY` (and optional `GEMINI_MODEL`, `PORT`) in `.env`.

## Run

```bash
npm start
```

## Endpoint

`POST /expenses/chat`

Request body:

```json
{
  "prompt": "Where am I spending the most money and how much budget is left?"
}
```

Response (`200 OK`):

```json
{
  "response": "..."
}
```

Errors:
- `400`: invalid JSON or missing/blank `prompt`
- `502`: upstream AI error or empty response
