const fs = require('fs');
let code = fs.readFileSync('src/components/AISystem.tsx', 'utf8');
code = code.replace(
  "          {/* Notifications Button */}",
  "          {/* Chat History Button */}\n          <button \n            onClick={() => { playSound('navigate'); onNavigate('chat_history'); }}\n            className=\"w-10 h-10 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200/80 transition-all flex items-center justify-center mr-1\"\n            title=\"Chat History\"\n          >\n            <Clock className=\"w-4 h-4 text-slate-600\" />\n          </button>\n          {/* Notifications Button */}"
);
fs.writeFileSync('src/components/AISystem.tsx', code);
