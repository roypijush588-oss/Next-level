import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
dotenv.config();
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
async function test() {
  const session = await ai.live.connect({ model: "gemini-2.0-flash-exp" });
  console.log(Object.getOwnPropertyNames(session.__proto__));
  session.close();
}
test().catch(console.error);
