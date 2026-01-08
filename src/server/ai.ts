import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
const model = genAI.getGenerativeModel({ 
  model: "gemini-2.5-flash-lite",
  generationConfig: { responseMimeType: "application/json" } 
});

export async function analyzePromptAI(content: string) {
  const prompt = `
    You are an expert AI Prompt Engineer. Your task is to analyze and optimize the user's prompt using the CO-STAR framework (Context, Objective, Style, Tone, Audience, Response).
    
    User Prompt: "${content}"
    
    Respond strictly with a JSON object containing:
    1. "score": integer (1-10) based on clarity, specificity, and structure.
    2. "tags": array of strings (max 5 relevant keywords).
    3. "improved": A rewritten, professional version of the prompt applying CO-STAR principles for maximum LLM performance.
  `;

  try {
    const result = await model.generateContent(prompt);
    const text = result.response.text();
    
    const jsonStr = text.replace(/```json|```/g, "").trim();
    return JSON.parse(jsonStr) as { score: number; tags: string[]; improved: string };
  } catch (error) {
    console.error("AI Error:", error);
    return { score: 0, tags: [], improved: content };
  }
}