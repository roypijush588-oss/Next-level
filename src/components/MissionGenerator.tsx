import { useState } from 'react';
import { ChevronLeft, Loader2, Target, Clock, Calendar, Zap, AlertCircle } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { motion } from 'motion/react';
import { playSound } from '../utils/audio';

export function MissionGenerator({ onBack, onGenerate }: { onBack: () => void, onGenerate: () => void }) {
  const { addGeneratedMissions } = useGame();
  
  const [goal, setGoal] = useState('');
  const [day, setDay] = useState(() => new Date().toLocaleDateString('en-US', { weekday: 'long' }));
  const [blockedTime, setBlockedTime] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState('');

  const handleGenerate = async () => {
    if (!goal) {
      setError('Please specify a core objective.');
      return;
    }
    
    setIsProcessing(true);
    setError('');
    
    try {
      const response = await fetch('/api/generate-missions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          goal,
          day,
          blockedTime
        })
      });
      
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        const text = await response.text();
        throw new Error(`Server error (${response.status}): ${text.substring(0, 100)}`);
      }
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate missions');
      }
      
      if (!data.success) {
        throw new Error(data.error || 'Mission planning failed');
      }
      
      if (day.includes('Every Day')) {
        const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        for (let i = 0; i < 14; i++) {
          const d = new Date();
          d.setDate(d.getDate() + i);
          const dateString = new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().split("T")[0];
          const dayName = daysOfWeek[d.getDay()];
          
          const dailyMissions = data.missions.filter((m: any) => 
            !m.dayOfWeek || m.dayOfWeek === 'Every Day' || m.dayOfWeek === dayName
          );
          
          if (dailyMissions.length > 0) {
            addGeneratedMissions(dailyMissions, dateString);
          }
        }
      } else {
        const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        const targetDayIndex = daysOfWeek.indexOf(day);
        const today = new Date();
        let daysToAdd = targetDayIndex - today.getDay();
        if (daysToAdd < 0) {
          daysToAdd += 7;
        }
        const targetDate = new Date();
        targetDate.setDate(today.getDate() + daysToAdd);
        
        addGeneratedMissions(data.missions, new Date(targetDate.getTime() - targetDate.getTimezoneOffset() * 60000).toISOString().split("T")[0]);
      }
      
      playSound('complete');
      onGenerate();
      
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to process request.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="h-full flex flex-col p-4 md:p-6 space-y-5 bg-[#07090E] text-[#D7E2EE] font-mono">
      {/* Header Bar */}
      <div className="flex items-center gap-3 border-b border-[rgba(0,217,255,0.15)] pb-3">
        <button 
          onClick={onBack} 
          className="w-8 h-8 rounded-sm bg-[#0B1018] border border-[rgba(0,217,255,0.2)] flex justify-center items-center hover:border-[rgba(0,217,255,0.5)] hover:text-[#00D9FF] text-[#8292A6] transition-colors shrink-0"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <div>
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#00D9FF]" />
            <p className="text-[9px] font-bold tracking-widest text-[#00D9FF] uppercase">AI ENGINE</p>
          </div>
          <h1 className="text-sm font-bold tracking-wider text-[#D7E2EE] uppercase">TACTICAL ROUTINE PLANNER</h1>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto space-y-4 hide-scrollbar pb-20">
        <div className="bg-[#0B1018] rounded-sm p-4 md:p-5 border border-[rgba(0,217,255,0.18)] shadow-[0_0_20px_rgba(0,217,255,0.03)] space-y-3.5">
          
          <div>
            <label className="text-[10px] font-bold text-[#00D9FF] tracking-widest flex items-center gap-1.5 mb-1.5 uppercase">
              <Target className="w-3.5 h-3.5" /> PRIMARY DIRECTIVE / GOAL
            </label>
            <input 
              type="text" 
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              placeholder="e.g. Master Optics & Mechanics, Board Exam Preparation"
              className="w-full bg-[#07090E] border border-[rgba(0,217,255,0.2)] rounded-sm p-2.5 text-xs text-[#D7E2EE] placeholder:text-[#536174] focus:outline-none focus:border-[#00D9FF] transition-colors"
            />
          </div>

          <div>
            <label className="text-[10px] font-bold text-[#00D9FF] tracking-widest flex items-center gap-1.5 mb-1.5 uppercase">
              <Calendar className="w-3.5 h-3.5" /> RECURRENCE & TIMEFRAME
            </label>
            <select
              value={day}
              onChange={(e) => setDay(e.target.value)}
              className="w-full bg-[#07090E] border border-[rgba(0,217,255,0.2)] rounded-sm p-2.5 text-xs text-[#D7E2EE] focus:outline-none focus:border-[#00D9FF]"
            >
              {['Every Day (Full Week)', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map(d => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-[10px] font-bold text-[#00D9FF] tracking-widest flex items-center gap-1.5 mb-1.5 uppercase">
              <Clock className="w-3.5 h-3.5" /> UNAVAILABLE / BLOCKED TIME CONSTRAINTS
            </label>
            <textarea 
              value={blockedTime}
              onChange={(e) => setBlockedTime(e.target.value)}
              placeholder="e.g. 01:00 PM to 03:00 PM private tuition, 08:00 AM to 02:00 PM school"
              rows={3}
              className="w-full bg-[#07090E] border border-[rgba(0,217,255,0.2)] rounded-sm p-2.5 text-xs text-[#D7E2EE] placeholder:text-[#536174] focus:outline-none focus:border-[#00D9FF] resize-none font-mono"
            />
          </div>
          
        </div>

        {error && (
          <div className="flex items-center gap-2 text-rose-400 text-xs bg-rose-950/20 p-3 rounded-sm border border-rose-500/30">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <button 
          onClick={handleGenerate}
          disabled={isProcessing}
          className="w-full py-3.5 rounded-sm bg-[#00D9FF] text-[#07090E] font-bold tracking-widest text-xs shadow-[0_0_15px_rgba(0,217,255,0.3)] hover:bg-[#00B8D9] transition-all disabled:opacity-50 flex justify-center items-center gap-2 uppercase"
        >
          {isProcessing ? (
            <><Loader2 className="w-4 h-4 animate-spin" /> SYNTHESIZING MISSIONS...</>
          ) : (
            <><Zap className="w-4 h-4 fill-current" /> GENERATE OPTIMIZED ROUTINE</>
          )}
        </button>
      </div>
    </div>
  );
}
