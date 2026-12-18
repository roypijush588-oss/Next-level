const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

const target = `            {
              name: "generate_diagram",`;

const repl = `            {
              name: "googleSearch",
              description: "Perform a Google search to find up-to-date information, news, or facts from the web.",
              parameters: {
                type: Type.OBJECT,
                properties: { query: { type: Type.STRING } },
                required: ["query"]
              }
            },
            {
              name: "generate_diagram",`;

if(code.includes(target)) {
    code = code.replace(target, repl);
    
    // Also inject googleSearch built-in tool if needed.
    // Actually, to use Google Search in Gemini, we use the built-in tool { googleSearch: {} }
    // NOT a function declaration. Let's fix that.
}
