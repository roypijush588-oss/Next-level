import { useState } from 'react';
import { RoutineTask } from '../types';
import { Trash2, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { playSound } from '../utils/audio';

const DAYS_ORDER = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

export function RoutineManager({ routines, onUpdateRoutines }: { routines: RoutineTask[], onUpdateRoutines: (r: RoutineTask[]) => void }) {
  
  const handleDelete = (id: string) => {
    playSound('click');
    onUpdateRoutines(routines.filter(r => r.id !== id));
  };

  const getTimeValue = (timeStr?: string) => {
    if (!timeStr) return Number.MAX_SAFE_INTEGER;
    const match = timeStr.match(/^(\d{1,2}):(\d{2})\s*(am|pm)?$/i);
    if (match) {
      let [_, h, m, ampm] = match;
      let hours = parseInt(h, 10);
      if (ampm && ampm.toLowerCase() === 'pm' && hours < 12) hours += 12;
      if (ampm && ampm.toLowerCase() === 'am' && hours === 12) hours = 0;
      return hours * 60 + parseInt(m, 10);
    }
    const d = new Date(timeStr);
    if (!isNaN(d.getTime())) return d.getHours() * 60 + d.getMinutes();
    return Number.MAX_SAFE_INTEGER;
  };

  const formatTime = (timeStr?: string) => {
    if (!timeStr) return '';
    if (/^\d{1,2}:\d{2}\s*(am|pm)?$/i.test(timeStr)) {
      return timeStr.toUpperCase();
    }
    try {
      const d = new Date(timeStr);
      if (isNaN(d.getTime())) return timeStr.toUpperCase();
      return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return timeStr.toUpperCase();
    }
  };

  // Group routines by day
  const groupedRoutines = DAYS_ORDER.reduce((acc, day) => {
    acc[day] = [];
    return acc;
  }, {} as Record<string, RoutineTask[]>);

  routines.forEach(r => {
    r.daysOfWeek.forEach(d => {
      const dayKey = d.toLowerCase().replace(/s$/, '');
      if (groupedRoutines[dayKey]) {
        if (!groupedRoutines[dayKey].find(item => item.id === r.id)) {
          groupedRoutines[dayKey].push({ ...r });
        }
      }
    });
  });

  // Sort each day chronologically
  DAYS_ORDER.forEach(day => {
    groupedRoutines[day].sort((a, b) => getTimeValue(a.startTime) - getTimeValue(b.startTime));
  });

  const hasAnyRoutines = routines.length > 0;

  const [selectedDay, setSelectedDay] = useState<string>(() => {
    return new Date().toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase();
  });

  return (
    <div className="space-y-4 font-mono text-[#D7E2EE]">
      {/* 1. TOP SYSTEM HEADER */}
      <div className="flex items-center justify-between border-b border-[rgba(0,217,255,0.18)] pb-2.5">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#00D9FF] shadow-[0_0_8px_#00D9FF] animate-pulse" />
          <h2 className="text-sm font-bold uppercase tracking-widest text-[#00D9FF]">
            WEEKLY PLANNER
          </h2>
        </div>
        <span className="text-[10px] text-[#8292A6] bg-[#0E151E] px-2 py-0.5 rounded-sm border border-[rgba(0,217,255,0.18)]">
          {routines.length} ROUTINES LOADED
        </span>
      </div>

      <div className="text-xs text-[#8292A6]">
        Tactical routine orchestrator. Categorizes and schedules day-by-day operations.
      </div>

      {!hasAnyRoutines ? (
        <div className="py-8 text-center text-[#536174] text-xs border border-dashed border-[rgba(0,217,255,0.18)] rounded-sm bg-[#0B1018]/40">
          No timelines encoded. Generate or import custom mission directives.
        </div>
      ) : (
        <div className="space-y-4">
          {/* Day Selector */}
          <div className="flex overflow-x-auto hide-scrollbar gap-1.5 pb-1">
            {DAYS_ORDER.map(day => {
              const isSelected = selectedDay === day;
              return (
                <button
                  key={day}
                  onClick={() => {
                    playSound('click');
                    setSelectedDay(day);
                  }}
                  className={`px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest whitespace-nowrap rounded-sm border transition-all flex items-center gap-1.5 ${
                    isSelected 
                      ? 'bg-[rgba(0,217,255,0.15)] border-[rgba(0,217,255,0.45)] text-[#00D9FF] shadow-[0_0_10px_rgba(0,217,255,0.15)]' 
                      : 'bg-[#0B1018] border-[rgba(0,217,255,0.12)] text-[#536174] hover:text-[#8292A6] hover:border-[rgba(0,217,255,0.25)]'
                  }`}
                >
                  <span>{day.substring(0, 3)}</span>
                  <span className={`text-[9px] px-1 py-0.2 rounded-xs ${
                    isSelected ? 'bg-[#00D9FF] text-[#07090E]' : 'bg-[#0E151E] text-[#8292A6]'
                  }`}>
                    {groupedRoutines[day].length}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Timeline Logs Container */}
          <div className="space-y-3">
            <div className="border-b border-[rgba(0,217,255,0.18)] pb-1.5">
              <div className="flex items-center gap-2 text-xs font-bold text-[#00D9FF] uppercase tracking-wider">
                <span className="w-1.5 h-1.5 bg-[#00D9FF] rounded-full shadow-[0_0_6px_#00D9FF]" /> 
                <span className="capitalize">{selectedDay} Timeline</span>
              </div>
            </div>
            
            {groupedRoutines[selectedDay].length === 0 ? (
              <div className="py-6 text-center text-[#536174] text-xs font-mono">
                No missions scheduled for {selectedDay}.
              </div>
            ) : (
              <div className="flex flex-col gap-0 relative before:absolute before:inset-0 before:ml-[15px] before:h-full before:w-px before:bg-[rgba(0,217,255,0.18)]">
                <AnimatePresence>
                  {groupedRoutines[selectedDay].map((routine) => (
                    <motion.div 
                      key={`${selectedDay}-${routine.id}`}
                      layout
                      initial={{ opacity: 0, x: -6 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="flex group relative w-full pt-1 pb-3"
                    >
                       <div className="absolute left-[11px] top-3.5 w-2 h-2 rounded-full bg-[#00D9FF] shadow-[0_0_6px_#00D9FF] z-10" />
                       
                       <div className="ml-8 w-full bg-[#0B1018] hover:bg-[#0E151E] border border-[rgba(0,217,255,0.15)] hover:border-[rgba(0,217,255,0.4)] p-3 rounded-sm flex flex-col gap-1.5 transition-all">
                          <div className="flex justify-between items-start">
                             <div>
                               {routine.startTime && (
                                 <span className="text-[10px] text-[#00D9FF] font-bold tracking-wider uppercase flex items-center gap-1 mb-1">
                                   <Clock className="w-3 h-3" /> {formatTime(routine.startTime)} {routine.endTime ? `- ${formatTime(routine.endTime)}` : ''}
                                 </span>
                               )}
                               <h4 className="font-bold text-[#D7E2EE] text-xs uppercase tracking-wide">{routine.title}</h4>
                             </div>
                             <button 
                               onClick={() => handleDelete(routine.id)}
                               className="text-[#536174] hover:text-rose-400 transition-colors p-1"
                               title="Delete Routine"
                             >
                               <Trash2 className="w-3.5 h-3.5" />
                             </button>
                          </div>
                          
                          <div className="flex items-center gap-1.5 flex-wrap text-[9px]">
                              <span className="px-1.5 py-0.5 bg-[#0E151E] border border-[rgba(0,217,255,0.18)] text-[#8292A6] uppercase font-bold">
                                RANK {routine.difficulty}
                              </span>
                              <span className="px-1.5 py-0.5 bg-[#0E151E] border border-[rgba(0,217,255,0.18)] text-[#00D9FF] uppercase font-bold">
                                {routine.category || 'Recurring'}
                              </span>
                          </div>
                          
                          {routine.description && (
                            <p className="text-[#8292A6] text-[11px] leading-relaxed font-sans">{routine.description}</p>
                          )}
                       </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
