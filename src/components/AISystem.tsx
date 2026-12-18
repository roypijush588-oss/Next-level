import { 
  Cpu, Calendar, Brain, Newspaper, 
  Sparkles, BookOpen, Activity, Compass, Clock,
  ArrowRight, Terminal
} from 'lucide-react';
import { useGame } from '../context/GameContext';
import { useState } from 'react';
import { NotificationsPanel } from './NotificationsPanel';
import { playSound } from '../utils/audio';

export function AISystem({ onNavigate }: { onNavigate: (screen: string, options?: { prompt?: string; mode?: string }) => void }) {
  const { userData: USER_DATA, missions: MISSIONS, notifications } = useGame();
  const [isNotifOpen, setIsNotifOpen] = useState(false);

  const unreadCount = notifications.filter(n => !n.read).length;
  const pendingMissions = MISSIONS.filter(m => m.status !== 'completed');
  const completedMissions = MISSIONS.filter(m => m.status === 'completed');

  const handleLaunchChat = (promptToSend?: string, modeToSend?: string) => {
    playSound('click');
    onNavigate('chat', { prompt: promptToSend, mode: modeToSend });
  };

  return (
    <div className="min-h-full flex flex-col p-4 md:p-6 pb-28 space-y-5 max-w-4xl mx-auto bg-[#07090E] text-[#D7E2EE] font-mono">
      {/* 1. TOP SYSTEM HEADER */}
      <div className="flex items-center justify-between bg-[#0B1018] px-4 py-3 rounded-sm border border-[rgba(0,217,255,0.18)] shadow-[0_0_15px_rgba(0,217,255,0.03)]">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-sm bg-[#0E151E] border border-[rgba(0,217,255,0.25)] flex items-center justify-center text-[#00D9FF]">
            <Cpu className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xs font-bold tracking-wider text-[#D7E2EE] uppercase">AI COMMAND CORE</h1>
              <span className="inline-flex items-center gap-1 px-1.5 py-0.2 rounded-xs text-[9px] font-bold bg-[rgba(0,217,255,0.1)] text-[#00D9FF] border border-[rgba(0,217,255,0.25)]">
                <span className="w-1 h-1 rounded-full bg-[#00D9FF] animate-pulse" /> OPERATIONAL
              </span>
            </div>
            <p className="text-[10px] text-[#8292A6]">
              LEVEL {USER_DATA.level} · {USER_DATA.rank}
            </p>
          </div>
        </div>

        {/* Header Right Actions */}
        <div className="flex items-center gap-2">
          <button 
            onClick={() => { playSound('navigate'); onNavigate('chat_history'); }}
            className="w-8 h-8 rounded-sm bg-[#0E151E] hover:border-[rgba(0,217,255,0.45)] border border-[rgba(0,217,255,0.18)] transition-all flex items-center justify-center text-[#8292A6] hover:text-[#00D9FF]"
            title="Chat History"
          >
            <Clock className="w-3.5 h-3.5" />
          </button>
          
          <button 
            onClick={() => setIsNotifOpen(true)}
            className="relative w-8 h-8 rounded-sm bg-[#0E151E] hover:border-[rgba(0,217,255,0.45)] border border-[rgba(0,217,255,0.18)] transition-all flex items-center justify-center text-[#8292A6] hover:text-[#00D9FF]"
            title="System Intel & Notifications"
          >
            <Newspaper className="w-3.5 h-3.5" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-[#00D9FF] shadow-[0_0_6px_#00D9FF]" />
            )}
          </button>
        </div>
      </div>

      {/* 2. OPERATIONAL SUMMARY */}
      <div className="flex justify-between items-center px-1">
        <div>
          <p className="text-[10px] text-[#536174] uppercase tracking-wider">COMMAND CONSOLE</p>
          <h2 className="text-sm font-bold text-[#D7E2EE] uppercase">
            OPERATOR: <span className="text-[#00D9FF]">{USER_DATA.name}</span>
          </h2>
        </div>
        <div className="flex items-center gap-2 text-[10px]">
          <span className="text-emerald-400 bg-emerald-950/20 border border-emerald-500/30 px-2 py-0.5 rounded-sm">
            {completedMissions.length} DONE
          </span>
          <span className="text-[#00D9FF] bg-[rgba(0,217,255,0.08)] border border-[rgba(0,217,255,0.2)] px-2 py-0.5 rounded-sm">
            {pendingMissions.length} PENDING
          </span>
        </div>
      </div>

      {/* 3. HERO AI TERMINAL ENGINE */}
      <div className="bg-[#0B1018] rounded-sm p-4 md:p-5 border border-[rgba(0,217,255,0.25)] shadow-[0_0_20px_rgba(0,217,255,0.05)] space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-sm bg-[rgba(0,217,255,0.1)] border border-[rgba(0,217,255,0.4)] flex items-center justify-center text-[#00D9FF] shadow-[0_0_12px_rgba(0,217,255,0.2)] shrink-0">
            <Terminal className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-[#00D9FF] tracking-wider uppercase">AI OMNI TUTOR & TERMINAL</h3>
              <span className="text-[9px] font-bold bg-[#0E151E] text-[#00D9FF] border border-[rgba(0,217,255,0.3)] px-1.5 py-0.2 rounded-xs uppercase">
                READY
              </span>
            </div>
            <p className="text-[11px] text-[#8292A6] mt-0.5 font-sans">
              Interactive physics simulation, study sheets, and live voice terminal.
            </p>
          </div>
        </div>

        {/* Feature Tags */}
        <div className="flex flex-wrap gap-1.5 font-mono text-[9px]">
          <span className="px-2 py-0.5 rounded-sm bg-[#0E151E] border border-[rgba(0,217,255,0.15)] text-[#8292A6]">
            [ STUDY SHEETS ]
          </span>
          <span className="px-2 py-0.5 rounded-sm bg-[#0E151E] border border-[rgba(0,217,255,0.15)] text-[#8292A6]">
            [ DUAL-ENGINE VOICE ]
          </span>
          <span className="px-2 py-0.5 rounded-sm bg-[#0E151E] border border-[rgba(0,217,255,0.15)] text-[#8292A6]">
            [ PHYSICS SIMULATORS ]
          </span>
        </div>

        {/* Launch Triggers */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
          <button
            onClick={() => handleLaunchChat()}
            className="py-3 px-4 rounded-sm bg-[#00D9FF] text-[#07090E] font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-[0_0_15px_rgba(0,217,255,0.3)] hover:bg-[#00B8D9] active:scale-98 uppercase"
          >
            <Sparkles className="w-4 h-4 fill-current" />
            <span>LAUNCH AI TERMINAL</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={() => handleLaunchChat(undefined, 'live')}
            className="py-3 px-4 rounded-sm bg-[#0E151E] hover:bg-[rgba(0,217,255,0.1)] border border-[rgba(0,217,255,0.3)] text-[#00D9FF] font-bold text-xs flex items-center justify-center gap-2 transition-all active:scale-98 uppercase"
          >
            <Activity className="w-4 h-4" />
            <span>HANDS-FREE VOICE</span>
          </button>
        </div>
      </div>

      {/* 4. ACADEMIC SYSTEMS BENTO */}
      <div className="space-y-2.5">
        <h3 className="text-[10px] font-bold text-[#00D9FF] uppercase tracking-wider">
          TACTICAL SUBSYSTEMS
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <button 
            onClick={() => {
              playSound('click');
              onNavigate('quiz_hub');
            }} 
            className="p-3 rounded-sm bg-[#0B1018] border border-[rgba(0,217,255,0.18)] hover:border-[rgba(0,217,255,0.45)] transition-all flex flex-col justify-between text-left group"
          >
            <div className="w-7 h-7 rounded-sm bg-[#0E151E] text-[#00D9FF] flex items-center justify-center border border-[rgba(0,217,255,0.2)]">
              <Brain className="w-3.5 h-3.5" />
            </div>
            <div className="mt-2.5">
              <span className="text-xs font-bold text-[#D7E2EE] block uppercase">QUIZ HUB</span>
              <span className="text-[9px] text-[#8292A6] block mt-0.5">Active recall</span>
            </div>
          </button>

          <button 
            onClick={() => {
              playSound('click');
              onNavigate('mistakes');
            }} 
            className="p-3 rounded-sm bg-[#0B1018] border border-[rgba(0,217,255,0.18)] hover:border-rose-500/40 transition-all flex flex-col justify-between text-left group"
          >
            <div className="w-7 h-7 rounded-sm bg-[#0E151E] text-rose-400 flex items-center justify-center border border-rose-500/30">
              <BookOpen className="w-3.5 h-3.5" />
            </div>
            <div className="mt-2.5">
              <span className="text-xs font-bold text-[#D7E2EE] block uppercase">MISTAKE LOG</span>
              <span className="text-[9px] text-[#8292A6] block mt-0.5">Error loops</span>
            </div>
          </button>

          <button 
            onClick={() => {
              playSound('click');
              onNavigate('mastery');
            }} 
            className="p-3 rounded-sm bg-[#0B1018] border border-[rgba(0,217,255,0.18)] hover:border-[rgba(0,217,255,0.45)] transition-all flex flex-col justify-between text-left group"
          >
            <div className="w-7 h-7 rounded-sm bg-[#0E151E] text-[#00D9FF] flex items-center justify-center border border-[rgba(0,217,255,0.2)]">
              <Compass className="w-3.5 h-3.5" />
            </div>
            <div className="mt-2.5">
              <span className="text-xs font-bold text-[#D7E2EE] block uppercase">RADAR</span>
              <span className="text-[9px] text-[#8292A6] block mt-0.5">Weakness map</span>
            </div>
          </button>

          <button 
            onClick={() => {
              playSound('click');
              onNavigate('routine');
            }} 
            className="p-3 rounded-sm bg-[#0B1018] border border-[rgba(0,217,255,0.18)] hover:border-[rgba(0,217,255,0.45)] transition-all flex flex-col justify-between text-left group"
          >
            <div className="w-7 h-7 rounded-sm bg-[#0E151E] text-amber-400 flex items-center justify-center border border-amber-500/30">
              <Calendar className="w-3.5 h-3.5" />
            </div>
            <div className="mt-2.5">
              <span className="text-xs font-bold text-[#D7E2EE] block uppercase">PLANNER</span>
              <span className="text-[9px] text-[#8292A6] block mt-0.5">Routine AI</span>
            </div>
          </button>
        </div>
      </div>

      <NotificationsPanel isOpen={isNotifOpen} onClose={() => setIsNotifOpen(false)} />
    </div>
  );
}
