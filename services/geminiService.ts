
import { GoogleGenAI, Type } from "@google/genai";
import type { SummaryResult } from '../types';

const MAX_CONTENT_LENGTH = 1_000_000; // Limit content length to avoid large API requests

export async function summarizeContent(content: string): Promise<SummaryResult> {
  if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable is not set.");
  }

  if (!content.trim()) {
    throw new Error("Content cannot be empty.");
  }

  const truncatedContent = content.length > MAX_CONTENT_LENGTH 
    ? content.substring(0, MAX_CONTENT_LENGTH) 
    : content;

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const prompt = `Analyze the following research content and provide a structured summary. The content is provided below:

---
${truncatedContent}
---

Based on the content, extract the following information and return it in a JSON object.`;

  const responseSchema = {
    type: Type.OBJECT,
    properties: {
      title: { type: Type.STRING, description: 'The main title of the research paper or text.' },
      topic: { type: Type.STRING, description: 'The general topic or field of study.' },
      research_question: { type: Type.STRING, description: 'The primary question the research aims to answer.' },
      methods: { type: Type.STRING, description: 'A brief summary of the methodologies used in the research.' },
      results: { type: Type.STRING, description: 'A concise summary of the key findings or results.' },
      key_takeaways: {
        type: Type.ARRAY,
        items: { type: Type.STRING },
        description: 'A list of the most important conclusions or takeaways from the research.'
      },
    },
    required: ['title', 'topic', 'research_question', 'methods', 'results', 'key_takeaways']
  };

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-pro',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: responseSchema,
        temperature: 0.2,
      },
    });

    const jsonText = response.text.trim();
    const summary: SummaryResult = JSON.parse(jsonText);
    return summary;
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    if (error instanceof Error) {
        throw new Error(`Failed to get summary from Gemini API: ${error.message}`);
    }
    throw new Error("An unknown error occurred while communicating with the Gemini API.");
  }
}
