const fs = require('fs');

let content = fs.readFileSync('server.ts', 'utf8');

// Fix the /api/chat one
content = content.replace(
  /config\.systemInstruction = `# ============================================\n# MASTER SYSTEM PROMPT\$\{p1\}# ============================================`;\n    config\.systemInstruction \+= "\\n\\n" \+ getAgentsInstructions\(\);\n\n\nROLE/g,
  `config.systemInstruction = \`# ============================================
# MASTER SYSTEM PROMPT
# AI Operating System for a Gamified Productivity App
# ============================================

ROLE\` + "\\n\\n" + getAgentsInstructions();`
);

// Fix the /api/live one
content = content.replace(
  /systemInstruction: `# ============================================\n# MASTER SYSTEM PROMPT\$\{p1\}# ============================================\$\{p2\}\` \+ "\\n\\n" \+ getAgentsInstructions\(\)\n\nYou are/g,
  `systemInstruction: \`# ============================================
# MASTER SYSTEM PROMPT
# AI Operating System for a Gamified Productivity App
# ============================================

ROLE

You are\` + "\\n\\n" + getAgentsInstructions()`
);

fs.writeFileSync('server.ts', content);
console.log("Fixed server.ts");
