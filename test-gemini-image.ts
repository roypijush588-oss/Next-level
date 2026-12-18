import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
dotenv.config();
async function test() {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  const response = await ai.models.generateImages({
    model: 'gemini-3.1-flash-lite-image',
    prompt: 'A cute cat',
    config: {
      numberOfImages: 1,
      aspectRatio: '1:1',
      outputMimeType: 'image/jpeg'
    }
  });
  console.log("Success?", !!response.generatedImages?.[0]);
}
test().catch(console.error);
