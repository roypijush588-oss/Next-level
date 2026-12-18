import { 
  Bell, Shield, Trophy, Activity, Brain, Target, Book, Dumbbell, User, 
  CheckCircle2, Droplet, BookOpen, Loader2, Radar, Zap, ChevronRight,
  FlaskConical, Sparkles, Terminal
} from 'lucide-react';
import { motion } from 'motion/react';
import { useGame } from '../context/GameContext';
import { useState } from 'react';
import { NotificationsPanel } from './NotificationsPanel';
import { LearningLoopService } from '../services/learningLoopService';
import { playSound } from '../utils/audio';

const icons: Record<string, any> = {
  'book': Book,
  'dumbbell': Dumbbell,
  'book-open': BookOpen,
  'droplet': Droplet,
  'user': User
};

export function Home({ onNavigate }: { onNavigate?: (screen: string) => void }) {
  const { userData: USER_DATA, missions: MISSIONS, completeMission, notifications, isSyncingNews } = useGame();
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const statKeys = Object.keys(USER_DATA.stats) as Array<keyof typeof USER_DATA.stats>;

  const todayFormatted = new Date(new Date().getTime() - new Date().getTimezoneOffset() * 60000).toISOString().split('T')[0];
  const todayMissions = MISSIONS.filter(m => m.date === todayFormatted);
  const displayMissions = todayMissions.length > 0 ? todayMissions : MISSIONS.slice(0, 5);

  const unreadCount = notifications.filter(n => !n.read).length;
  const mistakes = LearningLoopService.getMistakes();
  const unmasteredMistakesCount = mistakes.filter(m => !m.mastered).length;

  const handleMissionComplete = (id: number | string) => {
    playSound('complete');
    completeMission(id);
  };

  const xpPercent = Math.min(100, Math.round((USER_DATA.exp / Math.max(1, USER_DATA.expNext)) * 100));
  const completedTodayCount = displayMissions.filter(m => m.status === 'completed').length;
  const todayProgressPercent = displayMissions.length > 0 
    ? Math.round((completedTodayCount / displayMissions.length) * 100) 
    : 0;

  return (
    <div className="pb-24 pt-6 px-4 md:px-6 space-y-6 bg-[#07090E] min-h-screen text-[#D7E2EE] font-mono">
      {/* 1. TOP SYSTEM HEADER */}
      <div className="flex justify-between items-center border-b border-[rgba(0,217,255,0.15)] pb-4">
        <div className="flex gap-3 items-center">
          <div className="w-12 h-12 rounded-sm bg-[#0B1018] border border-[rgba(0,217,255,0.25)] flex justify-center items-center shadow-[0_0_12px_rgba(0,217,255,0.06)] shrink-0">
            <User className="w-6 h-6 text-[#00D9FF]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#00D9FF] shadow-[0_0_6px_#00D9FF] animate-pulse" />
              <p className="text-[10px] text-[#00D9FF] font-bold tracking-widest uppercase">
                OPERATIVE CONSOLE
              </p>
            </div>
            <h1 className="text-lg md:text-xl font-bold tracking-wide text-[#D7E2EE]">
              {USER_DATA.name}
            </h1>
            <p className="text-[11px] text-[#8292A6] uppercase tracking-wider">
              {USER_DATA.rank} · {USER_DATA.title}
            </p>
          </div>
        </div>

        <button 
          onClick={() => {
            playSound('click');
            setIsNotifOpen(true);
          }}
          className="w-10 h-10 rounded-sm bg-[#0B1018] border border-[rgba(0,217,255,0.22)] flex justify-center items-center relative hover:border-[rgba(0,217,255,0.5)] hover:bg-[rgba(0,217,255,0.05)] transition-all shadow-[0_0_10px_rgba(0,217,255,0.05)]"
          title="System Notifications"
        >
          {isSyncingNews ? (
            <Loader2 className="w-4 h-4 text-[#00D9FF] animate-spin" />
          ) : (
            <Bell className="w-4 h-4 text-[#8292A6]" />
          )}
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#00D9FF] text-[#07090E] text-[9px] font-bold flex items-center justify-center rounded-xs shadow-[0_0_8px_#00D9FF]">
              {unreadCount}
            </span>
          )}
        </button>
      </div>

      <NotificationsPanel isOpen={isNotifOpen} onClose={() => setIsNotifOpen(false)} />

      {/* 2. PRIMARY CONTENT / OPERATIVE CORE STATUS */}
      <div className="bg-[#0B1018] border border-[rgba(0,217,255,0.18)] rounded-sm p-4 md:p-5 shadow-[0_0_20px_rgba(0,217,255,0.03)] space-y-4">
        <div className="flex justify-between items-start">
          <div>
            <p className="text-[10px] font-bold tracking-widest text-[#00D9FF] uppercase mb-0.5">
              CLEARANCE TIER
            </p>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl md:text-4xl font-bold tracking-tight text-[#D7E2EE]">
                LEVEL {USER_DATA.level}
              </span>
            </div>
          </div>
          <div className="flex flex-col items-end gap-1">
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-sm bg-[#0E151E] border border-[rgba(0,217,255,0.3)] text-[10px] font-bold text-[#00D9FF] shadow-[0_0_10px_rgba(0,217,255,0.05)]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#00D9FF] animate-pulse" />
              <span>{USER_DATA.currentStreak} DAY STREAK</span>
            </div>
          </div>
        </div>

        {/* Futuristic XP Progress Bar */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-[11px] text-[#8292A6]">
            <span className="text-[#00D9FF] font-bold">[ PROGRESSION {xpPercent}% ]</span>
            <span>{USER_DATA.exp} / {USER_DATA.expNext} XP</span>
          </div>
          <div className="w-full h-1.5 bg-[#07090E] rounded-full overflow-hidden border border-[rgba(0,217,255,0.15)]">
            <motion.div 
              className="h-full bg-gradient-to-r from-[#00B8D9] to-[#00D9FF] shadow-[0_0_8px_rgba(0,217,255,0.6)]"
              initial={{ width: 0 }}
              animate={{ width: `${xpPercent}%` }}
              transition={{ duration: 0.6, ease: "easeOut" }}
            />
          </div>
        </div>

        {/* Telemetry Metrics Row */}
        <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[rgba(0,217,255,0.12)]">
          <div className="bg-[#0E151E] border border-[rgba(0,217,255,0.12)] rounded-sm p-2.5">
            <p className="text-[9px] text-[#536174] uppercase tracking-wider">MERIT</p>
            <p className="text-sm md:text-base font-bold text-[#D7E2EE] tabular-nums mt-0.5">
              {USER_DATA.gold.toLocaleString()}
            </p>
          </div>
          <div className="bg-[#0E151E] border border-[rgba(0,217,255,0.12)] rounded-sm p-2.5">
            <p className="text-[9px] text-[#536174] uppercase tracking-wider">FOCUS</p>
            <p className="text-sm md:text-base font-bold text-[#00D9FF] tabular-nums mt-0.5">
              {USER_DATA.systemPoints.toLocaleString()}
            </p>
          </div>
          <div className="bg-[#0E151E] border border-[rgba(0,217,255,0.12)] rounded-sm p-2.5">
            <p className="text-[9px] text-[#536174] uppercase tracking-wider">STREAK</p>
            <p className="text-sm md:text-base font-bold text-[#D7E2EE] tabular-nums mt-0.5">
              {USER_DATA.currentStreak} <span className="text-[10px] text-[#8292A6]">DAYS</span>
            </p>
          </div>
        </div>
      </div>

      {/* 3. TACTICAL COMMAND ENGINES */}
      {onNavigate && (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#00D9FF]" />
            <h2 className="text-[11px] font-bold tracking-widest text-[#00D9FF] uppercase">
              TACTICAL COMMAND ENGINES
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              onClick={() => onNavigate('quiz_hub')}
              className="bg-[#0B1018] border border-[rgba(0,217,255,0.18)] hover:border-[rgba(0,217,255,0.45)] hover:shadow-[0_0_15px_rgba(0,217,255,0.06)] rounded-sm p-3.5 text-left transition-all flex items-center justify-between group"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-sm bg-[#0E151E] border border-[rgba(0,217,255,0.2)] flex items-center justify-center text-[#00D9FF] group-hover:shadow-[0_0_10px_rgba(0,217,255,0.3)] transition-all">
                  <Brain className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-xs font-bold text-[#D7E2EE] block group-hover:text-[#00D9FF] transition-colors">
                    QUIZ HUB
                  </span>
                  <span className="text-[10px] text-[#8292A6] block font-sans">
                    Active recall & diagnostic tests
                  </span>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#536174] group-hover:text-[#00D9FF] transition-colors" />
            </button>

            <button
              onClick={() => onNavigate('mastery')}
              className="bg-[#0B1018] border border-[rgba(0,217,255,0.18)] hover:border-[rgba(0,217,255,0.45)] hover:shadow-[0_0_15px_rgba(0,217,255,0.06)] rounded-sm p-3.5 text-left transition-all flex items-center justify-between group"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-sm bg-[#0E151E] border border-[rgba(0,217,255,0.2)] flex items-center justify-center text-[#00D9FF] group-hover:shadow-[0_0_10px_rgba(0,217,255,0.3)] transition-all">
                  <Radar className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-xs font-bold text-[#D7E2EE] block group-hover:text-[#00D9FF] transition-colors">
                    WEAKNESS RADAR
                  </span>
                  <span className="text-[10px] text-[#8292A6] block font-sans">
                    Syllabus mastery telemetry
                  </span>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#536174] group-hover:text-[#00D9FF] transition-colors" />
            </button>

            <button
              onClick={() => onNavigate('mistakes')}
              className="bg-[#0B1018] border border-[rgba(0,217,255,0.18)] hover:border-rose-500/40 rounded-sm p-3.5 text-left transition-all flex items-center justify-between group"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-sm bg-[#0E151E] border border-rose-500/25 flex items-center justify-center text-rose-400 group-hover:shadow-[0_0_10px_rgba(244,63,94,0.3)] transition-all">
                  <BookOpen className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-xs font-bold text-[#D7E2EE] block group-hover:text-rose-400 transition-colors">
                    MISTAKE LOG
                  </span>
                  <span className="text-[10px] text-[#8292A6] block font-sans">
                    Targeted error-fixing loops
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {unmasteredMistakesCount > 0 && (
                  <span className="text-[9px] px-1.5 py-0.5 rounded-sm bg-rose-500/20 border border-rose-500/30 text-rose-400 font-bold">
                    {unmasteredMistakesCount} DUE
                  </span>
                )}
                <ChevronRight className="w-4 h-4 text-[#536174] group-hover:text-rose-400 transition-colors" />
              </div>
            </button>

            <button
              onClick={() => onNavigate('physics_sandbox')}
              className="bg-[#0B1018] border border-[rgba(0,217,255,0.18)] hover:border-[rgba(0,217,255,0.45)] hover:shadow-[0_0_15px_rgba(0,217,255,0.06)] rounded-sm p-3.5 text-left transition-all flex items-center justify-between group"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-sm bg-[#0E151E] border border-[rgba(0,217,255,0.2)] flex items-center justify-center text-[#00D9FF] group-hover:shadow-[0_0_10px_rgba(0,217,255,0.3)] transition-all">
                  <FlaskConical className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-xs font-bold text-[#D7E2EE] block group-hover:text-[#00D9FF] transition-colors">
                    SIMULATION LABS
                  </span>
                  <span className="text-[10px] text-[#8292A6] block font-sans">
                    Tactile physics controllers
                  </span>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#536174] group-hover:text-[#00D9FF] transition-colors" />
            </button>

            <button
              onClick={() => onNavigate('chat')}
              className="bg-[#0B1018] border border-[rgba(0,217,255,0.25)] hover:border-[#00D9FF] hover:shadow-[0_0_20px_rgba(0,217,255,0.1)] rounded-sm p-3.5 text-left transition-all flex items-center justify-between group sm:col-span-2"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-sm bg-[rgba(0,217,255,0.1)] border border-[rgba(0,217,255,0.45)] flex items-center justify-center text-[#00D9FF] shadow-[0_0_10px_rgba(0,217,255,0.3)]">
                  <Terminal className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-xs font-bold text-[#00D9FF] block">
                    AI OMNI TERMINAL & VOICE
                  </span>
                  <span className="text-[10px] text-[#8292A6] block font-sans">
                    Autonomous voice command console & omni tutor
                  </span>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#00D9FF] transition-colors" />
            </button>
          </div>
        </div>
      )}

      {/* 4. CORE ATTRIBUTES */}
      <div className="bg-[#0B1018] border border-[rgba(0,217,255,0.18)] rounded-sm p-4 md:p-5 space-y-3.5">
        <div className="flex justify-between items-center pb-2 border-b border-[rgba(0,217,255,0.12)]">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#00D9FF]" />
            <h2 className="text-[11px] font-bold tracking-widest text-[#00D9FF] uppercase">
              CORE ATTRIBUTES
            </h2>
          </div>
          <span className="text-[9px] font-bold text-[#00D9FF] bg-[rgba(0,217,255,0.1)] border border-[rgba(0,217,255,0.25)] px-2 py-0.5 rounded-sm uppercase">
            POOL: {USER_DATA.statPoints} PTS
          </span>
        </div>

        <div className="space-y-3">
          {statKeys.map((stat) => (
            <div key={stat} className="flex items-center gap-3 text-xs">
              <span className="w-24 text-[10px] font-bold tracking-wider uppercase text-[#8292A6]">
                {stat}
              </span>
              <div className="flex-1 h-1.5 bg-[#07090E] rounded-full overflow-hidden border border-[rgba(0,217,255,0.12)]">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${(USER_DATA.stats[stat] / 100) * 100}%` }}
                  transition={{ duration: 0.8 }}
                  className="h-full bg-gradient-to-r from-[#00B8D9] to-[#00D9FF]"
                />
              </div>
              <span className="w-8 text-right text-xs font-bold text-[#D7E2EE] tabular-nums">
                {USER_DATA.stats[stat]}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* 5. TODAY'S OBJECTIVES SUMMARY */}
      <div className="space-y-3">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#00D9FF]" />
            <h2 className="text-[11px] font-bold tracking-widest text-[#00D9FF] uppercase">
              TODAY'S TIMELINE DIRECTIVES
            </h2>
          </div>
          <span className="text-[10px] text-[#8292A6]">
            [ {completedTodayCount}/{displayMissions.length} COMPLETED ]
          </span>
        </div>

        <div className="space-y-2">
          {displayMissions.map((mission) => {
            const isCompleted = mission.status === 'completed';
            const Icon = icons[mission.icon] || Activity;
            
            return (
              <div 
                key={mission.id}
                onClick={() => handleMissionComplete(mission.id)}
                className={`p-3 rounded-sm flex items-center gap-3 border transition-all cursor-pointer ${
                  isCompleted 
                    ? 'bg-[#0B1018]/50 border-[rgba(0,217,255,0.08)] opacity-60' 
                    : 'bg-[#0B1018] border-[rgba(0,217,255,0.18)] hover:border-[rgba(0,217,255,0.45)]'
                }`}
              >
                <div className={`w-8 h-8 rounded-sm flex items-center justify-center shrink-0 border ${
                  isCompleted 
                    ? 'bg-[#07090E] border-slate-800 text-[#536174]' 
                    : 'bg-[#0E151E] border-[rgba(0,217,255,0.2)] text-[#00D9FF]'
                }`}>
                  <Icon className="w-4 h-4" />
                </div>

                <div className="flex-1 min-w-0">
                  <h3 className={`text-xs font-bold truncate ${
                    isCompleted ? 'text-[#536174] line-through' : 'text-[#D7E2EE]'
                  }`}>
                    {mission.title}
                  </h3>
                  <div className="flex items-center gap-2 text-[10px] text-[#8292A6] mt-0.5">
                    <span className="text-[#00D9FF]">{mission.category}</span>
                    <span>·</span>
                    <span>{mission.duration}</span>
                  </div>
                </div>

                <div className="shrink-0">
                  {isCompleted ? (
                    <div className="w-6 h-6 rounded-sm bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    </div>
                  ) : (
                    <div className="w-6 h-6 rounded-sm border border-[rgba(0,217,255,0.25)] hover:border-[#00D9FF] flex items-center justify-center transition-colors">
                      <div className="w-1.5 h-1.5 rounded-full bg-[#00D9FF]/40" />
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
