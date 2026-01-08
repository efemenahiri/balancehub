import { GoogleGenAI } from "@google/genai";
import { Transaction } from "../types";

// Use Vite environment variable
const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

if (!apiKey) throw new Error("VITE_GEMINI_API_KEY is not set in .env");

const ai = new GoogleGenAI({ apiKey });

export const getFinancialInsights = async (transactions: Transaction[]): Promise<string> => {
  if (transactions.length === 0) {
    return "Start tracking your transactions to receive personalized financial insights powered by AI.";
  }

  const transactionsPrompt = transactions
    .map(t => `${t.date}: ${t.type} of $${t.amount} for ${t.category} (${t.description})`)
    .join('\n');

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `You are a senior financial advisor at BalanceHub. Analyze these personal finance transactions and provide 3-4 bullet points of high-level advice or trends (max 100 words). Be encouraging but professional: 

${transactionsPrompt}`,
      config: {
        temperature: 0.7,
        maxOutputTokens: 200,
      },
    });

    return response.text || "I'm analyzing your spending patterns now. Add more data for better accuracy.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Our AI analyst is taking a quick break. Please try again in a moment.";
  }
};

