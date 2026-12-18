import { useState, useMemo } from 'react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import { Activity, Plus, TrendingUp, Zap, Target, Flame, Trophy } from 'lucide-react';
import { useGame, Stats as StatsType } from '../context/GameContext';
import { motion, AnimatePresence } from 'motion/react';
import { playSound } from '../utils/audio';

export function Stats() {
  const { userData: USER_DATA, allocateStat } = useGame();
  const [activeTab, setActiveTab] = useState<'ALL STATS' | 'GROWTH'>('ALL STATS');

  const chartData = [
    { subject: 'STRENGTH', A: USER_DATA.stats.strength, fullMark: 100 },
    { subject: 'AGILITY', A: USER_DATA.stats.agility, fullMark: 100 },
    { subject: 'INTELLIGENCE', A: USER_DATA.stats.intelligence, fullMark: 100 },
    { subject: 'FOCUS', A: USER_DATA.stats.focus, fullMark: 100 },
    { subject: 'DISCIPLINE', A: USER_DATA.stats.discipline, fullMark: 100 },
    { subject: 'ENDURANCE', A: USER_DATA.stats.endurance, fullMark: 100 },
  ];

  const growthData = useMemo(() => {
    const data = [];
    const maxLevel = Math.max(5, USER_DATA.level);
    for (let i = 1; i <= maxLevel; i++) {
      const factor = i / maxLevel;
      data.push({
        level: `Lv ${i}`,
        Total: Math.floor(60 + ((
          USER_DATA.stats.strength + USER_DATA.stats.agility + 
          USER_DATA.stats.intelligence + USER_DATA.stats.focus + 
          USER_DATA.stats.discipline + USER_DATA.stats.endurance
        ) - 60) * factor),
      });
    }
    return data;
  }, [USER_DATA]);

  const totalStats = (Object.values(USER_DATA.stats) as number[]).reduce((a, b) => a + b, 0);

  const handleAllocate = (stat: keyof StatsType) => {
    playSound('click');
    allocateStat(stat);
  };

  return (
    <div className="pb-24 pt-6 px-4 md:px-6 space-y-5 h-full overflow-y-auto bg-[#07090E] text-[#D7E2EE] font-mono">
      {/* Header */}
      <div className="flex justify-between items-center border-b border-[rgba(0,217,255,0.15)] pb-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#00D9FF] shadow-[0_0_6px_#00D9FF]" />
            <p className="text-[10px] font-bold tracking-widest text-[#00D9FF] uppercase">DIAGNOSTICS</p>
          </div>
          <h1 className="text-lg md:text-xl font-bold tracking-wider text-[#D7E2EE] uppercase">STATS & TELEMETRY</h1>
        </div>
        <div className="text-[10px] text-[#8292A6] px-2.5 py-1 rounded-sm bg-[#0B1018] border border-[rgba(0,217,255,0.2)]">
          [ LIVE HUD ]
        </div>
      </div>

      {/* Streak and Consistency Highlights */}
      <div className="grid grid-cols-2 gap-2.5">
        <div className="bg-[#0B1018] rounded-sm p-3.5 border border-[rgba(0,217,255,0.18)] shadow-[0_0_15px_rgba(0,217,255,0.03)] flex items-center gap-3">
          <div className="w-9 h-9 rounded-sm bg-[#0E151E] flex items-center justify-center shrink-0 border border-[rgba(0,217,255,0.2)]">
            <Flame className="w-4 h-4 text-[#00D9FF]" />
          </div>
          <div>
            <p className="text-[9px] font-bold tracking-widest text-[#536174] uppercase">CURRENT STREAK</p>
            <p className="text-base font-bold text-[#D7E2EE]">{USER_DATA.currentStreak} <span className="text-[10px] font-normal text-[#8292A6]">DAYS</span></p>
          </div>
        </div>

        <div className="bg-[#0B1018] rounded-sm p-3.5 border border-[rgba(0,217,255,0.18)] shadow-[0_0_15px_rgba(0,217,255,0.03)] flex items-center gap-3">
          <div className="w-9 h-9 rounded-sm bg-[#0E151E] flex items-center justify-center shrink-0 border border-[rgba(0,217,255,0.2)]">
            <Trophy className="w-4 h-4 text-amber-400" />
          </div>
          <div>
            <p className="text-[9px] font-bold tracking-widest text-[#536174] uppercase">MAX RECORD</p>
            <p className="text-base font-bold text-[#D7E2EE]">{USER_DATA.longestStreak || USER_DATA.currentStreak || 0} <span className="text-[10px] font-normal text-[#8292A6]">DAYS</span></p>
          </div>
        </div>
      </div>

      {/* Segmented Tab Controls */}
      <div className="flex border-b border-[rgba(0,217,255,0.18)] gap-4">
        {(['ALL STATS', 'GROWTH'] as const).map((tab) => {
          const isActive = activeTab === tab;
          return (
            <button 
              key={tab}
              onClick={() => {
                playSound('navigate');
                setActiveTab(tab);
              }}
              className={`pb-2 text-[11px] font-bold tracking-wider relative transition-all ${
                isActive ? 'text-[#00D9FF]' : 'text-[#8292A6] hover:text-[#D7E2EE]'
              }`}
            >
              <span>{tab}</span>
              {isActive && (
                <div className="absolute bottom-[-1px] left-0 right-0 h-[2px] bg-[#00D9FF] shadow-[0_0_8px_#00D9FF]" />
              )}
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'ALL STATS' ? (
          <div className="space-y-4">
            {/* Radar Telemetry Card */}
            <div className="bg-[#0B1018] rounded-sm p-4 border border-[rgba(0,217,255,0.18)] shadow-[0_0_20px_rgba(0,217,255,0.03)]">
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius="65%" data={chartData}>
                    <PolarGrid stroke="rgba(0, 217, 255, 0.15)" />
                    <PolarAngleAxis 
                      dataKey="subject" 
                      tick={{ fill: '#8292A6', fontSize: 9, fontWeight: 700, letterSpacing: '0.05em' }} 
                    />
                    <Radar
                      name="Stats"
                      dataKey="A"
                      stroke="#00D9FF"
                      strokeWidth={1.5}
                      fill="#00D9FF"
                      fillOpacity={0.25}
                      isAnimationActive={true}
                      animationDuration={1200}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Stat Breakdown Panel */}
            <div className="bg-[#0B1018] rounded-sm p-4 border border-[rgba(0,217,255,0.18)] space-y-4">
              <div className="flex justify-between items-center pb-2 border-b border-[rgba(0,217,255,0.12)]">
                <h2 className="text-[10px] font-bold tracking-widest text-[#00D9FF] uppercase">ATTRIBUTE MATRIX</h2>
                {USER_DATA.statPoints > 0 && (
                  <span className="text-[9px] font-bold text-[#00D9FF] bg-[rgba(0,217,255,0.1)] border border-[rgba(0,217,255,0.3)] px-2 py-0.5 rounded-sm animate-pulse">
                    {USER_DATA.statPoints} POINTS UNALLOCATED
                  </span>
                )}
              </div>

              <div className="space-y-3.5">
                {(Object.keys(USER_DATA.stats) as Array<keyof StatsType>).map((stat) => (
                  <div key={stat} className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-sm bg-[#0E151E] flex items-center justify-center border border-[rgba(0,217,255,0.15)] text-[#00D9FF]">
                          <Activity className="w-3.5 h-3.5" />
                        </div>
                        <div>
                          <p className="text-[11px] font-bold tracking-wider uppercase text-[#D7E2EE]">{stat}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <p className="text-xs font-bold text-[#D7E2EE] tabular-nums">
                          {USER_DATA.stats[stat]} <span className="text-[#536174] text-[10px]">/ 100</span>
                        </p>
                        {USER_DATA.statPoints > 0 && (
                          <button 
                            onClick={() => handleAllocate(stat)}
                            className="w-6 h-6 rounded-sm bg-[rgba(0,217,255,0.1)] border border-[rgba(0,217,255,0.35)] flex items-center justify-center text-[#00D9FF] hover:bg-[#00D9FF] hover:text-[#07090E] transition-all shadow-[0_0_8px_rgba(0,217,255,0.2)]"
                            title="Allocate Point"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                    <div className="w-full h-1.5 bg-[#07090E] rounded-full overflow-hidden border border-[rgba(0,217,255,0.12)]">
                      <div 
                        className="h-full bg-gradient-to-r from-[#00B8D9] to-[#00D9FF] shadow-[0_0_6px_#00D9FF] transition-all duration-700 ease-out"
                        style={{ width: `${USER_DATA.stats[stat]}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-3.5">
            <div className="bg-[#0B1018] rounded-sm p-4 border border-[rgba(0,217,255,0.18)]">
              <h2 className="text-[10px] font-bold tracking-widest text-[#00D9FF] mb-4 uppercase">PROGRESSION TRAJECTORY</h2>
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={growthData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(0, 217, 255, 0.1)" vertical={false} />
                    <XAxis 
                      dataKey="level" 
                      tick={{ fill: '#8292A6', fontSize: 9 }} 
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis 
                      domain={['dataMin - 10', 'dataMax + 10']} 
                      tick={{ fill: '#8292A6', fontSize: 9 }}
                      axisLine={false}
                      tickLine={false}
                      width={28}
                    />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#0B1018', border: '1px solid rgba(0,217,255,0.3)', borderRadius: '4px', color: '#D7E2EE', fontSize: '11px', fontFamily: 'monospace' }}
                      itemStyle={{ color: '#00D9FF' }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="Total" 
                      stroke="#00D9FF" 
                      strokeWidth={2} 
                      dot={{ fill: '#07090E', stroke: '#00D9FF', strokeWidth: 2, r: 3 }}
                      activeDot={{ fill: '#00D9FF', stroke: '#fff', r: 5 }}
                      isAnimationActive={true}
                      animationDuration={1200}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="bg-[#0B1018] rounded-sm p-3.5 border border-[rgba(0,217,255,0.18)]">
                <div className="flex items-center gap-1.5 mb-1 text-[9px] text-[#536174] uppercase">
                  <Target className="w-3.5 h-3.5 text-[#00D9FF]" />
                  <span>TOTAL STATS</span>
                </div>
                <span className="text-2xl font-bold text-[#D7E2EE] tabular-nums">{totalStats}</span>
                <p className="text-[10px] text-emerald-400 mt-0.5">+{totalStats - 60} FROM BASE</p>
              </div>
              
              <div className="bg-[#0B1018] rounded-sm p-3.5 border border-[rgba(0,217,255,0.18)]">
                <div className="flex items-center gap-1.5 mb-1 text-[9px] text-[#536174] uppercase">
                  <Zap className="w-3.5 h-3.5 text-amber-400" />
                  <span>LEVEL UPS</span>
                </div>
                <span className="text-2xl font-bold text-[#D7E2EE] tabular-nums">{USER_DATA.level - 1}</span>
                <p className="text-[10px] text-[#00D9FF] mt-0.5">{(USER_DATA.level - 1) * 3} POINTS GAINED</p>
              </div>
            </div>
            
            <div className="bg-[#0B1018] rounded-sm p-3.5 border border-[rgba(0,217,255,0.18)]">
               <h3 className="text-[10px] font-bold tracking-widest text-[#00D9FF] mb-2.5 uppercase">SYSTEM ACQUISITION LOGS</h3>
               <div className="space-y-2 text-xs">
                 <div className="flex items-center justify-between py-1 border-b border-[rgba(0,217,255,0.1)]">
                   <div className="flex items-center gap-2">
                     <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
                     <span className="text-[#8292A6]">Objective Completions</span>
                   </div>
                   <span className="font-bold text-emerald-400">+{Math.max(0, totalStats - 60 - ((USER_DATA.level - 1) * 3 - USER_DATA.statPoints))} PTS</span>
                 </div>
                 <div className="flex items-center justify-between py-1">
                   <div className="flex items-center gap-2">
                     <Plus className="w-3.5 h-3.5 text-[#00D9FF]" />
                     <span className="text-[#8292A6]">Tactical Allocations</span>
                   </div>
                   <span className="font-bold text-[#00D9FF]">+{Math.max(0, ((USER_DATA.level - 1) * 3) - USER_DATA.statPoints)} PTS</span>
                 </div>
               </div>
            </div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
