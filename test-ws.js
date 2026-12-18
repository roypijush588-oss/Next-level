const WebSocket = require('ws');
const ws = new WebSocket('ws://localhost:3000/api/live');
ws.on('open', () => {
  console.log("Connected");
  ws.send(JSON.stringify({ text: "Write a short poem about the moon into the text canvas." }));
});
ws.on('message', (data) => {
  const msg = JSON.parse(data.toString());
  if (msg.functionCalls) console.log("GOT FUNCTION CALLS:", JSON.stringify(msg.functionCalls));
  if (msg.text) console.log("TEXT:", msg.text);
  if (msg.audio) console.log("AUDIO RECEIVED");
});
ws.on('error', console.error);
ws.on('close', () => console.log("Closed"));
