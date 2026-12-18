import React, { useState, useMemo } from "react";
import { 
  ChevronRight, ChevronLeft, CheckCircle2, 
  Activity, Book, Dumbbell, Droplet, User, Play,
  Trash2, Clock, Plus, X, RotateCcw, Sparkles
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

// Helper to convert time strings to minutes for sorting
function parseTimeToMinutes(timeStr?: string): number {
  if (!timeStr) return 99999;
  const match = timeStr.match(/(\d+):(\d+)\s*(AM|PM)?/i);
  if (!match) return 99999;
  let hours = parseInt(match[1], 10);
  const minutes = parseInt(match[2], 10);
  const modifier = match[3]?.toUpperCase();
  if (modifier === 'PM' && hours < 12) hours += 12;
  if (modifier === 'AM' && hours === 12) hours = 0;
  return hours * 60 + minutes;
}

const DAYS_SHORT = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

export function MissionsList({ 
  onSelectMission, 
  onNavigateToGenerator 
}: { 
  onSelectMission: (id: number | string) => void, 
  onNavigateToGenerator: () => void 
}) {
  const { missions, completeMission, startMission, bulkDeleteMissions, createMission } = useGame();
  
  const [activeTab, setActiveTab] = useState<"TODAY'S TIMELINE" | "WEEKLY TIMELINE" | "ARCHIVE">("TODAY'S TIMELINE");
  const [filter, setFilter] = useState<'ALL' | 'ACTIVE' | 'S-RANK' | 'PENALTY'>('ALL');
  const [currentDateObj, setCurrentDateObj] = useState(new Date());
  
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState('Study');
  const [newDifficulty, setNewDifficulty] = useState<'Easy' | 'Medium' | 'Hard' | 'Boss' | 'S-Rank'>('Medium');
  const [newDuration, setNewDuration] = useState('30');
  const [newStartTime, setNewStartTime] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newSteps, setNewSteps] = useState('');
  
  const [showClearCompletedConfirm, setShowClearCompletedConfirm] = useState(false);

  const formattedDate = new Date(currentDateObj.getTime() - currentDateObj.getTimezoneOffset() * 60000).toISOString().split('T')[0];
  const todayFormatted = new Date(new Date().getTime() - new Date().getTimezoneOffset() * 60000).toISOString().split('T')[0];
  const isToday = formattedDate === todayFormatted;
  
  const displayDayName = currentDateObj.toLocaleDateString('en-US', { weekday: 'long' });
  const displayDateStr = currentDateObj.toLocaleDateString('en-US', { 
    weekday: 'short', 
    month: 'short', 
    day: 'numeric' 
  });

  // Calculate day cards for the current week centered on Monday-Sunday
  const weekDays = useMemo(() => {
    const curr = new Date(currentDateObj);
    // Find Monday of current week
    const day = curr.getDay();
    const diff = curr.getDate() - day + (day === 0 ? -6 : 1); // adjust when day is sunday
    const monday = new Date(curr.setDate(diff));

    const days = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      const iso = new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().split('T')[0];
      const count = missions.filter(m => m.date === iso && m.status !== 'completed').length;
      days.push({
        dateObj: d,
        iso,
        shortDay: DAYS_SHORT[d.getDay()],
        dayNum: d.getDate(),
        count
      });
    }
    return days;
  }, [currentDateObj, missions]);

  const handlePrevDay = () => {
    playSound('click');
    const newDate = new Date(currentDateObj);
    newDate.setDate(newDate.getDate() - 1);
    setCurrentDateObj(newDate);
  };

  const handleNextDay = () => {
    playSound('click');
    const newDate = new Date(currentDateObj);
    newDate.setDate(newDate.getDate() + 1);
    setCurrentDateObj(newDate);
  };

  const handleJumpToToday = () => {
    playSound('navigate');
    setCurrentDateObj(new Date());
  };

  const handleSelectDay = (targetDate: Date) => {
    playSound('click');
    setCurrentDateObj(targetDate);
  };

  const sortMissions = (list: Mission[]) => {
    return [...list].sort((a, b) => {
      const timeA = parseTimeToMinutes(a.startTime);
      const timeB = parseTimeToMinutes(b.startTime);
      if (timeA !== timeB) return timeA - timeB;
      return a.title.localeCompare(b.title);
    });
  };

  const filteredMissions = useMemo(() => {
    let baseMissions: Mission[] = [];
    
    if (activeTab === "TODAY'S TIMELINE") {
      baseMissions = missions.filter(m => m.date === formattedDate && m.status !== 'completed');
    } else if (activeTab === "WEEKLY TIMELINE") {
      baseMissions = missions.filter(m => m.date === formattedDate && m.status !== 'completed');
    } else {
      baseMissions = missions.filter(m => m.status === 'completed');
    }

    if (filter === 'ACTIVE') {
      baseMissions = baseMissions.filter(m => m.status === 'active');
    } else if (filter === 'S-RANK') {
      baseMissions = baseMissions.filter(m => m.difficulty === 'S-Rank' || m.difficulty === 'Boss');
    } else if (filter === 'PENALTY') {
      baseMissions = baseMissions.filter(m => m.type === 'penalty' || m.difficulty === 'Penalty');
    }

    return sortMissions(baseMissions);
  }, [missions, activeTab, formattedDate, filter]);

  const dailyTotalMissions = missions.filter(m => m.date === formattedDate && m.type !== 'hidden');
  const dailyCompletedCount = dailyTotalMissions.filter(m => m.status === 'completed').length;
  const dailyProgressPercent = dailyTotalMissions.length > 0 ? Math.round((dailyCompletedCount / dailyTotalMissions.length) * 100) : 0;

  const handleCreateCustomMission = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const dur = parseInt(newDuration, 10) || 30;
    
    const stepList = newSteps
      .split('\n')
      .map(s => s.trim())
      .filter(s => s.length > 0)
      .map(s => ({
        id: crypto.randomUUID(),
        title: s.replace(/^[-*•\d.]+\s*/, ''),
        completed: false
      }));

    createMission({
      title: newTitle.trim(),
      category: newCategory,
      difficulty: newDifficulty,
      durationMinutes: dur,
      duration: `${dur} Min`,
      startTime: newStartTime.trim() || undefined,
      description: newDescription.trim() || 'Execute with discipline.',
      date: formattedDate,
      ...(stepList.length > 0 ? { steps: stepList, progress: 0 } : {})
    });

    playSound('complete');
    setShowCreateModal(false);
    setNewTitle('');
    setNewDescription('');
    setNewStartTime('');
    setNewSteps('');
  };

  const handleQuickAction = (e: React.MouseEvent, mission: Mission) => {
    e.stopPropagation();
    if (mission.status === 'pending') {
      playSound('start');
      startMission(mission.id);
    } else if (mission.status === 'active') {
      playSound('complete');
      completeMission(mission.id);
    }
  };

  const handleClearCompleted = async () => {
    const completedIds = missions.filter(m => m.status === 'completed').map(m => m.id);
    if (completedIds.length > 0) {
      await bulkDeleteMissions(completedIds);
      playSound('click');
    }
    setShowClearCompletedConfirm(false);
  };

  return (
    <div className="pb-24 pt-6 px-4 md:px-6 space-y-4 h-full flex flex-col relative overflow-hidden bg-[#07090E] text-[#D7E2EE]">
      {/* 1. TOP SYSTEM HEADER */}
      <div className="flex justify-between items-start shrink-0 border-b border-[rgba(0,217,255,0.15)] pb-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#00D9FF] shadow-[0_0_8px_#00D9FF] animate-pulse" />
            <h1 className="text-lg md:text-xl font-mono font-bold uppercase tracking-widest text-[#D7E2EE]">
              WEEKLY PLANNER
            </h1>
          </div>
          <p className="text-[11px] font-mono text-[#8292A6] tracking-wider mt-0.5">
            {missions.length} ROUTINES LOADED
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button 
            onClick={onNavigateToGenerator}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-sm bg-[#0B1018] border border-[rgba(0,217,255,0.3)] text-[#00D9FF] text-[10px] font-mono font-bold tracking-wider hover:bg-[rgba(0,217,255,0.08)] hover:border-[rgba(0,217,255,0.5)] transition-all active:scale-95 shadow-[0_0_10px_rgba(0,217,255,0.05)]"
            title="Open AI Routine Generator"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">AI PLANNER</span>
          </button>
          
          <button 
            onClick={() => {
              playSound('click');
              setShowCreateModal(true);
            }}
            className="flex items-center gap-1 px-3 py-1.5 rounded-sm bg-[#00D9FF] text-[#07090E] text-[11px] font-mono font-bold tracking-wider hover:bg-[#00B8D9] transition-all active:scale-95 shadow-[0_0_15px_rgba(0,217,255,0.3)]"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>NEW</span>
          </button>
        </div>
      </div>

      {/* 2. STATUS / PROCESSING SECTION */}
      <div className="shrink-0 bg-[#0B1018] border border-[rgba(0,217,255,0.18)] rounded-sm p-3 shadow-[0_0_15px_rgba(0,217,255,0.03)]">
        <div className="flex justify-between items-center mb-2">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#00D9FF] shadow-[0_0_6px_#00D9FF]" />
            <span className="text-[10px] font-mono font-bold tracking-widest text-[#00D9FF] uppercase">
              [ PROCESSING {dailyProgressPercent}% ]
            </span>
          </div>
          <span className="text-[10px] font-mono text-[#8292A6]">
            {dailyCompletedCount}/{dailyTotalMissions.length} COMPLETED
          </span>
        </div>
        
        {/* Futuristic System Progress Bar */}
        <div className="w-full h-1.5 bg-[#07090E] rounded-full overflow-hidden border border-[rgba(0,217,255,0.15)]">
          <motion.div 
            className="h-full bg-gradient-to-r from-[#00B8D9] to-[#00D9FF] shadow-[0_0_10px_rgba(0,217,255,0.6)]" 
            initial={{ width: 0 }}
            animate={{ width: `${dailyProgressPercent}%` }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          />
        </div>
      </div>

      {/* 3. TAB NAVIGATION */}
      <div className="flex border-b border-[rgba(0,217,255,0.18)] shrink-0 gap-4">
        {(["TODAY'S TIMELINE", "WEEKLY TIMELINE", "ARCHIVE"] as const).map((tab) => {
          const isActive = activeTab === tab;
          return (
            <button 
              key={tab}
              onClick={() => {
                playSound('navigate');
                setActiveTab(tab);
              }}
              className={`pb-2.5 pt-1 text-[11px] font-mono font-bold tracking-wider relative transition-all whitespace-nowrap ${
                isActive 
                  ? 'text-[#00D9FF] text-shadow-[0_0_8px_rgba(0,217,255,0.5)]' 
                  : 'text-[#8292A6] hover:text-[#D7E2EE]'
              }`}
            >
              <span>{tab}</span>
              {isActive && (
                <motion.div 
                  layoutId="timeline-active-tab"
                  className="absolute bottom-[-1px] left-0 right-0 h-[2px] bg-[#00D9FF] shadow-[0_0_8px_#00D9FF]"
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* 4. DAY SELECTOR & DATE CONTROLS */}
      {activeTab !== 'ARCHIVE' && (
        <div className="space-y-2.5 shrink-0">
          {/* Day Navigation Bar */}
          <div className="flex items-center justify-between text-xs font-mono">
            <div className="flex items-center gap-1.5">
              <button 
                onClick={handlePrevDay} 
                className="w-7 h-7 flex justify-center items-center rounded-sm bg-[#0B1018] border border-[rgba(0,217,255,0.18)] text-[#8292A6] hover:text-[#00D9FF] hover:border-[rgba(0,217,255,0.45)] transition-colors"
                title="Previous Day"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              
              <span className="text-[11px] font-bold text-[#D7E2EE] px-2 uppercase tracking-wider">
                {displayDateStr}
              </span>

              <button 
                onClick={handleNextDay} 
                className="w-7 h-7 flex justify-center items-center rounded-sm bg-[#0B1018] border border-[rgba(0,217,255,0.18)] text-[#8292A6] hover:text-[#00D9FF] hover:border-[rgba(0,217,255,0.45)] transition-colors"
                title="Next Day"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {!isToday && (
              <button
                onClick={handleJumpToToday}
                className="px-2 py-1 rounded-sm bg-[#0E151E] border border-[rgba(0,217,255,0.3)] text-[#00D9FF] text-[9px] font-bold tracking-wider hover:bg-[rgba(0,217,255,0.1)] transition-all flex items-center gap-1"
              >
                <RotateCcw className="w-2.5 h-2.5" /> TODAY
              </button>
            )}
          </div>

          {/* Compact Day Selector Cards: TUE 13, WED 11, THU 0, FRI 0 */}
          <div className="flex gap-2 overflow-x-auto hide-scrollbar pb-1 pt-0.5">
            {weekDays.map((item) => {
              const isSelected = item.iso === formattedDate;
              return (
                <button
                  key={item.iso}
                  onClick={() => handleSelectDay(item.dateObj)}
                  className={`flex-1 min-w-[50px] py-1.5 px-2 rounded-sm border transition-all flex flex-col items-center gap-1 font-mono ${
                    isSelected 
                      ? 'bg-[rgba(0,217,255,0.1)] border-[rgba(0,217,255,0.45)] text-[#00D9FF] shadow-[0_0_12px_rgba(0,217,255,0.15)]' 
                      : 'bg-[#0B1018] border-[rgba(0,217,255,0.12)] text-[#536174] hover:border-[rgba(0,217,255,0.25)] hover:text-[#8292A6]'
                  }`}
                >
                  <span className={`text-[10px] uppercase font-bold tracking-wider ${isSelected ? 'text-[#00D9FF]' : 'text-[#8292A6]'}`}>
                    {item.shortDay}
                  </span>
                  <span className={`text-[10px] px-1.5 py-0.2 rounded-sm font-bold ${
                    isSelected ? 'bg-[#00D9FF] text-[#07090E]' : 'bg-[#0E151E] text-[#536174]'
                  }`}>
                    {item.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Archive Header with Clear Button */}
      {activeTab === 'ARCHIVE' && (
        <div className="flex justify-between items-center shrink-0 px-1 font-mono">
          <span className="text-[10px] font-bold text-[#8292A6] tracking-wider uppercase">
            ARCHIVE LOGS: {filteredMissions.length} COMPLETED
          </span>
          {filteredMissions.length > 0 && (
            <button
              onClick={() => setShowClearCompletedConfirm(true)}
              className="text-[10px] font-bold text-rose-400 hover:text-rose-300 tracking-wider flex items-center gap-1 transition-colors"
            >
              <Trash2 className="w-3 h-3" /> CLEAR LOGS
            </button>
          )}
        </div>
      )}

      {/* Filter Chips */}
      <div className="flex gap-1.5 overflow-x-auto hide-scrollbar shrink-0 py-0.5 font-mono">
        {(['ALL', 'ACTIVE', 'S-RANK', 'PENALTY'] as const).map((f) => (
          <button
            key={f}
            onClick={() => {
              playSound('click');
              setFilter(f);
            }}
            className={`px-2.5 py-0.5 rounded-sm text-[9px] font-bold tracking-widest uppercase whitespace-nowrap transition-all border ${
              filter === f 
                ? 'bg-[#00D9FF] text-[#07090E] border-[#00D9FF]' 
                : 'bg-[#0B1018] text-[#8292A6] border-[rgba(0,217,255,0.15)] hover:border-[rgba(0,217,255,0.3)] hover:text-[#D7E2EE]'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* 5. TIMELINE / SYSTEM LOGS VIEW */}
      <div className="flex-1 overflow-y-auto hide-scrollbar min-h-[160px] relative space-y-3 pb-8">
        {/* Timeline Header Specification */}
        <div className="pt-1">
          <div className="flex items-center gap-2 text-xs font-mono font-bold tracking-widest text-[#00D9FF] uppercase">
            <span className="w-2 h-2 rounded-full bg-[#00D9FF] shadow-[0_0_6px_#00D9FF]" />
            <span>{displayDayName} Timeline</span>
          </div>
          <div className="w-full h-px bg-[rgba(0,217,255,0.18)] mt-1.5 mb-2" />
        </div>

        <AnimatePresence mode="popLayout">
          {filteredMissions.length === 0 ? (
            <motion.div 
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="py-10 px-4 text-center space-y-3 border border-dashed border-[rgba(0,217,255,0.15)] rounded-sm bg-[#0B1018]/50 font-mono"
            >
              <p className="text-xs text-[#8292A6] tracking-wider">
                {activeTab === 'ARCHIVE' 
                  ? 'No archived missions logged.' 
                  : `No missions scheduled for ${displayDayName}.`}
              </p>

              {activeTab !== 'ARCHIVE' && (
                <div className="flex justify-center gap-2 pt-2">
                  <button 
                    onClick={onNavigateToGenerator}
                    className="px-3 py-1.5 rounded-sm bg-[#0E151E] border border-[rgba(0,217,255,0.35)] text-[#00D9FF] text-[10px] font-bold tracking-widest hover:bg-[rgba(0,217,255,0.1)] transition-all"
                  >
                    AI PLANNER
                  </button>
                  <button 
                    onClick={() => setShowCreateModal(true)}
                    className="px-3 py-1.5 rounded-sm bg-[#00D9FF] text-[#07090E] text-[10px] font-bold tracking-widest hover:bg-[#00B8D9] transition-all"
                  >
                    + CUSTOM OBJECTIVE
                  </button>
                </div>
              )}
            </motion.div>
          ) : (
            filteredMissions.map((mission: Mission, index: number) => {
              const Icon = icons[mission.icon] || Activity;
              const isCompleted = mission.status === 'completed';
              const isActive = mission.status === 'active';
              const isPenalty = mission.type === 'penalty' || mission.difficulty === 'Penalty';
              const isHidden = mission.type === 'hidden';
              
              return (
                <motion.div 
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ 
                    opacity: 1, 
                    y: 0, 
                    transition: {
                      duration: 0.2,
                      delay: Math.min(index * 0.02, 0.2)
                    }
                  }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  key={mission.id} 
                  className="relative pl-[4.5rem] py-1"
                >
                  {/* Timeline Thin Connector */}
                  <div className="absolute left-[3.5rem] top-0 bottom-0 w-px bg-[rgba(0,217,255,0.18)]" />
                  
                  {/* Left-Aligned Timestamp */}
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 flex justify-end w-[3.5rem] pr-2.5 items-center">
                    <span className="text-[10px] font-mono text-[#8292A6] text-right whitespace-nowrap tabular-nums">
                      {mission.startTime || 'ANY'}
                    </span>
                    {/* Cyan Circular Marker */}
                    <div 
                      className={`absolute right-[-4px] w-2 h-2 rounded-full border border-[#07090E] ${
                        isCompleted ? 'bg-emerald-400 shadow-[0_0_6px_#34D399]' : 
                        isActive ? 'bg-[#00D9FF] shadow-[0_0_8px_#00D9FF] ring-2 ring-[rgba(0,217,255,0.3)] animate-pulse' : 
                        isPenalty ? 'bg-rose-500 shadow-[0_0_6px_#F43F5E]' : 
                        'bg-[#00D9FF]/70'
                      } z-10`} 
                    />
                  </div>

                  {/* Dark Rectangular Card / System Panel */}
                  <div 
                    onClick={() => onSelectMission(mission.id)}
                    className={`rounded-sm p-3.5 flex items-center gap-3 border transition-all cursor-pointer relative overflow-hidden font-mono ${
                      isCompleted ? 'bg-[#0B1018]/60 border-[rgba(0,217,255,0.1)] opacity-70' : 
                      isActive ? 'bg-[#0E151E] border-[rgba(0,217,255,0.45)] shadow-[0_0_15px_rgba(0,217,255,0.08)]' : 
                      isPenalty ? 'bg-[#0E151E] border-rose-500/40' :
                      'bg-[#0B1018] border-[rgba(0,217,255,0.18)] hover:border-[rgba(0,217,255,0.35)]'
                    }`}
                  >
                    {/* Module Icon Container */}
                    <div className={`w-8 h-8 rounded-sm flex justify-center items-center shrink-0 border ${
                      isCompleted ? 'bg-[#07090E] border-slate-800 text-[#536174]' : 
                      isActive ? 'bg-[rgba(0,217,255,0.1)] border-[rgba(0,217,255,0.45)] text-[#00D9FF]' : 
                      isPenalty ? 'bg-rose-950/30 border-rose-500/30 text-rose-400' : 
                      'bg-[#07090E] border-[rgba(0,217,255,0.15)] text-[#8292A6]'
                    }`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    
                    {/* Content Block */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <h3 className={`text-xs font-bold truncate ${
                          isCompleted ? 'text-[#8292A6] line-through' : 
                          isActive ? 'text-[#00D9FF]' : 
                          isPenalty ? 'text-rose-400' : 
                          'text-[#D7E2EE]'
                        }`}>
                          {isHidden ? 'HIDDEN DIRECTIVE' : mission.title}
                        </h3>
                      </div>

                      <div className="flex items-center gap-2 text-[10px] mt-1 text-[#8292A6]">
                        <span className="uppercase text-[#00D9FF]/90 font-bold">
                          {isPenalty ? 'CORRECTION' : isHidden ? 'ENCRYPTED' : mission.category}
                        </span>
                        <span>·</span>
                        <span>{mission.duration}</span>
                        {mission.difficulty && (
                          <>
                            <span>·</span>
                            <span className={
                              isPenalty ? 'text-rose-400 font-bold' :
                              mission.difficulty === 'S-Rank' || mission.difficulty === 'Boss' ? 'text-amber-400 font-bold' :
                              'text-[#8292A6]'
                            }>{mission.difficulty}</span>
                          </>
                        )}
                      </div>

                      {/* Multi-Step or In-Progress Track */}
                      {(isActive || (mission.progress > 0 && !isCompleted) || (mission.steps && mission.steps.length > 0)) && (
                        <div className="w-full mt-2 space-y-1">
                          <div className="flex items-center justify-between text-[9px] text-[#8292A6]">
                            <span>
                              {mission.steps && mission.steps.length > 0 ? (
                                <span className="text-[#00D9FF]">
                                  {mission.steps.filter(s => s.completed).length}/{mission.steps.length} STEPS
                                </span>
                              ) : (
                                <span>PROGRESS</span>
                              )}
                            </span>
                            <span className="font-bold text-[#00D9FF]">
                              {mission.progress || 0}%
                            </span>
                          </div>
                          <div className="w-full h-1 bg-[#07090E] rounded-full overflow-hidden border border-[rgba(0,217,255,0.12)]">
                            <motion.div 
                              className={`h-full ${
                                isCompleted ? 'bg-emerald-400' :
                                isPenalty ? 'bg-rose-500' :
                                'bg-[#00D9FF] shadow-[0_0_6px_#00D9FF]'
                              }`}
                              initial={{ width: 0 }}
                              animate={{ width: `${Math.min(100, Math.max(3, mission.progress || 0))}%` }}
                              transition={{ duration: 0.3 }}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                    
                    {/* Action Affordance */}
                    <div className="shrink-0 flex items-center justify-center">
                      <AnimatePresence mode="wait">
                        {isCompleted ? (
                          <div className="w-8 h-8 rounded-sm bg-emerald-950/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                            <CheckCircle2 className="w-4 h-4" />
                          </div>
                        ) : isActive ? (
                          <button
                            onClick={(e) => handleQuickAction(e, mission)}
                            className="w-8 h-8 rounded-sm border border-emerald-500/50 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 flex items-center justify-center transition-all shadow-[0_0_10px_rgba(52,211,153,0.2)]"
                            title="Complete Mission"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                          </button>
                        ) : (
                          <button
                            onClick={(e) => handleQuickAction(e, mission)}
                            className="w-8 h-8 rounded-sm border border-[rgba(0,217,255,0.25)] bg-[#07090E] hover:border-[#00D9FF] hover:bg-[rgba(0,217,255,0.1)] text-[#8292A6] hover:text-[#00D9FF] flex items-center justify-center transition-all"
                            title="Start Mission"
                          >
                            <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                          </button>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                </motion.div>
              );
            })
          )}
        </AnimatePresence>
      </div>

      {/* Clear Completed Confirmation Modal */}
      <AnimatePresence>
        {showClearCompletedConfirm && (
          <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xs p-4 font-mono">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[#0B1018] rounded-sm p-5 border border-rose-500/40 shadow-[0_0_30px_rgba(244,63,94,0.15)] max-w-xs w-full space-y-4 text-center"
            >
              <div className="w-10 h-10 rounded-sm bg-rose-500/10 border border-rose-500/30 text-rose-400 flex items-center justify-center mx-auto">
                <Trash2 className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-[#D7E2EE] uppercase tracking-wider">
                CLEAR ARCHIVE LOGS?
              </h3>
              <p className="text-xs text-[#8292A6] leading-relaxed">
                Permanently purge all completed mission logs from the database?
              </p>
              <div className="flex gap-2 pt-2">
                <button
                  onClick={() => setShowClearCompletedConfirm(false)}
                  className="flex-1 py-2 rounded-sm border border-[rgba(0,217,255,0.2)] bg-[#07090E] text-[#8292A6] text-[10px] font-bold tracking-wider hover:text-[#D7E2EE]"
                >
                  CANCEL
                </button>
                <button
                  onClick={handleClearCompleted}
                  className="flex-1 py-2 rounded-sm bg-rose-600 text-white text-[10px] font-bold tracking-wider hover:bg-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.4)]"
                >
                  PURGE ALL
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Create Custom Mission Modal */}
      <AnimatePresence>
        {showCreateModal && (
          <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xs p-4 font-mono">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[#0B1018] rounded-sm p-5 border border-[rgba(0,217,255,0.3)] shadow-[0_0_30px_rgba(0,217,255,0.1)] max-w-sm w-full space-y-4 max-h-[90vh] overflow-y-auto hide-scrollbar"
            >
              <div className="flex justify-between items-center pb-2 border-b border-[rgba(0,217,255,0.18)]">
                <div>
                  <h3 className="text-xs font-bold text-[#00D9FF] uppercase tracking-wider flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#00D9FF]" />
                    CREATE OBJECTIVE
                  </h3>
                </div>
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="w-7 h-7 rounded-sm flex items-center justify-center text-[#8292A6] hover:text-[#00D9FF] hover:bg-[#0E151E] transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleCreateCustomMission} className="space-y-3">
                {/* Title */}
                <div>
                  <label className="text-[10px] font-bold text-[#8292A6] tracking-wider block mb-1 uppercase">
                    OBJECTIVE TITLE *
                  </label>
                  <input 
                    type="text"
                    required
                    placeholder="e.g. Physics Revision & Problem Sets"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    className="w-full bg-[#07090E] border border-[rgba(0,217,255,0.2)] rounded-sm px-3 py-2 text-xs text-[#D7E2EE] placeholder:text-[#536174] focus:outline-none focus:border-[#00D9FF] transition-colors"
                  />
                </div>

                {/* Category & Difficulty */}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[10px] font-bold text-[#8292A6] tracking-wider block mb-1 uppercase">
                      CATEGORY
                    </label>
                    <select
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value)}
                      className="w-full bg-[#07090E] border border-[rgba(0,217,255,0.2)] rounded-sm px-2.5 py-2 text-xs text-[#D7E2EE] focus:outline-none focus:border-[#00D9FF]"
                    >
                      <option value="Study">Study</option>
                      <option value="Fitness">Fitness</option>
                      <option value="Habit">Routine</option>
                      <option value="Reading">Reading</option>
                      <option value="Coding">Coding</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-[#8292A6] tracking-wider block mb-1 uppercase">
                      DIFFICULTY
                    </label>
                    <select
                      value={newDifficulty}
                      onChange={(e) => setNewDifficulty(e.target.value as any)}
                      className="w-full bg-[#07090E] border border-[rgba(0,217,255,0.2)] rounded-sm px-2.5 py-2 text-xs text-[#D7E2EE] focus:outline-none focus:border-[#00D9FF]"
                    >
                      <option value="Easy">Easy</option>
                      <option value="Medium">Medium</option>
                      <option value="Hard">Hard</option>
                      <option value="Boss">Advanced</option>
                    </select>
                  </div>
                </div>

                {/* Duration & Start Time */}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[10px] font-bold text-[#8292A6] tracking-wider block mb-1 uppercase">
                      DURATION (MIN)
                    </label>
                    <input 
                      type="number"
                      min="5"
                      max="300"
                      value={newDuration}
                      onChange={(e) => setNewDuration(e.target.value)}
                      className="w-full bg-[#07090E] border border-[rgba(0,217,255,0.2)] rounded-sm px-3 py-2 text-xs text-[#D7E2EE] focus:outline-none focus:border-[#00D9FF]"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-[#8292A6] tracking-wider block mb-1 uppercase">
                      START TIME
                    </label>
                    <input 
                      type="text"
                      placeholder="e.g. 09:00 AM"
                      value={newStartTime}
                      onChange={(e) => setNewStartTime(e.target.value)}
                      className="w-full bg-[#07090E] border border-[rgba(0,217,255,0.2)] rounded-sm px-3 py-2 text-xs text-[#D7E2EE] placeholder:text-[#536174] focus:outline-none focus:border-[#00D9FF]"
                    />
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label className="text-[10px] font-bold text-[#8292A6] tracking-wider block mb-1 uppercase">
                    PARAMETERS & DETAILS
                  </label>
                  <textarea 
                    rows={2}
                    placeholder="Specific outcome required..."
                    value={newDescription}
                    onChange={(e) => setNewDescription(e.target.value)}
                    className="w-full bg-[#07090E] border border-[rgba(0,217,255,0.2)] rounded-sm px-3 py-2 text-xs text-[#D7E2EE] placeholder:text-[#536174] focus:outline-none focus:border-[#00D9FF] resize-none"
                  />
                </div>

                {/* Optional Multi-Step Objectives */}
                <div>
                  <label className="text-[10px] font-bold text-[#8292A6] tracking-wider block mb-1 uppercase flex justify-between items-center">
                    <span>EXECUTION STEPS (OPTIONAL)</span>
                    <span className="text-[9px] text-[#536174]">One per line</span>
                  </label>
                  <textarea 
                    rows={2}
                    placeholder="Step 1: Formula Recall&#10;Step 2: Solve 10 PYQs"
                    value={newSteps}
                    onChange={(e) => setNewSteps(e.target.value)}
                    className="w-full bg-[#07090E] border border-[rgba(0,217,255,0.2)] rounded-sm px-3 py-1.5 text-xs text-[#D7E2EE] placeholder:text-[#536174] focus:outline-none focus:border-[#00D9FF] resize-none"
                  />
                </div>

                {/* Actions */}
                <div className="flex gap-2 pt-3">
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    className="flex-1 py-2.5 rounded-sm border border-[rgba(0,217,255,0.2)] bg-[#07090E] text-[#8292A6] text-xs font-bold tracking-wider hover:text-[#D7E2EE]"
                  >
                    CANCEL
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 rounded-sm bg-[#00D9FF] text-[#07090E] text-xs font-bold tracking-wider hover:bg-[#00B8D9] transition-all shadow-[0_0_12px_rgba(0,217,255,0.3)]"
                  >
                    CONFIRM OBJECTIVE
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
