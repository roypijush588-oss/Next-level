import React from 'react';
import { useAuth } from '../context/AuthContext';
import { motion } from 'motion/react';
import { ShieldCheck, ArrowRight, Terminal } from 'lucide-react';

export const LoginScreen = () => {
  const { signIn, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-full w-full bg-[#07090E] text-[#00D9FF] font-mono space-y-3">
        <div className="w-10 h-10 border-2 border-t-[#00D9FF] border-r-transparent border-b-[#00B8D9] border-l-transparent rounded-full animate-spin" />
        <span className="text-xs uppercase tracking-widest">[ AUTHENTICATING INITIAL PROTOCOLS ]</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center h-full w-full bg-[#07090E] p-6 text-center font-mono text-[#D7E2EE]">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="max-w-sm w-full space-y-6 bg-[#0B1018] p-6 md:p-8 rounded-sm border border-[rgba(0,217,255,0.25)] shadow-[0_0_40px_rgba(0,217,255,0.06)]"
      >
        <div className="flex flex-col items-center">
          <div className="w-14 h-14 rounded-sm bg-[#0E151E] border border-[rgba(0,217,255,0.3)] flex items-center justify-center mb-3 shadow-[0_0_15px_rgba(0,217,255,0.15)] text-[#00D9FF]">
            <Terminal className="w-7 h-7" />
          </div>
          <div className="flex items-center gap-1.5 mb-1">
            <span className="w-1.5 h-1.5 rounded-full bg-[#00D9FF] animate-pulse" />
            <span className="text-[10px] text-[#00D9FF] font-bold tracking-widest uppercase">
              OPERATING SYSTEM
            </span>
          </div>
          <h1 className="text-lg font-bold text-[#D7E2EE] tracking-wider uppercase">
            AI COMMAND CENTER
          </h1>
          <p className="text-[#8292A6] text-xs mt-1 max-w-[260px] leading-relaxed font-sans">
            Personal tactical productivity, dynamic missions, and omni-tutor intelligence.
          </p>
        </div>

        <button
          onClick={signIn}
          className="w-full flex items-center justify-center gap-3 px-5 py-3.5 rounded-sm bg-[#00D9FF] hover:bg-[#00B8D9] active:scale-[0.98] text-[#07090E] font-bold text-xs tracking-wider uppercase transition-all shadow-[0_0_15px_rgba(0,217,255,0.3)]"
        >
          <ShieldCheck className="w-4 h-4" />
          <span>AUTHENTICATE VIA GOOGLE</span>
          <ArrowRight className="w-4 h-4 ml-auto" />
        </button>
      </motion.div>
    </div>
  );
};
