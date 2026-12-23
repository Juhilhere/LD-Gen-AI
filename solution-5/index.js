import express from "express";
import { createAgent } from "langchain";
import { tool } from "@langchain/core/tools";
import { z } from "zod";
import { llm } from "./llm.js";

const app = express();
app.use(express.json());

const expenses = [
  { id: 1, category: "food", amount: 450 },
  { id: 2, category: "travel", amount: 1200 },
  { id: 3, category: "shopping", amount: 2500 },
  { id: 4, category: "food", amount: 800 },
  { id: 5, category: "entertainment", amount: 1500 },
  { id: 6, category: "travel", amount: 600 },
  { id: 7, category: "food", amount: 950 },
  { id: 8, category: "shopping", amount: 3000 },
  { id: 9, category: "utilities", amount: 1800 },
  { id: 10, category: "entertainment", amount: 700 },
];

const monthlyBudget = 20000;

function calculateTotalExpenses() {
  return expenses.reduce((sum, item) => sum + item.amount, 0);
}

function calculateCategoryExpenses(category) {
  const target = category.trim().toLowerCase();
  const matches = expenses.filter((item) => item.category.toLowerCase() === target);
  if (!matches.length) {
    return null;
  }
  return matches.reduce((sum, item) => sum + item.amount, 0);
}

function calculateBreakdown() {
  return expenses.reduce((acc, item) => {
    acc[item.category] = (acc[item.category] || 0) + item.amount;
    return acc;
  }, {});
}

function calculateBudgetStatus() {
  const totalSpent = calculateTotalExpenses();
  const remaining = monthlyBudget - totalSpent;
  return {
    currency: "INR",
    monthlyBudget,
    totalSpent,
    remaining,
    isOverBudget: remaining < 0,
  };
}

const getTotalExpensesTool = tool(
  async () => {
    console.log("Tool called: get_total_expenses");
    return JSON.stringify({
      currency: "INR",
      totalSpent: calculateTotalExpenses(),
    });
  },
  {
    name: "get_total_expenses",
    description: "Calculate the total amount spent across all recorded expenses in INR.",
    schema: z.object({}),
  },
);

const getCategoryExpensesTool = tool(
  async ({ category }) => {
    console.log("Tool called: get_category_expenses", { category });
    const total = calculateCategoryExpenses(category);
    if (total === null) {
      return JSON.stringify({
        found: false,
        category,
        currency: "INR",
        message: "No recorded expenses found for this category.",
      });
    }
    return JSON.stringify({
      found: true,
      category: category.trim().toLowerCase(),
      currency: "INR",
      total,
    });
  },
  {
    name: "get_category_expenses",
    description: "Calculate total INR spending for a specific category.",
    schema: z.object({
      category: z.string().min(1).describe("Expense category, e.g. food, travel, shopping, entertainment, utilities"),
    }),
  },
);

const getExpenseBreakdownTool = tool(
  async () => {
    console.log("Tool called: get_expense_breakdown");
    const breakdown = calculateBreakdown();
    const highest = Object.entries(breakdown).sort((a, b) => b[1] - a[1])[0] || null;
    return JSON.stringify({
      currency: "INR",
      breakdown,
      highestCategory: highest ? { category: highest[0], amount: highest[1] } : null,
    });
  },
  {
    name: "get_expense_breakdown",
    description: "Get spending grouped by category in INR along with the highest spending category.",
    schema: z.object({}),
  },
);

const getBudgetStatusTool = tool(
  async () => {
    console.log("Tool called: get_budget_status");
    return JSON.stringify(calculateBudgetStatus());
  },
  {
    name: "get_budget_status",
    description: "Get the monthly budget, total spent, and remaining balance in INR.",
    schema: z.object({}),
  },
);

const agent = createAgent({
  model: llm,
  tools: [
    getTotalExpensesTool,
    getCategoryExpensesTool,
    getExpenseBreakdownTool,
    getBudgetStatusTool,
  ],
  systemPrompt: `You are a personal expense and budgeting assistant. All amounts are in INR.
Always call the appropriate expense tools before stating any spending totals, category amounts, or budget status.
Call multiple tools when the user asks a combined question (for example, highest spending category and remaining budget).
If a category has no recorded expenses, state that clearly instead of guessing.
When giving budgeting advice, base suggestions strictly on the actual breakdown returned by the tools.`,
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

app.post("/expenses/chat", async (req, res) => {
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
    console.error("Expense assistant failed:", error.message);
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
  console.log(`Expense assistant running on port ${PORT}`);
});
