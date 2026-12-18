const { GoogleGenAI } = require('@google/genai');
const ai = new GoogleGenAI({ apiKey: "foo" });
console.log(Object.getOwnPropertyNames(ai.live.__proto__));
