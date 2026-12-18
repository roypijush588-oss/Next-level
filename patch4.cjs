const fs = require('fs');
let code = fs.readFileSync('src/components/ChatHistory.tsx', 'utf8');
code = code.replace(/playSound\('negative'\)/g, "playSound('error')");
fs.writeFileSync('src/components/ChatHistory.tsx', code);
