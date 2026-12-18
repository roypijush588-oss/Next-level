const fs = require('fs');
let code = fs.readFileSync('src/components/AIVoice.tsx', 'utf8');

const target = `          if (call.name === 'clear_canvas') {
            setCanvasContent('');
            addMessage('alert', \`Canvas cleared\`);
          }`;

const repl = `          if (call.name === 'clear_canvas') {
            setCanvasContent('');
            addMessage('alert', \`Canvas cleared\`);
          }
          if (call.name === 'play_audio') {
            playAmbience(call.args.track);
            addMessage('alert', \`Playing audio track: \${call.args.track}\`);
          }`;

// Let's replace the second one
let count = 0;
code = code.replace(new RegExp(target.replace(/[.*+?^$\{key\}()|[\\]\\\\]/g, '\\\\$&'), 'g'), repl);

fs.writeFileSync('src/components/AIVoice.tsx', code);
