import "dotenv/config";
import { GoogleGenAI } from "@google/genai";

if (!process.env.GEMINI_API_KEY?.trim()) {
  throw new Error("Missing GEMINI_API_KEY in .env");
}

export const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY.trim(),
  httpOptions: { timeout: 15000 },
});

export const model =
  process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite";
