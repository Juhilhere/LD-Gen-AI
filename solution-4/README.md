# AI University Helpdesk Agent

Express backend using LangChain `createAgent` and a custom Zod-validated lookup tool (`get_university_information`).

## Setup

```bash
cd solution-4
npm install
cp .env.example .env
```

Set `GEMINI_API_KEY` (and optional `GEMINI_MODEL`, `PORT`) in `.env`.

## Run

```bash
npm start
```

## Endpoint

`POST /helpdesk/chat`

Request body:

```json
{
  "prompt": "What happens if my attendance is 70%?"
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
