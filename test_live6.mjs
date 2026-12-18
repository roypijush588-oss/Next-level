import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
dotenv.config();
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
async function test() {
  const session = await ai.live.connect({ model: "gemini-2.0-flash-exp" });
  try {
     session.sendRealtimeInput({ audio: { data: 'test', mimeType: 'audio/pcm;rate=16000'} });
     console.log("Success with old format");
  } catch (e) {
     console.log("Error old format:", e.message);
  }
  try {
     session.sendRealtimeInput([{ mimeType: 'audio/pcm;rate=16000', data: 'test'}]);
     console.log("Success with array of parts");
  } catch (e) {
     console.log("Error new format:", e.message);
  }
  session.close();
}
test().catch(e => console.log(e.message));
