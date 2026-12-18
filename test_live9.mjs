import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
dotenv.config();
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
async function test() {
  const session = await ai.live.connect({ model: "gemini-2.0-flash-exp" });
  try {
     session.sendClientContent({ turns: [{ role: "user", parts: [{ text: "Hello" }] }], turnComplete: true });
     console.log("Success with turns array");
  } catch(e) {
     console.log("Error old format:", e.message);
  }
  session.close();
}
test().catch(console.error);
