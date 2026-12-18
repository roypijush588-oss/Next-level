const fs = require('fs');
let code = fs.readFileSync('src/components/Home.tsx', 'utf8');

const importRegex = /FlaskConical/;
if (!importRegex.test(code)) {
    code = code.replace(/import \{/, "import { FlaskConical,");
    fs.writeFileSync('src/components/Home.tsx', code);
}
