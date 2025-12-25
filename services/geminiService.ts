
import { GoogleGenAI, Type } from "@google/genai";
import { AIPatternResponse } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function generateAIPattern(prompt: string): Promise<AIPatternResponse | null> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Generate a flashlight blinking pattern for the following theme or mood: "${prompt}". 
      Return the pattern as a sequence of milliseconds where the first number is 'on', second is 'off', third is 'on', and so on.
      The sequence should be a loopable rhythm. Limit the sequence to 8-12 numbers.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            description: { type: Type.STRING },
            sequence: {
              type: Type.ARRAY,
              items: { type: Type.NUMBER }
            }
          },
          required: ["name", "description", "sequence"]
        }
      }
    });

    const result = JSON.parse(response.text || '{}');
    return result as AIPatternResponse;
  } catch (error) {
    console.error("Gemini AI Error:", error);
    return null;
  }
}
