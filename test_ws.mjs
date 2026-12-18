import WebSocket from 'ws';
const ws = new WebSocket('ws://localhost:3000/api/live');
ws.on('open', () => {
    console.log('Connected!');
    // Send silence
    const silence = new Float32Array(4096);
    const buffer = new ArrayBuffer(silence.length * 2);
    const view = new DataView(buffer);
    for (let i = 0; i < silence.length; i++) {
        let s = Math.max(-1, Math.min(1, silence[i]));
        view.setInt16(i * 2, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
    }
    let binary = '';
    const bytes = new Uint8Array(buffer);
    for (let i = 0; i < bytes.byteLength; i++) {
        binary += String.fromCharCode(bytes[i]);
    }
    const base64 = btoa(binary);
    ws.send(JSON.stringify({ audio: base64 }));
});
ws.on('error', (err) => console.log('Error:', err.message));
ws.on('close', (code, reason) => console.log('Closed:', code, reason.toString()));
ws.on('message', (data) => console.log('Message:', data.toString().substring(0, 100)));
setTimeout(() => {
    console.log('Timeout reached');
    ws.close();
}, 5000);
