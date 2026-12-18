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

const index = code.lastIndexOf(target);
if (index !== -1) {
    code = code.substring(0, index) + repl + code.substring(index + target.length);
    fs.writeFileSync('src/components/AIVoice.tsx', code);
    console.log("Patched!");
} else {
    console.log("Not found.");
}
