const fs = require('fs');
let code = fs.readFileSync('src/components/AIOmniChat.tsx', 'utf8');

// Rename component
code = code.replace(/export function AIVoice\(/g, 'export function AIOmniChat(');

// Add to useGame
code = code.replace(
  /allocateStat, notes/,
  'allocateStat, notes, chatMessages, addChatMessage, clearChatHistory'
);

// Initialize messages state from chatMessages
code = code.replace(
  /const \[messages, setMessages\] = useState<Message\[\]>\(\[\]\);/,
  `const [messages, setMessages] = useState<Message[]>([]);
  
  // Sync initial history
  useEffect(() => {
    if (messages.length === 0 && chatMessages && chatMessages.length > 0) {
      setMessages(chatMessages.map(m => ({
        role: m.sender === 'ai' ? 'model' : 'user',
        text: m.text,
        file: m.file,
        diagram: m.diagramData,
        flashcards: m.flashcards,
        stepByStep: m.stepByStep,
        cheatsheet: m.cheatsheet,
        focusTimer: m.focusTimer,
        isLiveStream: false
      })));
    }
  }, [chatMessages]);`
);

// We need to save completed messages to addChatMessage.
// For text fetch:
code = code.replace(
  /const newMessages = \[\.\.\.messages, userMessage\];\s*setMessages\(newMessages\);/,
  `const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    addChatMessage({
      id: Date.now(),
      sender: 'user',
      text: userMessage.text,
      file: userMessage.file
    });`
);

code = code.replace(
  /const finalMessages = \[\.\.\.newMessages, aiMessage\];\s*setMessages\(finalMessages\);/,
  `const finalMessages = [...newMessages, aiMessage];
        setMessages(finalMessages);
        addChatMessage({
          id: Date.now(),
          sender: 'ai',
          text: aiMessage.text,
          diagramData: aiMessage.diagram,
          flashcards: aiMessage.flashcards,
          stepByStep: aiMessage.stepByStep,
          cheatsheet: aiMessage.cheatsheet,
          focusTimer: aiMessage.focusTimer,
          actions: aiMessage.actions
        });`
);

// For websocket turn complete
code = code.replace(
  /if \(serverContent\.turnComplete\) \{/,
  `if (serverContent.turnComplete) {
                // Save to Firestore
                setMessages(prev => {
                  const last = prev[prev.length - 1];
                  if (last && last.role === 'model' && last.isLiveStream) {
                     // We don't want to trigger this multiple times per turn, but Live API might send it.
                     // A simple way to avoid spam is to save only if it's the final complete text.
                     addChatMessage({
                       id: Date.now(),
                       sender: 'ai',
                       text: last.text
                     });
                     // Remove isLiveStream flag
                     return [...prev.slice(0, -1), { ...last, isLiveStream: false }];
                  }
                  return prev;
                });`
);

// Voice terminal header to Omni Chat
code = code.replace(/Voice Terminal/g, 'Omni Chat');

fs.writeFileSync('src/components/AIOmniChat.tsx', code);
