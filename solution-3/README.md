# AI Career Research Assistant

Express backend using LangChain `createAgent` and Tavily Search to research current job requirements and generate a 4-week learning roadmap.

## Setup

```bash
cd solution-3
npm install
cp .env.example .env
```

Set `GEMINI_API_KEY` and `TAVILY_API_KEY` (and optional `GEMINI_MODEL`, `PORT`) in `.env`.

## Run

```bash
npm start
```

## Endpoint

`POST /career/analyze`

Request body:

```json
{
  "targetRole": "Backend Developer",
  "currentSkills": ["JavaScript", "Node.js", "Express", "MongoDB"],
  "experienceLevel": "Fresher",
  "location": "India"
}
```

Response (`200 OK`):

```json
{
  "response": "..."
}
```

Errors:
- `400`: invalid JSON, blank string fields, or invalid `currentSkills`
- `502`: upstream AI/search error or empty response
