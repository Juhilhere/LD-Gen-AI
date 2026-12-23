import "dotenv/config";
import { ChatGroq } from "@langchain/groq";

if (!process.env.GROQ_API_KEY?.trim()) {
  throw new Error("Missing GROQ_API_KEY in .env");
}

if (!process.env.TAVILY_API_KEY?.trim()) {
  throw new Error("Missing TAVILY_API_KEY in .env");
}

export const model = process.env.GROQ_MODEL?.trim() || "openai/gpt-oss-20b";

export const llm = new ChatGroq({
  model,
  apiKey: process.env.GROQ_API_KEY.trim(),
  temperature: 0.2,
  maxTokens: 1500,
});
