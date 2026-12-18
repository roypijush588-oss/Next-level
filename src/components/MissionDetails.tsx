import { useState, useEffect, useRef } from 'react';
import { 
  ChevronLeft, Trophy, CheckCircle2, Book, Dumbbell, Activity, Droplet, 
  User, Play, Pause, AlertTriangle, Trash2, Clock, Zap, Plus, Sparkles
} from 'lucide-react';
import { useGame, Mission } from '../context/GameContext';
import { motion, AnimatePresence } from 'motion/react';
import { playSound } from '../utils/audio';

const icons: Record<string, any> = {
  'book': Book,
  'dumbbell': Dumbbell,
  'book-open': Book,
  'droplet': Droplet,
  'user': User,
  'activity': Activity,
  'clock': Clock
};

export function MissionDetails({ id, onBack }: { id: number | string, onBack: () => void }) {
  const { missions, startMission, completeMission, updateMissionProgress, deleteMission, updateMission, toggleMissionStep } = useGame();
  
  const mission = missions.find(m => String(m.id) === String(id));
  
  const [localCompleted, setLocalCompleted] = useState(false);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [showRewardAnimation, setShowRewardAnimation] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const durationMinutes = Number(mission?.durationMinutes) || (mission?.duration ? parseInt(mission.duration) : 30) || 30;
  const totalSeconds = Math.max(60, durationMinutes * 60);
  const [currentTimeSpent, setCurrentTimeSpent] = useState<number>(mission?.timeSpent || 0);
  const timeSpentRef = useRef(mission?.timeSpent || 0);

  useEffect(() => {
    if (mission && !isTimerRunning) {
      timeSpentRef.current = mission.timeSpent || 0;
      setCurrentTimeSpent(mission.timeSpent || 0);
    }
  }, [mission?.id, mission?.timeSpent, isTimerRunning]);

  useEffect(() => {
    let timer: any = null;
    if (isTimerRunning && mission && mission.status !== 'completed' && !localCompleted) {
      timer = setInterval(() => {
        timeSpentRef.current += 1;
        const next = timeSpentRef.current;
        setCurrentTimeSpent(next);
        const progress = Math.min((next / totalSeconds) * 100, 100);
        updateMissionProgress(mission.id, next, progress);
        if (next >= totalSeconds) {
          setIsTimerRunning(false);
        }
      }, 1000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [isTimerRunning, mission?.id, totalSeconds, localCompleted, updateMissionProgress]);

  if (!mission) {
    return (
      <div className="h-full flex flex-col p-6 space-y-4 items-center justify-center text-center bg-[#07090E] text-[#D7E2EE] font-mono">
        <div className="w-14 h-14 rounded-sm bg-[#0B1018] border border-[rgba(0,217,255,0.25)] flex items-center justify-center text-[#536174]">
          <Activity className="w-6 h-6 text-[#00D9FF]" />
        </div>
        <h2 className="text-base font-bold text-[#D7E2EE] tracking-wider uppercase">OBJECTIVE NOT LOCATED</h2>
        <p className="text-xs text-[#8292A6] max-w-xs">
          This objective was purged, completed, or cannot be accessed.
        </p>
        <button 
          onClick={onBack}
          className="px-4 py-2 rounded-sm bg-[#0E151E] border border-[rgba(0,217,255,0.4)] text-[#00D9FF] font-bold tracking-widest text-xs hover:bg-[rgba(0,217,255,0.1)] transition-all"
        >
          RETURN TO PLANNER
        </button>
      </div>
    );
  }

  const isCompleted = mission.status === 'completed' || localCompleted;
  const isActive = mission.status === 'active' || isTimerRunning;
  const isPenalty = mission.type === 'penalty' || mission.difficulty === 'Penalty';
  const isHidden = mission.type === 'hidden';
  const Icon = icons[mission.icon] || Activity;

  const remainingSeconds = Math.max(0, totalSeconds - currentTimeSpent);

  const formatTime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = Math.floor(seconds % 60);
    if (hrs > 0) {
      return `${hrs}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    }
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleStart = () => {
    playSound('start');
    if (mission.status === 'pending') {
      startMission(mission.id);
    }
    setIsTimerRunning(true);
  };

  const handlePause = () => {
    playSound('navigate');
    setIsTimerRunning(false);
  };

  const handleAddTime = (minutes: number) => {
    playSound('click');
    const newDurationMins = durationMinutes + minutes;
    updateMission(mission.id, {
      durationMinutes: newDurationMins,
      duration: `${newDurationMins} Min`
    });
  };

  const handleComplete = () => {
    setIsTimerRunning(false);
    setLocalCompleted(true);
    setShowRewardAnimation(true);
    playSound('complete');
    
    setTimeout(() => {
      completeMission(mission.id);
      setTimeout(() => onBack(), 1600);
    }, 1000); 
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await deleteMission(mission.id);
      playSound('click');
      onBack();
    } catch (e) {
      console.error(e);
    } finally {
      setIsDeleting(false);
      setShowDeleteConfirm(false);
    }
  };

  const currentProgressPercent = Math.min(100, Math.round((currentTimeSpent / totalSeconds) * 100));

  return (
    <div className="h-full flex flex-col p-4 md:p-6 space-y-4 relative overflow-hidden bg-[#07090E] text-[#D7E2EE] font-mono">
      {/* Reward Overlay */}
      <AnimatePresence>
        {showRewardAnimation && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm"
          >
            <div className="text-center space-y-3 flex flex-col items-center p-6 border border-[rgba(0,217,255,0.4)] rounded-sm bg-[#0B1018] shadow-[0_0_50px_rgba(0,217,255,0.3)]">
              <CheckCircle2 className="w-16 h-16 text-[#00D9FF] drop-shadow-[0_0_20px_#00D9FF]" />
              <h1 className="text-2xl font-bold text-[#00D9FF] tracking-widest uppercase">
                OBJECTIVE CLEARED!
              </h1>
              <p className="text-xs text-[#8292A6] tracking-widest uppercase">SYSTEM REWARDS CREDITED</p>
              <div className="flex gap-3 text-sm font-bold mt-2">
                 <span className="px-3 py-1 rounded-sm bg-[rgba(0,217,255,0.1)] border border-[rgba(0,217,255,0.3)] text-[#00D9FF]">
                   +{mission.expReward} EXP
                 </span>
                 <span className="px-3 py-1 rounded-sm bg-[#0E151E] border border-amber-500/30 text-amber-400">
                   +{mission.goldReward} CREDITS
                 </span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {showDeleteConfirm && (
          <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xs p-4">
            <div className="bg-[#0B1018] rounded-sm p-5 border border-rose-500/40 shadow-[0_0_30px_rgba(244,63,94,0.15)] max-w-xs w-full space-y-4 text-center">
              <div className="w-10 h-10 rounded-sm bg-rose-500/10 border border-rose-500/30 text-rose-400 flex items-center justify-center mx-auto">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-[#D7E2EE] uppercase tracking-wider">
                ABANDON DIRECTIVE?
              </h3>
              <p className="text-xs text-[#8292A6] leading-relaxed">
                Permanently purge this mission from the operational schedule?
              </p>
              <div className="flex gap-2 pt-2">
                <button
                  disabled={isDeleting}
                  onClick={() => setShowDeleteConfirm(false)}
                  className="flex-1 py-2 rounded-sm border border-[rgba(0,217,255,0.2)] bg-[#07090E] text-[#8292A6] text-[10px] font-bold tracking-wider hover:text-[#D7E2EE]"
                >
                  CANCEL
                </button>
                <button
                  disabled={isDeleting}
                  onClick={handleDelete}
                  className="flex-1 py-2 rounded-sm bg-rose-600 text-white text-[10px] font-bold tracking-wider hover:bg-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.4)]"
                >
                  {isDeleting ? 'PURGING...' : 'PURGE'}
                </button>
              </div>
            </div>
          </div>
        )}
      </AnimatePresence>

      {/* Header Bar */}
      <div className="flex items-center justify-between shrink-0 border-b border-[rgba(0,217,255,0.15)] pb-3">
        <div className="flex items-center gap-3">
          <button 
            onClick={onBack} 
            className="w-8 h-8 rounded-sm bg-[#0B1018] border border-[rgba(0,217,255,0.2)] flex justify-center items-center hover:border-[rgba(0,217,255,0.5)] hover:text-[#00D9FF] text-[#8292A6] transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#00D9FF]" />
              <p className="text-[9px] font-bold tracking-widest text-[#00D9FF] uppercase">DIRECTIVE PROTOCOL</p>
            </div>
            <h1 className="text-sm font-bold tracking-wider text-[#D7E2EE] uppercase">MISSION DATA</h1>
          </div>
        </div>

        <button 
          onClick={() => setShowDeleteConfirm(true)}
          className="w-8 h-8 rounded-sm bg-[#0B1018] border border-[rgba(0,217,255,0.15)] flex justify-center items-center text-[#536174] hover:text-rose-400 hover:border-rose-500/30 transition-colors"
          title="Delete Mission"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      {/* Main Content Card */}
      <div className="bg-[#0B1018] rounded-sm p-4 md:p-5 flex flex-col flex-1 border border-[rgba(0,217,255,0.18)] shadow-[0_0_20px_rgba(0,217,255,0.03)] overflow-y-auto hide-scrollbar space-y-4">
        {/* Objective Icon & Title */}
        <div className="flex flex-col items-center text-center space-y-2">
          <div className={`w-12 h-12 rounded-sm flex justify-center items-center border transition-all ${
            isCompleted 
              ? 'bg-emerald-950/20 border-emerald-500/40 text-emerald-400' 
              : isPenalty 
              ? 'bg-rose-950/20 border-rose-500/40 text-rose-400' 
              : isActive 
              ? 'bg-[rgba(0,217,255,0.1)] border-[rgba(0,217,255,0.45)] text-[#00D9FF] shadow-[0_0_15px_rgba(0,217,255,0.2)]' 
              : 'bg-[#0E151E] border-[rgba(0,217,255,0.18)] text-[#00D9FF]'
          }`}>
             <Icon className="w-6 h-6" />
          </div>

          <h2 className={`text-base font-bold uppercase tracking-wider ${
            isCompleted ? 'text-[#8292A6] line-through' : 
            isPenalty ? 'text-rose-400' : 
            isActive ? 'text-[#00D9FF]' : 'text-[#D7E2EE]'
          }`}>
            {isHidden ? 'ENCRYPTED DIRECTIVE' : mission.title}
          </h2>

          <div className="flex flex-wrap justify-center gap-1.5 text-[9px] uppercase tracking-wider">
            <span className="text-[#00D9FF] bg-[rgba(0,217,255,0.08)] px-2 py-0.5 rounded-sm border border-[rgba(0,217,255,0.2)] font-bold">
              {isPenalty ? 'PENALTY' : isHidden ? 'UNKNOWN' : mission.category}
            </span>
            <span className="text-[#8292A6] bg-[#0E151E] px-2 py-0.5 rounded-sm border border-[rgba(0,217,255,0.12)]">
              {durationMinutes} MIN
            </span>
            {mission.startTime && (
              <span className="text-[#D7E2EE] bg-[#0E151E] px-2 py-0.5 rounded-sm border border-[rgba(0,217,255,0.2)]">
                {mission.startTime}
              </span>
            )}
            {mission.difficulty && (
              <span className="text-[#00D9FF] bg-[#0E151E] px-2 py-0.5 rounded-sm border border-[rgba(0,217,255,0.25)] font-bold">
                {mission.difficulty}
              </span>
            )}
          </div>
        </div>

        {/* Parameters & Description */}
        <div className="bg-[#0E151E] rounded-sm p-3 border border-[rgba(0,217,255,0.12)] space-y-1">
           <p className="text-[9px] font-bold tracking-widest text-[#00D9FF] uppercase">
             [ SPECIFICATION DETAILS ]
           </p>
           <p className="text-xs text-[#8292A6] leading-relaxed">
             {mission.description || 'Execute with discipline and precision.'}
           </p>
           
           {mission.source_block && (
             <div className="mt-2 pt-2 border-t border-[rgba(0,217,255,0.1)] grid grid-cols-2 gap-2 text-[10px] text-[#536174]">
               <div><span className="text-[#8292A6]">BLOCK:</span> {mission.source_block}</div>
               <div><span className="text-[#8292A6]">TIME:</span> {mission.source_time}</div>
               <div><span className="text-[#8292A6]">DAY:</span> {mission.source_day}</div>
             </div>
           )}
        </div>

        {/* Multi-Step Checklist */}
        {mission.steps && mission.steps.length > 0 && (
          <div className="bg-[#0E151E] rounded-sm p-3 border border-[rgba(0,217,255,0.15)] space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold tracking-widest text-[#00D9FF] uppercase">
                OBJECTIVE STEPS
              </span>
              <span className="text-[10px] text-[#8292A6]">
                {mission.steps.filter(s => s.completed).length} / {mission.steps.length}
              </span>
            </div>
            <div className="space-y-1.5 pt-0.5">
              {mission.steps.map((step) => (
                <button
                  key={step.id}
                  onClick={() => {
                    playSound('click');
                    toggleMissionStep(mission.id, step.id);
                  }}
                  className={`w-full flex items-center gap-2.5 p-2 rounded-sm border text-left text-xs transition-all ${
                    step.completed
                      ? 'bg-emerald-950/20 border-emerald-500/30 text-emerald-300'
                      : 'bg-[#07090E] border-[rgba(0,217,255,0.12)] text-[#8292A6] hover:border-[rgba(0,217,255,0.3)] hover:text-[#D7E2EE]'
                  }`}
                >
                  <div className={`w-3.5 h-3.5 rounded-xs border flex items-center justify-center shrink-0 ${
                    step.completed ? 'bg-emerald-500 border-emerald-500 text-[#07090E]' : 'border-[rgba(0,217,255,0.3)]'
                  }`}>
                    {step.completed && <CheckCircle2 className="w-3 h-3" />}
                  </div>
                  <span className={`flex-1 ${step.completed ? 'line-through opacity-70' : ''}`}>
                    {step.title}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Quest Rewards */}
        <div className="space-y-1.5">
          <div className="flex justify-between items-center px-0.5">
            <span className="text-[9px] tracking-widest text-[#00D9FF] font-bold uppercase">TELEMETRY REWARDS</span>
            <span className="text-[9px] text-[#536174]">UPON RESOLUTION</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="bg-[#0E151E] rounded-sm p-2.5 border border-[rgba(0,217,255,0.15)] flex items-center gap-2.5">
              <Trophy className="w-4 h-4 text-[#00D9FF]" />
              <div>
                <p className="text-[8px] text-[#536174] uppercase tracking-wider">EXP GAIN</p>
                <p className="font-bold text-xs text-[#00D9FF]">+{mission.expReward} EXP</p>
              </div>
            </div>
            <div className="bg-[#0E151E] rounded-sm p-2.5 border border-[rgba(0,217,255,0.15)] flex items-center gap-2.5">
              <Zap className="w-4 h-4 text-amber-400" />
              <div>
                <p className="text-[8px] text-[#536174] uppercase tracking-wider">CREDITS</p>
                <p className="font-bold text-xs text-amber-400">+{mission.goldReward} CREDITS</p>
              </div>
            </div>
          </div>
        </div>

        {/* Progress & Countdown Timer */}
        <div className="bg-[#0E151E] rounded-sm p-3.5 border border-[rgba(0,217,255,0.18)] space-y-2.5">
          <div className="flex justify-between items-center text-[10px]">
            <span className="text-[#8292A6] font-bold uppercase tracking-wider">PROGRESS</span>
            <span className="text-[#00D9FF] font-bold">{currentProgressPercent}%</span>
          </div>
          
          <div className="w-full h-1.5 bg-[#07090E] rounded-full overflow-hidden border border-[rgba(0,217,255,0.15)]">
            <motion.div 
              className={`h-full ${
                isCompleted ? 'bg-emerald-400' : 'bg-gradient-to-r from-[#00B8D9] to-[#00D9FF] shadow-[0_0_8px_#00D9FF]'
              }`}
              style={{ width: `${currentProgressPercent}%` }}
            />
          </div>

          {/* Active Timer Visual */}
          <div className="flex items-center justify-between pt-1">
            <div>
              <p className="text-[9px] text-[#536174] tracking-widest uppercase">REMAINING TIME</p>
              <p className="text-xl font-bold text-[#D7E2EE] tabular-nums tracking-widest mt-0.5">
                {formatTime(remainingSeconds)}
              </p>
            </div>

            {!isCompleted && (
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => handleAddTime(5)}
                  className="px-2 py-1 rounded-sm bg-[#07090E] hover:bg-[#0E151E] border border-[rgba(0,217,255,0.25)] text-[#00D9FF] text-[10px] font-bold transition-colors"
                >
                  +5M
                </button>
                <button
                  onClick={() => handleAddTime(15)}
                  className="px-2 py-1 rounded-sm bg-[#07090E] hover:bg-[#0E151E] border border-[rgba(0,217,255,0.25)] text-[#00D9FF] text-[10px] font-bold transition-colors"
                >
                  +15M
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Directive Advice */}
        {mission.aiTips && (
          <div className="p-3 rounded-sm bg-[rgba(0,217,255,0.05)] border border-[rgba(0,217,255,0.2)]">
             <div className="flex gap-2 items-center mb-1">
                <Sparkles className="w-3.5 h-3.5 text-[#00D9FF]" />
                <span className="text-[9px] font-bold tracking-widest text-[#00D9FF] uppercase">AI DIRECTIVE</span>
             </div>
             <p className="text-xs text-[#D7E2EE] italic leading-relaxed font-sans">"{mission.aiTips}"</p>
          </div>
        )}

        {/* Action Controls */}
        <div className="pt-2">
          {isCompleted ? (
            <div className="py-3 rounded-sm bg-emerald-950/20 border border-emerald-500/40 flex items-center justify-center gap-2 text-emerald-400 font-bold tracking-widest text-xs">
              <CheckCircle2 className="w-4 h-4" /> DIRECTIVE RESOLVED
            </div>
          ) : (
            <div className="flex gap-2">
              {mission.status === 'pending' && !isTimerRunning ? (
                <button 
                  onClick={handleStart}
                  className="flex-1 py-3 rounded-sm bg-[#00D9FF] text-[#07090E] font-bold tracking-widest text-xs hover:bg-[#00B8D9] flex items-center justify-center gap-2 transition-all shadow-[0_0_15px_rgba(0,217,255,0.3)] active:scale-[0.98]"
                >
                  <Play className="w-4 h-4 fill-current" /> ENGAGE MISSION
                </button>
              ) : (
                <button 
                  onClick={isTimerRunning ? handlePause : handleStart}
                  className="flex-1 py-3 rounded-sm bg-[#0E151E] text-[#D7E2EE] border border-[rgba(0,217,255,0.3)] font-bold tracking-widest text-xs hover:border-[#00D9FF] flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
                >
                  {isTimerRunning ? (
                    <><Pause className="w-4 h-4 fill-current" /> PAUSE</>
                  ) : (
                    <><Play className="w-4 h-4 fill-current" /> RESUME</>
                  )}
                </button>
              )}

              <button 
                onClick={handleComplete}
                className="flex-1 py-3 rounded-sm bg-emerald-500/20 text-emerald-400 border border-emerald-500/50 font-bold tracking-widest text-xs hover:bg-emerald-500/30 flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
              >
                <CheckCircle2 className="w-4 h-4" /> COMPLETE
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
