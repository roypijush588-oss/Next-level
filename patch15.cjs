const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

code = code.replace(/await ai\.models\.generateContentStream\(\{([^]*?)\}\);/g, 'await withTimeout(ai.models.generateContentStream({$1}), 20000);');

fs.writeFileSync('server.ts', code);
