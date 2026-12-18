const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');
code = code.replace(
  "      case 'chat':",
  "      case 'chat_history':\n        return <ChatHistory onBack={() => handleNavigate('ai')} onOpenChat={(id, opts) => handleNavigate('chat', opts)} />;\n      case 'chat':"
);
code = code.replace(
  "const hideNavScreens = ['mission_details', 'routine', 'memory', 'notes', 'chat', 'voice', 'mastery', 'mistakes', 'quiz_hub', 'diagram_studio'];",
  "const hideNavScreens = ['mission_details', 'routine', 'memory', 'notes', 'chat', 'chat_history', 'voice', 'mastery', 'mistakes', 'quiz_hub', 'diagram_studio'];"
);
fs.writeFileSync('src/App.tsx', code);
