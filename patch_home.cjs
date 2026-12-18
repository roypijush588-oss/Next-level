const fs = require('fs');
let code = fs.readFileSync('src/components/Home.tsx', 'utf8');

const sandboxButton = `            <button
              onClick={() => onNavigate?.('physics_sandbox')}
              className="panel-glass p-4 text-left transition-all group flex items-center justify-between hover:border-blue-200 hover:shadow-md"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-500 group-hover:bg-blue-100 transition-colors">
                  <FlaskConical className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-sm font-bold text-slate-800 block">Interactive Labs</span>
                  <span className="text-xs text-slate-500 mt-0.5 block">Physics & Math simulations</span>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-blue-500 transition-colors" />
            </button>

`;

const targetStr = `            <button
              onClick={() => onNavigate?.('chat')}
              className="panel-glass p-4 text-left transition-all group flex items-center justify-between hover:border-purple-200 hover:shadow-md"`;

if (code.includes(targetStr)) {
  code = code.replace(targetStr, sandboxButton + targetStr);
} else {
  console.log("Could not find target string to inject Physics Sandbox button");
}

fs.writeFileSync('src/components/Home.tsx', code);
