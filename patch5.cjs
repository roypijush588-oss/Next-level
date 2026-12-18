const fs = require('fs');
let code = fs.readFileSync('src/components/ChatHistory.tsx', 'utf8');
code = code.replace(
  "function ChatCard({ \n  chat, \n  onTogglePin, \n  onDelete, \n  onOpen,\n  isMenuOpen,\n  setMenuOpen\n}: { \n  chat: ChatSession, \n  onTogglePin: (id: string) => void, \n  onDelete: (id: string) => void,\n  onOpen: () => void,\n  isMenuOpen: boolean,\n  setMenuOpen: (isOpen: boolean) => void\n}) {",
  "interface ChatCardProps {\n  chat: ChatSession;\n  onTogglePin: (id: string) => void;\n  onDelete: (id: string) => void;\n  onOpen: () => void;\n  isMenuOpen: boolean;\n  setMenuOpen: (isOpen: boolean) => void;\n}\n\nconst ChatCard: React.FC<ChatCardProps> = ({ \n  chat, \n  onTogglePin, \n  onDelete, \n  onOpen,\n  isMenuOpen,\n  setMenuOpen\n}) => {"
);
fs.writeFileSync('src/components/ChatHistory.tsx', code);
