import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Mission } from '../types';
import { Loader2, ShieldAlert, CheckCircle2 } from 'lucide-react';

export function VerificationModal({ 
  mission, 
  onClose, 
  onVerify 
}: { 
  mission: Mission | null, 
  onClose: () => void, 
  onVerify: (data: { notes?: string, durationMins: number, isSuspicious: boolean }) => void 
}) {
  const [notes, setNotes] = useState('');
  const [durationMins, setDurationMins] = useState(15);
  const [isVerifying, setIsVerifying] = useState(false);

  useEffect(() => {
    if (mission) {
      setNotes('');
      setDurationMins(15);
      setIsVerifying(false);
    }
  }, [mission]);

  if (!mission) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsVerifying(true);
    
    setTimeout(() => {
      // Basic heuristic for suspicious completion
      const timeSinceCreation = mission.createdAt ? Date.now() - mission.createdAt : Infinity;
      const createdMinsAgo = timeSinceCreation / (1000 * 60);
      
      let isSuspicious = false;
      if (mission.createdAt && createdMinsAgo < 2) {
         // Completed too fast
         isSuspicious = true;
      }
      
      onVerify({ notes, durationMins, isSuspicious });
      setIsVerifying(false);
    }, 1500); // Simulate AI verification delay
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="bg-[#0A0A0E] border-2 border-cyan-500/50 rounded-lg p-6 max-w-md w-full shadow-[0_0_50px_rgba(6,182,212,0.15)] relative overflow-hidden"
        >
          {/* Scanning line effect */}
          {isVerifying && (
            <motion.div 
              initial={{ top: '-10%' }}
              animate={{ top: '110%' }}
              transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
              className="absolute left-0 right-0 h-1 bg-cyan-400 border-t border-cyan-200/50 shadow-[0_0_20px_rgba(6,182,212,1)] z-50 opacity-50"
            />
          )}

          <div className="mb-4 flex items-center gap-2 text-cyan-400 border-b border-cyan-500/30 pb-2">
            <ShieldAlert className="w-5 h-5" />
            <h2 className="text-xl font-mono uppercase tracking-widest font-bold">System Verification</h2>
          </div>
          
          <div className="text-slate-300 text-sm mb-6">
            <p>Mission: <span className="text-cyan-300 font-bold">{mission.title}</span></p>
            <p className="text-slate-500 mt-1">The System requires valid proof of completion to process XP and allocate stats. False reporting will result in a Trust Score penalty.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-mono text-cyan-500 mb-1 uppercase tracking-wider">Session Duration (minutes)</label>
              <input 
                type="number" 
                min="1"
                required
                value={durationMins}
                onChange={(e) => setDurationMins(parseInt(e.target.value) || 0)}
                className="w-full bg-[#13151f] border border-cyan-500/30 rounded p-2 text-cyan-100 placeholder-slate-600 focus:outline-none focus:border-cyan-400 transition-colors font-mono"
              />
            </div>
            
            <div>
              <label className="block text-xs font-mono text-cyan-500 mb-1 uppercase tracking-wider">Completion Log (Optional)</label>
              <textarea 
                rows={3}
                placeholder="Detail what was accomplished..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full bg-[#13151f] border border-cyan-500/30 rounded p-2 text-cyan-100 placeholder-slate-600 focus:outline-none focus:border-cyan-400 transition-colors font-mono resize-none text-sm"
              />
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-cyan-500/20">
              <button 
                type="button" 
                onClick={onClose}
                disabled={isVerifying}
                className="px-4 py-2 font-mono text-slate-400 hover:text-slate-200 transition-colors"
              >
                Abort
              </button>
              <button 
                type="submit" 
                disabled={isVerifying}
                className="px-4 py-2 bg-cyan-500/20 border border-cyan-500/50 text-cyan-400 rounded font-mono hover:bg-cyan-500 hover:text-black hover:shadow-[0_0_20px_rgba(6,182,212,0.4)] transition-all flex items-center justify-center min-w-[140px]"
              >
                {isVerifying ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Verifying...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4 mr-2" /> Validate
                  </>
                )}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
