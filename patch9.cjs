const fs = require('fs');
let code = fs.readFileSync('src/components/AIVoice.tsx', 'utf8');

// We need to import playAmbience
code = code.replace("import { playSound } from '../utils/audio';", "import { playSound, playAmbience } from '../utils/audio';");

const target = `            if (call.name === 'clear_canvas') {
              setCanvasContent('');
              addMessage('alert', \`Canvas cleared\`);
            }`;
            
const repl = `            if (call.name === 'clear_canvas') {
              setCanvasContent('');
              addMessage('alert', \`Canvas cleared\`);
            }
            if (call.name === 'play_audio') {
              playAmbience(call.args.track);
              addMessage('alert', \`Playing audio track: \${call.args.track}\`);
            }`;

code = code.replace(target, repl);
fs.writeFileSync('src/components/AIVoice.tsx', code);
