import { GoogleGenAI, Type } from "@google/genai";
import { CabbageQuality } from "../types";

let ai: GoogleGenAI | null = null;

const getAiClient = () => {
  if (!ai) {
    ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  }
  return ai;
};

interface InspectionResult {
  classification: CabbageQuality;
  reasoning: string;
}

export const inspectCabbage = async (traits: string): Promise<InspectionResult> => {
  try {
    const client = getAiClient();
    
    // Simulate network delay for realism if needed, or rely on API latency
    // const delay = (ms: number) => new Promise(res => setTimeout(res, ms));
    // await delay(500);

    const response = await client.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `You are the Automated Cabbage Classifier & Sorter (ACCS) intelligence unit. 
      Analyze the following visual traits of a cabbage on the conveyor belt: "${traits}".
      
      Classify the cabbage as 'GOOD' (fresh, healthy, green) or 'BAD' (wilted, rotten, discolored).
      Provide a brief reasoning (max 10 words).`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            classification: {
              type: Type.STRING,
              enum: ["GOOD", "BAD"],
              description: "The quality assessment of the cabbage."
            },
            reasoning: {
              type: Type.STRING,
              description: "Brief reason for the classification."
            }
          },
          required: ["classification", "reasoning"],
        }
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error("No response from Gemini");
    }

    const data = JSON.parse(text);
    return {
      classification: data.classification as CabbageQuality,
      reasoning: data.reasoning
    };

  } catch (error) {
    console.error("Gemini Inspection Failed:", error);
    // Fallback logic for demo purposes if API fails or key is missing
    return {
      classification: traits.toLowerCase().includes("yellow") || traits.toLowerCase().includes("wilt") ? "BAD" : "GOOD",
      reasoning: "System Override: API Unavailable"
    };
  }
};