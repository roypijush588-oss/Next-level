import { GoogleGenAI, Modality } from '@google/genai';
import dotenv from 'dotenv';
dotenv.config();

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
async function run() {
  const session = await ai.live.connect({
    model: "gemini-3.1-flash-live-preview",
    config: {
      responseModalities: [Modality.AUDIO],
    },
    callbacks: {
      onmessage: (message) => {
        console.log(JSON.stringify(message, null, 2));
      }
    }
  });

  session.sendClientContent({ turns: [{ role: "user", parts: [{ text: "Say a short greeting." }] }], turnComplete: true });
  setTimeout(() => process.exit(0), 4000);
}
run();
