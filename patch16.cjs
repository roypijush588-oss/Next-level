const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

code = code.replace(
  /session\.sendRealtimeInput\(\{ audio: \{ data: msg\.audio, mimeType: "audio\/pcm;rate=16000" \} \}\);/g,
  'session.sendRealtimeInput([{ data: msg.audio, mimeType: "audio/pcm;rate=16000" }]);'
);
code = code.replace(
  /session\.sendRealtimeInput\(\{ video: \{ data: msg\.video, mimeType: "image\/jpeg" \} \}\);/g,
  'session.sendRealtimeInput([{ data: msg.video, mimeType: "image/jpeg" }]);'
);

fs.writeFileSync('server.ts', code);
