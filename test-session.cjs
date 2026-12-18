const { GoogleGenAI } = require('@google/genai');
const ai = new GoogleGenAI({ apiKey: "foo" });
console.log(ai.live.connect.toString());
