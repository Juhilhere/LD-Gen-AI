import "dotenv/config";
import { ChatGoogle } from "@langchain/google";

if (!process.env.GEMINI_API_KEY?.trim()) {
  throw new Error("Missing GEMINI_API_KEY in .env");
}

if (!process.env.TAVILY_API_KEY?.trim()) {
  throw new Error("Missing TAVILY_API_KEY in .env");
}

export const model = process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite";

export const llm = new ChatGoogle({
  model,
  apiKey: process.env.GEMINI_API_KEY.trim(),
  temperature: 0.2,
  maxOutputTokens: 1500,
});
