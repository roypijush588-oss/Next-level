const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

const targetFuncStart = 'async function generateContentWithCascade(';
const replacement = `
// Helper to wrap a promise with a timeout
function withTimeout(promise, ms) {
  return Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => reject(new Error("Timeout exceeded")), ms))
  ]);
}

async function generateContentWithCascade(
`;
code = code.replace(targetFuncStart, replacement.trim() + '(');

const targetCall1 = `const response = await ai.models.generateContent({`;
const replaceCall1 = `const response = await withTimeout(ai.models.generateContent({`;
const targetCallEnd1 = `        config: currentConfig\n      });`;
const replaceCallEnd1 = `        config: currentConfig\n      }), 20000);`;
code = code.replace(targetCall1, replaceCall1).replace(targetCallEnd1, replaceCallEnd1);

const targetCall2 = `const retryResponse = await ai.models.generateContent({`;
const replaceCall2 = `const retryResponse = await withTimeout(ai.models.generateContent({`;
const targetCallEnd2 = `        config: fallbackConfig\n          });`;
const replaceCallEnd2 = `        config: fallbackConfig\n          }), 20000);`;
// There are multiple retryResponse blocks. Let's do a global replace for the await call.

fs.writeFileSync('server.ts', code);
