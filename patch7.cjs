const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

const toolsRegex = /tools: \[\{\s*functionDeclarations: \[\s*\{/g;
// We want to add { googleSearch: {} } to the tools array.
code = code.replace(toolsRegex, 'tools: [{ googleSearch: {} }, { functionDeclarations: [ {');

fs.writeFileSync('server.ts', code);
