import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
dotenv.config();
const ai = new GoogleGenAI();
async function test() {
  const session = await ai.live.connect({ model: "gemini-2.0-flash-exp" });
  console.log(Object.keys(session.__proto__));
  session.close();
}
test().catch(e => console.log(e.message));
