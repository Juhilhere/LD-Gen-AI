import "dotenv/config";
import Groq from "groq-sdk";

if (!process.env.GROQ_API_KEY?.trim()) {
  throw new Error("Missing GROQ_API_KEY in .env");
}

export const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY.trim(),
  timeout: 15000,
});

export const model =
  process.env.GROQ_MODEL?.trim() || "openai/gpt-oss-20b";
