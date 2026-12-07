# Assignment 01 — AI Customer Support Assistant

Express backend using the native Google Gemini SDK (`@google/genai`) to draft policy-grounded customer support replies.

## Setup

```bash
cd solution-1
npm install
cp .env.example .env
```

Set `GEMINI_API_KEY` (and optionally `GEMINI_MODEL` and `PORT`) in `.env`.

## Run

```bash
npm start
```

## Endpoint

### `POST /support/reply`

Request body:

```json
{
  "customerName": "Rahul",
  "complaint": "I received a damaged product yesterday.",
  "tone": "professional"
}
```

- `customerName`: non-empty string
- `complaint`: non-empty string
- `tone`: `"professional"`, `"friendly"`, or `"apologetic"`

Success (`200 OK`):

```json
{
  "response": "..."
}
```

Errors:
- `400 Bad Request`: invalid JSON or missing/invalid request fields
- `502 Bad Gateway`: upstream Gemini error or empty response
