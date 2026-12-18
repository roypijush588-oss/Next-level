const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

const target = `            {
              name: "generate_diagram",`;

const repl = `            {
              name: "play_audio",
              description: "Play background ambience or music for the user (e.g. when they need to focus, relax, or get hyped).",
              parameters: {
                type: Type.OBJECT,
                properties: {
                  track: { type: Type.STRING, description: "The type of audio to play: 'focus', 'epic', 'relax', or 'stop'" }
                },
                required: ["track"]
              }
            },
            {
              name: "generate_diagram",`;

// We need to replace this in two places! One for /api/chat and one for /api/live
code = code.replace(new RegExp(target, 'g'), repl);
fs.writeFileSync('server.ts', code);
