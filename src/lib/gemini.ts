import { GoogleGenerativeAI } from "@google/generative-ai";

let genAI: GoogleGenerativeAI | null = null;

export function getGemini(apiKey: string) {
  if (!genAI) {
    if (!apiKey) throw new Error("GEMINI_API_KEY is required");
    genAI = new GoogleGenerativeAI(apiKey);
  }
  return genAI;
}

export async function askGemini(
  apiKey: string,
  modelName: string,
  systemPrompt: string,
  userPrompt: string
) {
  const ai = getGemini(apiKey);
  const model = ai.getGenerativeModel({
    model: modelName,
    systemInstruction: systemPrompt,
  });

  const result = await model.generateContent(userPrompt);
  const response = await result.response;
  return response.text();
}
