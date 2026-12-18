import { motion } from 'motion/react';
import { Mission } from '../types';
import { cn } from '../lib/utils';
import { Check, X, AlertOctagon, Clock } from 'lucide-react';

export function MissionList({ missions, onComplete, onFail }: { missions: Mission[], onComplete: (m: Mission) => void, onFail: (m: Mission) => void }) {
  const getDifficultyColor = (diff: string) => {
    switch (diff) {
      case 'S': return 'text-red-500 border-red-500/50 bg-red-500/10';
      case 'A': return 'text-orange-500 border-orange-500/50 bg-orange-500/10';
      case 'B': return 'text-purple-500 border-purple-500/50 bg-purple-500/10';
      case 'C': return 'text-blue-500 border-blue-500/50 bg-blue-500/10';
      case 'D': return 'text-emerald-500 border-emerald-500/50 bg-emerald-500/10';
      default: return 'text-slate-400 border-slate-500/50 bg-slate-500/10';
    }
  };

  const getPriorityIcon = (priority: string) => {
    switch(priority) {
      case 'Critical': return <AlertOctagon className="w-3 h-3 text-red-500" />;
      case 'High': return <AlertOctagon className="w-3 h-3 text-orange-500" />;
      default: return null;
    }
  };
  
  const formatTime = (timeStr?: string) => {
    if (!timeStr) return '';
    // If it's already HH:MM or HH:MM AM/PM format, just return it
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

  const getTimeValue = (timeStr?: string) => {
    if (!timeStr) return 0;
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
    return 0;
  };

  const sortedMissions = [...missions].sort((a, b) => {
    const valA = getTimeValue(a.startTime);
    const valB = getTimeValue(b.startTime);
    if (valA !== 0 || valB !== 0) {
      if (valA === 0) return 1;
      if (valB === 0) return -1;
      return valA - valB;
    }
    return 0;
  });

  const todayName = new Date().toLocaleDateString('en-US', { weekday: 'long' }).toUpperCase();

  if(!missions || missions.length === 0) {
    return (
      <div className="w-full p-8 hud-border flex flex-col items-center justify-center text-center space-y-3">
        <span className="text-cyan-400 font-mono uppercase tracking-widest text-sm">[NO ACTIVE MISSIONS FOR {todayName}]</span>
        <p className="text-slate-400 text-sm">Upload a routine or document to generate missions.</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center space-x-2 pb-2 border-b border-cyan-500/20">
        <h2 className="text-xl uppercase font-bold text-cyan-400 tracking-widest">{todayName} TIMELINE</h2>
      </div>
      <div className="flex flex-col gap-3 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-cyan-500/30 before:to-transparent">
        {sortedMissions.map((mission, i) => (
          <motion.div
            key={mission.id || i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active"
          >
            {/* Timeline dot */}
            <div className="flex items-center justify-center w-10 h-10 rounded-full border-4 border-[#0A0A0E] bg-cyan-950 text-cyan-500 group-hover:bg-cyan-500 group-hover:text-black transition-colors absolute left-0 md:left-1/2 md:-translate-x-1/2 md:translate-y-0 z-10 shrink-0 shadow-[0_0_15px_rgba(6,182,212,0.5)]">
              <Clock className="w-4 h-4" />
            </div>

            {/* Content card */}
            <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] ml-14 md:ml-0 hud-border p-4 flex flex-col gap-3 group hover:border-cyan-400/50 transition-colors duration-300 relative overflow-hidden bg-[#0d0e15]/80 backdrop-blur-sm">
              <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-transparent via-cyan-500/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

              <div className="flex-1 space-y-2 pl-2">
                <div className="flex flex-wrap items-center gap-2">
                  {(mission.startTime || mission.deadline) && (
                    <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded border border-cyan-500/50 bg-cyan-500/10 text-cyan-400">
                      {mission.startTime ? `${formatTime(mission.startTime)} ${mission.endTime ? '- ' + formatTime(mission.endTime) : ''}` : `BY ${formatTime(mission.deadline)}`}
                    </span>
                  )}
                  <span className={cn("text-[10px] uppercase font-mono px-2 py-0.5 rounded border", getDifficultyColor(mission.difficulty))}>
                    RANK {mission.difficulty}
                  </span>
                  <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded border border-indigo-500/50 bg-indigo-500/10 text-indigo-400">
                    {mission.category}
                  </span>
                  <div className="flex items-center gap-1 ml-1">
                    {getPriorityIcon(mission.priority)}
                  </div>
                </div>
                <h3 className="text-lg font-bold text-slate-200">{mission.title}</h3>
                <p className="text-sm text-slate-400 line-clamp-2 md:line-clamp-none">{mission.description}</p>
                <div className="flex flex-wrap items-center gap-4 text-xs font-mono mt-2 pt-2 text-slate-500 border-t border-slate-800">
                  <span className="text-emerald-400 font-bold">+{mission.xpReward} XP</span>
                  <span className="text-red-400">-{mission.penalty} XP Penalty</span>
                  {mission.statReward && <span className="text-cyan-400 uppercase">+{mission.statReward}</span>}
                </div>
              </div>

              <div className="flex w-full gap-2 mt-2">
                <button 
                  onClick={() => onFail(mission)}
                  className="flex-1 p-2 border border-red-500/30 text-red-400 rounded hover:bg-red-500/20 transition-colors flex items-center justify-center group-hover:opacity-100"
                  title="Fail Mission"
                >
                  <X className="w-4 h-4" />
                </button>
                <button 
                  onClick={() => onComplete(mission)}
                  className="flex-[4] px-4 py-2 bg-cyan-500/10 border border-cyan-500/50 text-cyan-400 rounded font-mono font-bold hover:bg-cyan-500 hover:text-black transition-all flex items-center justify-center gap-2 relative overflow-hidden"
                >
                  <div className="absolute inset-0 bg-cyan-400/20 translate-y-[100%] group-hover:translate-y-0 transition-transform" />
                  <Check className="w-4 h-4 relative z-10" /> <span className="relative z-10 uppercase tracking-wider text-xs">Verify Completion</span>
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
