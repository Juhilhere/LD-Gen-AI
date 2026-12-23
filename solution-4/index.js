import express from "express";
import { createAgent } from "langchain";
import { tool } from "@langchain/core/tools";
import { z } from "zod";
import { llm } from "./llm.js";

const app = express();
app.use(express.json());

const universityInformation = [
  { topic: "attendance", information: "Students must maintain a minimum attendance of 75%." },
  { topic: "examination", information: "End-term examinations begin on December 15." },
  { topic: "fees", information: "The semester fee payment deadline is December 5." },
  { topic: "library", information: "The library is open from 8 AM to 10 PM." },
  { topic: "assignments", information: "Late submissions carry a penalty of 10% per day." },
  { topic: "scholarship", information: "Students with a CGPA above 9 are eligible to apply for a merit scholarship." },
];

function findUniversityInfo(topic) {
  const normalized = topic.trim().toLowerCase();
  return universityInformation.find((entry) => entry.topic.toLowerCase() === normalized) || null;
}

const universityInfoTool = tool(
  async ({ topic }) => {
    console.log("Tool called: get_university_information", { topic });

    const match = findUniversityInfo(topic);
    if (!match) {
      return JSON.stringify({
        found: false,
        topic,
        message: "No university information found for this topic.",
      });
    }

    return JSON.stringify({
      found: true,
      topic: match.topic,
      information: match.information,
    });
  },
  {
    name: "get_university_information",
    description:
      "Look up official university policy information by topic. Available topics: attendance, examination, fees, library, assignments, scholarship.",
    schema: z.object({
      topic: z
        .string()
        .min(1)
        .describe("Policy topic to retrieve, e.g. attendance, examination, fees, library, assignments, scholarship"),
    }),
  },
);

const agent = createAgent({
  model: llm,
  tools: [universityInfoTool],
  systemPrompt: `You are a university helpdesk assistant.
Always call get_university_information before answering any question about university rules, dates, or policies.
Available topics are: attendance, examination, fees, library, assignments, and scholarship.
If a student asks about multiple topics, call the tool for each topic.
If the tool returns found: false or the question is about something not covered (like hostel Wi-Fi passwords), clearly state that the information is unavailable.
State only facts returned by the tool. Never invent policies, penalties, or consequences (for example, for attendance below 75%, only state that it is below the 75% minimum and suggest contacting academic administration — do not mention exam ineligibility, probation, or warnings). For scholarships, note that meeting the CGPA only makes a student eligible to apply, not guaranteed to receive it.`,
});

function getMessageText(message) {
  if (!message) return "";
  if (typeof message.text === "string" && message.text.trim()) return message.text.trim();
  if (typeof message.content === "string") return message.content.trim();
  if (Array.isArray(message.content)) {
    return message.content
      .map((part) => (typeof part === "string" ? part : part?.text || ""))
      .join("")
      .trim();
  }
  return "";
}

app.post("/helpdesk/chat", async (req, res) => {
  const { prompt } = req.body ?? {};

  if (typeof prompt !== "string" || !prompt.trim()) {
    return res.status(400).json({ error: "A non-empty prompt is required" });
  }

  try {
    const result = await agent.invoke({
      messages: [{ role: "user", content: prompt.trim() }],
    });

    const response = getMessageText(result.messages?.at(-1));
    if (!response) {
      return res.status(502).json({ error: "AI service returned an empty response" });
    }

    return res.status(200).json({ response });
  } catch (error) {
    console.error("Helpdesk agent failed:", error.message);
    return res.status(502).json({ error: "AI service failed" });
  }
});

app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({ error: "Invalid JSON body" });
  }
  return next(err);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`University helpdesk running on port ${PORT}`);
});
