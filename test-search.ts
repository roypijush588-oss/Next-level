import { GoogleGenAI } from '@google/genai';
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
async function run() {
  const res = await ai.models.generateContent({
    model: 'gemini-3.8-flash',
    contents: 'Find 3 detailed articles about SpaceX Starship launch catch mechanism. Reply with the URLs.',
    config: { tools: [{ googleSearch: {} }] }
  });
  console.log(res.text);
}
run();
