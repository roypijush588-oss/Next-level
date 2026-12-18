const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

// I might have messed up the regex for persistent voice component
// Let's rewrite App.tsx to ensure it's clean
