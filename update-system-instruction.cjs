const fs = require('fs');

const serverFile = fs.readFileSync('server.ts', 'utf8');

// We will inject a function to read AGENTS.md dynamically
const injectFn = `
import fs from 'fs';

function getAgentsInstructions() {
  try {
    return fs.readFileSync(path.join(process.cwd(), 'AGENTS.md'), 'utf8');
  } catch (e) {
    return '';
  }
}
`;

let newServerFile = serverFile;
if (!newServerFile.includes('import fs from')) {
    newServerFile = newServerFile.replace("import path from 'path';", "import path from 'path';\nimport fs from 'fs';");
}
if (!newServerFile.includes('function getAgentsInstructions')) {
    newServerFile = newServerFile.replace("const PORT = 3000;", "const PORT = 3000;\n\nfunction getAgentsInstructions() {\n  try {\n    return fs.readFileSync(path.join(process.cwd(), 'AGENTS.md'), 'utf8');\n  } catch (e) {\n    return '';\n  }\n}");
}

// Now replace the systemInstruction assignment in /api/chat
// from: config.systemInstruction = `# ========
// to: config.systemInstruction = `# ======== ... \n\n` + getAgentsInstructions();
newServerFile = newServerFile.replace(
  /config\.systemInstruction = `# ============================================\n# MASTER SYSTEM PROMPT(.*?)# ============================================/gs, 
  (match, p1) => {
    return `config.systemInstruction = \`# ============================================
# MASTER SYSTEM PROMPT\${p1}# ============================================\`;
    config.systemInstruction += "\\n\\n" + getAgentsInstructions();
`;
  }
);


// wait, in server.ts there is another config.systemInstruction in /api/live
newServerFile = newServerFile.replace(
  /systemInstruction: `# ============================================\n# MASTER SYSTEM PROMPT(.*?)# ============================================(\s+ROLE)/gs,
  (match, p1, p2) => {
    return `systemInstruction: \`# ============================================
# MASTER SYSTEM PROMPT\${p1}# ============================================\${p2}\` + "\\n\\n" + getAgentsInstructions()`;
  }
);


fs.writeFileSync('server.ts', newServerFile);
console.log("updated server.ts");
