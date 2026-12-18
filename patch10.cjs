const fs = require('fs');
let code = fs.readFileSync('src/components/AIChat.tsx', 'utf8');

// Ensure import playAmbience
if (!code.includes('playAmbience')) {
    code = code.replace("import { motion, AnimatePresence } from 'motion/react';", "import { motion, AnimatePresence } from 'motion/react';\nimport { playAmbience } from '../utils/audio';");
}

const target = `          if (call.name === 'clear_canvas') {
             console.log("Canvas cleared");
             setMessages(prev => [...prev, { id: Date.now() + Math.random(), sender: 'ai', text: \`[System Action] Cleared Canvas\` }]);
          }`;
            
const repl = `          if (call.name === 'clear_canvas') {
             console.log("Canvas cleared");
             setMessages(prev => [...prev, { id: Date.now() + Math.random(), sender: 'ai', text: \`[System Action] Cleared Canvas\` }]);
          }
          if (call.name === 'play_audio') {
             playAmbience(call.args.track);
             setMessages(prev => [...prev, { id: Date.now() + Math.random(), sender: 'ai', text: \`[System Action] Playing audio track: \${call.args.track}\` }]);
          }`;

code = code.replace(target, repl);
fs.writeFileSync('src/components/AIChat.tsx', code);
