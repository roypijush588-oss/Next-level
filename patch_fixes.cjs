const fs = require('fs');

let app = fs.readFileSync('src/App.tsx', 'utf8');
app = app.replace("import { Onboarding }\nimport { PhysicsSandbox } from './components/Onboarding';", "import { Onboarding } from './components/Onboarding';\nimport { PhysicsSandbox } from './components/PhysicsSandbox';");
fs.writeFileSync('src/App.tsx', app);

let sandbox = fs.readFileSync('src/components/PhysicsSandbox.tsx', 'utf8');
sandbox = sandbox.replace(/Newton\\\\'s/g, "Newton's");
sandbox = sandbox.replace(/Newton\\'s/g, "Newton's");
sandbox = sandbox.replace(/Ohm\\\\'s/g, "Ohm's");
sandbox = sandbox.replace(/Ohm\\'s/g, "Ohm's");
sandbox = sandbox.replace(/Faraday\\\\'s/g, "Faraday's");
sandbox = sandbox.replace(/Faraday\\'s/g, "Faraday's");
fs.writeFileSync('src/components/PhysicsSandbox.tsx', sandbox);
