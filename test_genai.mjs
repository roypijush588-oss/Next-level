import { GoogleGenAI } from '@google/genai';
const ai = new GoogleGenAI({ apiKey: 'fake_key' });
console.log(typeof ai.live.connect);
