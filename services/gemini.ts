import { GoogleGenAI } from "@google/genai";
import { AIAction } from "../types";

// Helper to check for API key availability
export const hasApiKey = (): boolean => {
  return !!process.env.API_KEY;
};

const getClient = () => {
  if (!process.env.API_KEY) {
    throw new Error("API Key is missing.");
  }
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

export const generateAIResponse = async (
  text: string,
  action: AIAction
): Promise<string> => {
  const ai = getClient();
  const model = "gemini-3-flash-preview";

  let prompt = "";

  switch (action) {
    case 'summarize':
      prompt = `Summarize the following text concisely:\n\n${text}`;
      break;
    case 'fix_grammar':
      prompt = `Fix grammar and improve the flow of this text, keeping the tone natural:\n\n${text}`;
      break;
    case 'continue':
      prompt = `Continue writing the following text creatively, keeping the same style:\n\n${text}`;
      break;
    case 'shorter':
      prompt = `Make the following text more concise and brief:\n\n${text}`;
      break;
    default:
      prompt = text;
  }

  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
    });
    return response.text || "";
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};
