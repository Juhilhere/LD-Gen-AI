# AI Shopping Advisor and Market Comparison Agent

Express backend combining three custom internal store catalog tools with Tavily Search using LangChain `createAgent`.

## Setup

```bash
cd solution-6
npm install
cp .env.example .env
```

Set `GEMINI_API_KEY` and `TAVILY_API_KEY` (and optional `GEMINI_MODEL`, `PORT`) in `.env`.

## Run

```bash
npm start
```

## Endpoint

`POST /shopping/chat`

Request body:

```json
{
  "prompt": "I am looking for a laptop within 60000 with at least 16GB RAM."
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
- `502`: upstream AI/search error or empty response
