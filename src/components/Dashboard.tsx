import { motion } from 'motion/react';
import { UserProfile } from '../types';
import { Shield, Zap, Target, BookOpen, Brain, Activity, Clock } from 'lucide-react';
import { cn } from '../lib/utils';

export function Dashboard({ profile }: { profile: UserProfile }) {
  const percentComplete = Math.min((profile.xp / profile.xpNext) * 100, 100);

  const StatItem = ({ icon: Icon, label, value, colorClass }: any) => (
    <div className="flex flex-col items-center justify-center p-3 hud-border space-y-2">
      <Icon className={cn("w-5 h-5", colorClass)} />
      <span className="text-xs uppercase tracking-widest text-slate-400">{label}</span>
      <span className="font-mono text-xl font-bold text-slate-100">{value}</span>
    </div>
  );

  return (
    <div className="w-full flex flex-col gap-6">
      {/* Player Header */}
      <div className="flex flex-col md:flex-row items-center gap-6 p-6 hud-border">
        <div className="w-24 h-24 rounded-full border-2 border-cyan-500 system-border-glow flex items-center justify-center bg-[#0d0e15]">
          <span className="text-3xl font-bold text-cyan-400 font-mono">LV.{profile.level}</span>
        </div>
        
        <div className="flex-1 w-full space-y-4">
          <div className="flex justify-between items-end">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-white uppercase flex items-center gap-3">
                Sung Jin-Woo <span className="text-sm font-normal text-slate-400 mt-1">[Player]</span>
              </h1>
              <div className="flex items-center gap-3 mt-1 text-sm md:text-base">
                <span className="text-indigo-400 font-mono font-bold tracking-wider uppercase">RANK {profile.rank}</span>
                <span className="text-slate-500">|</span>
                <span className="text-orange-400 font-mono flex items-center gap-1">
                  <Zap className="w-3 h-3 md:w-4 md:h-4" /> {profile.streak} DAY STREAK
                </span>
                <span className="text-slate-500">|</span>
                <span className={cn("font-mono flex items-center gap-1 font-bold", profile.trustScore < 50 ? "text-red-400" : profile.trustScore < 80 ? "text-yellow-400" : "text-emerald-400")}>
                  <Shield className="w-3 h-3 md:w-4 md:h-4" /> TRUST: {profile.trustScore ?? 80}%
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-xs font-mono text-cyan-400">
              <span>XP: {profile.xp.toLocaleString()}</span>
              <span>{profile.xpNext.toLocaleString()}</span>
            </div>
            <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
              <motion.div 
                className="h-full bg-cyan-500"
                initial={{ width: 0 }}
                animate={{ width: `${percentComplete}%` }}
                transition={{ duration: 1, ease: "easeOut" }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
        <StatItem icon={Activity} label="STR" value={profile.stats.strength} colorClass="text-red-400" />
        <StatItem icon={Brain} label="INT" value={profile.stats.intelligence} colorClass="text-blue-400" />
        <StatItem icon={Shield} label="DISC" value={profile.stats.discipline} colorClass="text-emerald-400" />
        <StatItem icon={Target} label="FOC" value={profile.stats.focus} colorClass="text-purple-400" />
        <StatItem icon={BookOpen} label="KNW" value={profile.stats.knowledge} colorClass="text-yellow-400" />
        <StatItem icon={Clock} label="CNS" value={profile.stats.consistency} colorClass="text-orange-400" />
      </div>
    </div>
  );
}
