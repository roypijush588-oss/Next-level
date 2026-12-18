const fs = require('fs');

let content = fs.readFileSync('server.ts', 'utf8');

content = content.replace(/\$\{p1\}/g, "\n# AI Operating System for a Gamified Productivity App\n");
content = content.replace(/\$\{p2\}/g, "\n\nROLE\n");

// wait, the previous edit closed the backtick and appended the function call, but then left the rest of the prompt completely unquoted!
