import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AlertCircle, Zap } from 'lucide-react';
import { cn } from '../lib/utils';

interface SysMsg {
  id: number;
  type: 'level_up' | 'warning' | 'alert' | 'reward';
  text: string;
}

let msgId = 0;

export function useSystemMessages() {
  const [messages, setMessages] = useState<SysMsg[]>([]);

  const addMessage = (type: SysMsg['type'], text: string) => {
    const id = ++msgId;
    setMessages(prev => [...prev, { id, type, text }]);
    setTimeout(() => {
      setMessages(prev => prev.filter(m => m.id !== id));
    }, 5000);
  };

  return { messages, addMessage };
}

export function SystemMessageOverlay({ messages }: { messages: SysMsg[] }) {
  return (
    <div className="fixed top-8 left-1/2 -translate-x-1/2 z-50 flex flex-col gap-3 pointer-events-none w-full max-w-lg px-4">
      <AnimatePresence>
        {messages.map(msg => (
          <motion.div
            key={msg.id}
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className={cn(
              "w-full p-4 rounded-xl backdrop-blur-md border shadow-2xl flex items-start gap-3",
              msg.type === 'warning' ? "bg-red-500/20 border-red-500/50 text-red-100" :
              msg.type === 'level_up' ? "bg-cyan-500/20 border-cyan-500/50 text-cyan-100" :
              msg.type === 'reward' ? "bg-indigo-500/20 border-indigo-500/50 text-indigo-100" :
               "bg-slate-800/80 border-slate-500/50 text-slate-200"
            )}
          >
            <div className="mt-0.5">
              {msg.type === 'warning' && <AlertCircle className="w-5 h-5 text-red-400" />}
              {msg.type === 'level_up' && <Zap className="w-5 h-5 text-cyan-400 animate-pulse" />}
              {msg.type === 'reward' && <Zap className="w-5 h-5 text-indigo-400" />}
              {msg.type === 'alert' && <AlertCircle className="w-5 h-5 text-cyan-400" />}
            </div>
            <div className="flex-1 font-mono uppercase tracking-wide">
              <span className="font-bold opacity-75 mr-2">
                [{msg.type === 'level_up' ? 'LEVEL UP' : msg.type === 'warning' ? 'SYSTEM WARNING' : 'SYSTEM ALERT'}]
              </span>
              {msg.text}
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
