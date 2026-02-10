
import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { AnalysisResult, ChatMessage } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function analyzeCustomerReviews(rawText: string): Promise<AnalysisResult> {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Analyze the following customer reviews and extract sentiment data. 
    If dates are not present, estimate them sequentially over the last 30 days. 
    Reviews: \n${rawText}`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          reviews: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                date: { type: Type.STRING, description: 'YYYY-MM-DD' },
                sentiment: { type: Type.NUMBER, description: 'Score from -1 to 1' },
                summary: { type: Type.STRING },
                keyPhrases: { type: Type.ARRAY, items: { type: Type.STRING } }
              },
              required: ['date', 'sentiment', 'summary', 'keyPhrases']
            }
          },
          executiveSummary: { type: Type.STRING, description: 'High-level overview of findings' },
          actionableItems: { type: Type.ARRAY, items: { type: Type.STRING }, description: 'Top 3 actionable improvements' },
          wordCloudData: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                text: { type: Type.STRING },
                value: { type: Type.NUMBER },
                type: { type: Type.STRING, enum: ['praise', 'complaint'] }
              },
              required: ['text', 'value', 'type']
            }
          }
        },
        required: ['reviews', 'executiveSummary', 'actionableItems', 'wordCloudData']
      }
    }
  });

  return JSON.parse(response.text.trim());
}

export async function chatAboutData(
  history: ChatMessage[],
  context: AnalysisResult,
  useThinking: boolean = false
): Promise<string> {
  const model = 'gemini-3-pro-preview';
  
  const systemInstruction = `You are a sentiment analyst expert. 
  You have the following dashboard data context:
  Summary: ${context.executiveSummary}
  Actionable Items: ${context.actionableItems.join(', ')}
  
  Answer the user's questions based on this data. Be concise but professional.`;

  const config: any = {
    systemInstruction,
  };

  if (useThinking) {
    config.thinkingConfig = { thinkingBudget: 32768 };
    // With thinkingBudget, we usually don't need to cap maxOutputTokens unless specific, 
    // but the rules say if we set maxOutputTokens we must set thinkingBudget.
    // We'll leave maxOutputTokens undefined to let it use full capacity.
  }

  const chat = ai.chats.create({
    model,
    config,
  });

  // Map history to the format required by the API
  // We'll just send the last message for simplicity or use the chat instance's memory
  // but for robustness we'll send the latest message with the current context.
  const latestMessage = history[history.length - 1].text;
  
  const response: GenerateContentResponse = await chat.sendMessage({
    message: latestMessage
  });

  return response.text || "I couldn't generate a response.";
}
