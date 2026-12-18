import { useState } from 'react';
import { motion } from 'motion/react';
import { ChevronRight, Terminal, UserCheck } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { playSound } from '../utils/audio';

export function Onboarding() {
  const { completeOnboarding } = useGame();
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');

  const nextStep = () => {
    playSound('click');
    if (step === 2) {
      completeOnboarding(name);
    } else {
      setStep(prev => prev + 1);
    }
  };

  return (
    <div className="h-full flex flex-col justify-center items-center p-6 text-center space-y-6 relative bg-[#07090E] font-mono text-[#D7E2EE]">
      <motion.div
        key={step}
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 1.05 }}
        className="w-full flex flex-col items-center z-10 max-w-sm bg-[#0B1018] p-6 md:p-8 rounded-sm border border-[rgba(0,217,255,0.25)] shadow-[0_0_40px_rgba(0,217,255,0.06)]"
      >
        <div className="w-16 h-16 rounded-sm bg-[#0E151E] border border-[rgba(0,217,255,0.3)] flex items-center justify-center mb-4 text-[#00D9FF] shadow-[0_0_15px_rgba(0,217,255,0.15)]">
          {step === 0 ? (
            <Terminal className="w-8 h-8 animate-pulse" />
          ) : (
            <UserCheck className="w-8 h-8" />
          )}
        </div>

        {step === 0 && (
          <>
            <div className="flex items-center gap-1.5 mb-1">
              <span className="w-1.5 h-1.5 rounded-full bg-[#00D9FF] animate-pulse" />
              <span className="text-[10px] text-[#00D9FF] uppercase tracking-widest font-bold">
                CORE PROTOCOLS LOADED
              </span>
            </div>
            <h1 className="text-lg font-bold text-[#D7E2EE] tracking-wider uppercase mb-2">
              COMMAND OS ONLINE
            </h1>
            <p className="text-xs text-[#8292A6] max-w-[260px] leading-relaxed font-sans">
              Welcome to your personal AI Operating System & Tactical Productivity Mission Control.
            </p>
          </>
        )}
        
        {step === 1 && (
          <>
            <div className="flex items-center gap-1.5 mb-1">
              <span className="w-1.5 h-1.5 rounded-full bg-[#00D9FF]" />
              <span className="text-[10px] text-[#00D9FF] uppercase tracking-widest font-bold">
                OPERATIONAL CAPABILITIES
              </span>
            </div>
            <h1 className="text-lg font-bold text-[#D7E2EE] tracking-wider uppercase mb-2">
              DYNAMIC TIMELINES
            </h1>
            <p className="text-xs text-[#8292A6] max-w-[260px] leading-relaxed font-sans">
              Schedule routines, track daily objectives, analyze telemetry, and execute AI directives.
            </p>
          </>
        )}
        
        {step === 2 && (
          <>
            <div className="flex items-center gap-1.5 mb-1">
              <span className="w-1.5 h-1.5 rounded-full bg-[#00D9FF]" />
              <span className="text-[10px] text-[#00D9FF] uppercase tracking-widest font-bold">
                OPERATOR CREDENTIALS
              </span>
            </div>
            <h1 className="text-lg font-bold text-[#D7E2EE] tracking-wider uppercase mb-2">
              IDENTIFY OPERATIVE
            </h1>
            <p className="text-xs text-[#8292A6] mb-4">
              Enter your designated callsign or name:
            </p>
            <input 
              type="text" 
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="OPERATIVE NAME"
              className="w-full bg-[#07090E] border border-[rgba(0,217,255,0.3)] rounded-sm px-4 py-2.5 text-center text-[#D7E2EE] font-bold tracking-wider focus:outline-none focus:border-[#00D9FF] text-xs uppercase"
            />
          </>
        )}

        <button 
          onClick={nextStep}
          className="w-full mt-6 py-3 rounded-sm bg-[#00D9FF] hover:bg-[#00B8D9] active:scale-[0.98] text-[#07090E] font-bold text-xs tracking-wider uppercase transition-all shadow-[0_0_15px_rgba(0,217,255,0.3)] flex items-center justify-center gap-2"
        >
          <span>{step === 2 ? 'ENGAGE SYSTEM' : 'PROCEED'}</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </motion.div>
    </div>
  );
}
