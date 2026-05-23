
import { GoogleGenAI } from "@google/genai";

export class GeminiService {
  private ai: GoogleGenAI;

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  }

  async generateResponse(prompt: string): Promise<string> {
    try {
      if (!process.env.API_KEY) {
        return "I need an API key to help you! Please ensure process.env.API_KEY is configured.";
      }

      const response = await this.ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: {
          systemInstruction: "You are an AI assistant in a real-time chat application named Nexus. Be concise, helpful, and friendly. Use markdown for formatting.",
        }
      });

      return response.text || "I'm sorry, I couldn't process that request.";
    } catch (error) {
      console.error("Gemini Error:", error);
      return "Oops! I hit a snag while thinking. Please try again.";
    }
  }
}

export const gemini = new GeminiService();
