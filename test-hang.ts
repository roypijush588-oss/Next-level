import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
dotenv.config();

async function test() {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  console.log("Calling api...");
  const response = await ai.models.generateContent({
    model: 'gemini-3.1-flash-lite',
    contents: 'Say hi'
  });
  console.log("Got response!");
}
test().catch(console.error);
