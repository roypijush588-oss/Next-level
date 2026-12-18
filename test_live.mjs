import { GoogleGenAI } from '@google/genai';
const ai = new GoogleGenAI({ apiKey: 'fake_key' });
async function test() {
  const session = await ai.live.connect({ model: "gemini-3.1-flash-live-preview" });
  console.log(Object.keys(session));
}
test().catch(e => console.log(e.message));
