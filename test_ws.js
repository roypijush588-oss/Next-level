const WebSocket = require('ws');
const ws = new WebSocket('ws://localhost:3000/api/live');
ws.on('open', () => console.log('Connected!'));
ws.on('error', (err) => console.log('Error:', err.message));
ws.on('close', (code, reason) => console.log('Closed:', code, reason.toString()));
