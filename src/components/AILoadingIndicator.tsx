import React, { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const phases = [
  "Scanning task context...",
  "Analyzing documents...",
  "Synthesizing parameters...",
  "Generating action plan...",
  "Finalizing routines..."
];

export function AILoadingIndicator() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % phases.length);
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex items-center gap-3 w-56 sm:w-64 overflow-hidden font-mono">
      <Loader2 className="w-4 h-4 animate-spin text-[#00D9FF] shrink-0" />
      <div className="relative h-5 flex-1 w-full">
        <AnimatePresence mode="wait">
          <motion.span
            key={index}
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            transition={{ duration: 0.2 }}
            className="absolute left-0 top-0 text-xs font-mono uppercase tracking-widest text-[#00D9FF] whitespace-nowrap"
          >
            {phases[index]}
          </motion.span>
        </AnimatePresence>
      </div>
    </div>
  );
}
