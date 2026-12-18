import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
dotenv.config();
async function test() {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  const response = await ai.models.generateContent({
    model: 'gemini-3.1-flash-lite-image',
    contents: 'A cute cat'
  });
  let imageUrl = '';
  for (const cand of response?.candidates || []) {
    for (const part of cand.content?.parts || []) {
      if (part.inlineData) {
        imageUrl = `data:${part.inlineData.mimeType};base64,${part.inlineData.data.slice(0, 50)}...`;
        break;
      }
    }
  }
  console.log("Image URL:", imageUrl);
}
test().catch(console.error);
