const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const importRegex = /import \{ PhysicsSandbox \}.*?from '.*?';/s;
if (!importRegex.test(code)) {
    code = code.replace(/import \{ Onboarding \} from '\.\/components\/Onboarding';/, "import { Onboarding } from './components/Onboarding';\nimport { PhysicsSandbox } from './components/PhysicsSandbox';");
}


code = code.replace(
  /case 'profile':\n        return <Profile \/>;/s,
  "case 'profile':\n        return <Profile \/>;\n      case 'physics_sandbox':\n        return <PhysicsSandbox onBack={() => handleNavigate('home')} />;"
);

code = code.replace(
  /const hideNavScreens = \['mission_details', /s,
  "const hideNavScreens = ['physics_sandbox', 'mission_details', "
);

fs.writeFileSync('src/App.tsx', code);
