import { useState } from 'react';
import { Settings, User, Trophy, Flame, AlertTriangle, X, Check, Star, Shield, Coins, Edit2 } from 'lucide-react';
import { useGame, UserData } from '../context/GameContext';
import { motion, AnimatePresence } from 'motion/react';
import { playSound } from '../utils/audio';

const ALL_ACHIEVEMENTS = [
  { id: 'first_mission', title: 'First Blood', description: 'Complete 1 mission', condition: (u: UserData) => u.totalMissions >= 1, icon: Trophy },
  { id: 'level_5', title: 'Rising Star', description: 'Reach Level 5', condition: (u: UserData) => u.level >= 5, icon: Star },
  { id: 'level_10', title: 'Veteran Hunter', description: 'Reach Level 10', condition: (u: UserData) => u.level >= 10, icon: Shield },
  { id: 'streak_3', title: 'Consistency', description: 'Achieve a 3-day streak', condition: (u: UserData) => Math.max(u.currentStreak, u.longestStreak) >= 3, icon: Flame },
  { id: 'rich', title: 'Treasure Hunter', description: 'Earn 1000 Gold', condition: (u: UserData) => u.gold >= 1000, icon: Coins },
];

export function Profile() {
  const { userData: USER_DATA, resetApp, updateProfile, updateInterests } = useGame();
  const [showConfirmReset, setShowConfirmReset] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(USER_DATA.name);
  const [editTitle, setEditTitle] = useState(USER_DATA.title);
  const [editInterests, setEditInterests] = useState<string[]>(USER_DATA.interests || ['AI & Technology', 'Science & Innovation', 'Physics & Space']);
  const [newTopicInput, setNewTopicInput] = useState('');

  const handleSaveProfile = async () => {
    playSound('complete');
    updateProfile(editName, editTitle);
    await updateInterests(editInterests);
    setIsEditing(false);
  };

  const handleAddInterest = () => {
    const trimmed = newTopicInput.trim();
    if (!trimmed) return;
    if (editInterests.some(i => i.toLowerCase() === trimmed.toLowerCase())) return;
    setEditInterests([...editInterests, trimmed]);
    setNewTopicInput('');
  };

  const handleRemoveInterest = (topic: string) => {
    setEditInterests(editInterests.filter(i => i !== topic));
  };

  if (isEditing) {
    return (
      <div className="pb-24 pt-6 px-4 md:px-6 space-y-5 h-full overflow-y-auto bg-[#07090E] text-[#D7E2EE] font-mono">
        <div className="flex justify-between items-center border-b border-[rgba(0,217,255,0.15)] pb-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#00D9FF]" />
              <p className="text-[10px] font-bold tracking-widest text-[#00D9FF] uppercase">SYSTEM RECONFIGURATION</p>
            </div>
            <h1 className="text-lg font-bold tracking-wider text-[#D7E2EE] uppercase">EDIT OPERATIVE DATA</h1>
          </div>
          <button 
            onClick={() => setIsEditing(false)} 
            className="w-8 h-8 rounded-sm bg-[#0B1018] border border-[rgba(0,217,255,0.2)] flex justify-center items-center text-[#8292A6] hover:text-[#00D9FF]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="bg-[#0B1018] rounded-sm p-4 md:p-5 space-y-4 border border-[rgba(0,217,255,0.18)] shadow-[0_0_20px_rgba(0,217,255,0.03)]">
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold tracking-widest text-[#00D9FF] uppercase">OPERATIVE CALLSIGN</label>
            <input 
              type="text" 
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              className="w-full bg-[#07090E] border border-[rgba(0,217,255,0.2)] rounded-sm p-2.5 text-xs text-[#D7E2EE] font-bold tracking-wider focus:outline-none focus:border-[#00D9FF]"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold tracking-widest text-[#00D9FF] uppercase">DESIGNATION / TITLE</label>
            <input 
              type="text" 
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              className="w-full bg-[#07090E] border border-[rgba(0,217,255,0.2)] rounded-sm p-2.5 text-xs text-[#00D9FF] font-bold tracking-wider focus:outline-none focus:border-[#00D9FF]"
            />
          </div>

          <div className="space-y-2 pt-2 border-t border-[rgba(0,217,255,0.12)]">
            <label className="text-[10px] font-bold tracking-widest text-[#00D9FF] uppercase">
              INTEL DIGEST & NEWS INTERESTS
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Add topic (e.g. AI, Space, Physics)..."
                value={newTopicInput}
                onChange={(e) => setNewTopicInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleAddInterest();
                }}
                className="flex-1 bg-[#07090E] border border-[rgba(0,217,255,0.2)] rounded-sm px-3 py-2 text-xs text-[#D7E2EE] placeholder:text-[#536174] focus:outline-none focus:border-[#00D9FF]"
              />
              <button
                type="button"
                onClick={handleAddInterest}
                className="px-3 py-2 rounded-sm bg-[#00D9FF] text-[#07090E] text-xs font-bold uppercase tracking-wider hover:bg-[#00B8D9]"
              >
                ADD
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {editInterests.map(interest => (
                <span 
                  key={interest} 
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm bg-[#0E151E] border border-[rgba(0,217,255,0.25)] text-[#00D9FF] text-[10px] font-bold uppercase tracking-wider"
                >
                  {interest}
                  <button 
                    type="button"
                    onClick={() => handleRemoveInterest(interest)}
                    className="hover:text-rose-400 text-[#536174]"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          </div>
          
          <button 
            onClick={handleSaveProfile}
            className="w-full py-3 mt-4 rounded-sm bg-[#00D9FF] text-[#07090E] font-bold tracking-widest text-xs hover:bg-[#00B8D9] flex items-center justify-center gap-2 shadow-[0_0_15px_rgba(0,217,255,0.3)] transition-all uppercase"
          >
            <Check className="w-4 h-4" /> COMMIT RECONFIGURATION
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="pb-24 pt-6 px-4 md:px-6 space-y-5 h-full overflow-y-auto bg-[#07090E] text-[#D7E2EE] font-mono">
      {/* Header */}
      <div className="flex justify-between items-center border-b border-[rgba(0,217,255,0.15)] pb-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#00D9FF]" />
            <p className="text-[10px] font-bold tracking-widest text-[#00D9FF] uppercase">IDENTIFICATION</p>
          </div>
          <h1 className="text-lg md:text-xl font-bold tracking-wider text-[#D7E2EE] uppercase">OPERATIVE PROFILE</h1>
        </div>
        <button 
          onClick={() => {
            playSound('click');
            setIsEditing(true);
          }} 
          className="w-8 h-8 rounded-sm bg-[#0B1018] border border-[rgba(0,217,255,0.2)] flex justify-center items-center hover:border-[rgba(0,217,255,0.45)] text-[#8292A6] hover:text-[#00D9FF] transition-colors"
          title="Edit Profile"
        >
          <Settings className="w-4 h-4" />
        </button>
      </div>

      {/* Operative Identity Card */}
      <div className="bg-[#0B1018] rounded-sm p-4 md:p-5 flex items-center gap-4 relative overflow-hidden border border-[rgba(0,217,255,0.18)] shadow-[0_0_20px_rgba(0,217,255,0.03)]">
        <div className="w-16 h-16 rounded-sm bg-[#0E151E] border border-[rgba(0,217,255,0.25)] p-2 shrink-0 relative flex justify-center items-center shadow-[0_0_12px_rgba(0,217,255,0.06)]">
          <User className="w-8 h-8 text-[#00D9FF]" />
          <button 
            onClick={() => setIsEditing(true)} 
            className="absolute -bottom-1 -right-1 w-6 h-6 rounded-xs bg-[#00D9FF] text-[#07090E] flex justify-center items-center shadow-[0_0_8px_#00D9FF]"
            title="Edit"
          >
            <Edit2 className="w-3 h-3" />
          </button>
        </div>
        <div className="flex-1 min-w-0">
          <h2 className="text-base font-bold tracking-wide text-[#D7E2EE] uppercase truncate">{USER_DATA.name}</h2>
          <div className="flex flex-col gap-0.5 mt-0.5 mb-2">
             <p className="text-[10px] text-[#00D9FF] font-bold tracking-widest uppercase">{USER_DATA.title}</p>
             <p className="text-[9px] text-[#8292A6] tracking-wider uppercase">RANK: {USER_DATA.rank}</p>
          </div>
          <div className="flex justify-between text-[9px] font-bold text-[#8292A6] mb-1 uppercase">
            <span>LEVEL {USER_DATA.level}</span>
            <span>EXP {USER_DATA.exp} / {USER_DATA.expNext}</span>
          </div>
          <div className="w-full h-1 bg-[#07090E] rounded-full overflow-hidden border border-[rgba(0,217,255,0.15)]">
            <div 
              className="h-full bg-gradient-to-r from-[#00B8D9] to-[#00D9FF]"
              style={{ width: `${Math.min(100, (USER_DATA.exp / USER_DATA.expNext) * 100)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Telemetry Metrics */}
      <div className="bg-[#0B1018] rounded-sm p-4 space-y-2.5 border border-[rgba(0,217,255,0.18)]">
        <div className="flex justify-between items-center py-1 border-b border-[rgba(0,217,255,0.1)] text-xs">
          <span className="text-[10px] font-bold tracking-widest text-[#8292A6] uppercase">TOTAL OBJECTIVES</span>
          <span className="font-bold text-[#D7E2EE] tabular-nums">{USER_DATA.totalMissions}</span>
        </div>
        <div className="flex justify-between items-center py-1 border-b border-[rgba(0,217,255,0.1)] text-xs">
          <span className="text-[10px] font-bold tracking-widest text-[#8292A6] uppercase">CURRENT STREAK</span>
          <div className="flex items-center gap-1.5">
            <span className="font-bold text-[#D7E2EE] tabular-nums">{USER_DATA.currentStreak} DAYS</span>
            <Flame className={`w-3.5 h-3.5 ${USER_DATA.currentStreak > 0 ? 'text-[#00D9FF]' : 'text-[#536174]'}`} />
          </div>
        </div>
        <div className="flex justify-between items-center py-1 border-b border-[rgba(0,217,255,0.1)] text-xs">
          <span className="text-[10px] font-bold tracking-widest text-[#8292A6] uppercase">MAX RECORD</span>
          <div className="flex items-center gap-1.5">
            <span className="font-bold text-[#D7E2EE] tabular-nums">{USER_DATA.longestStreak || USER_DATA.currentStreak || 0} DAYS</span>
            <Trophy className="w-3.5 h-3.5 text-amber-400" />
          </div>
        </div>
        <div className="flex justify-between items-center py-1 border-b border-[rgba(0,217,255,0.1)] text-xs">
          <span className="text-[10px] font-bold tracking-widest text-[#8292A6] uppercase">EXP ACCUMULATION</span>
          <span className="font-bold text-[#00D9FF] tabular-nums">{USER_DATA.exp.toLocaleString()}</span>
        </div>
        <div className="flex justify-between items-center py-1 border-b border-[rgba(0,217,255,0.1)] text-xs">
          <span className="text-[10px] font-bold tracking-widest text-[#8292A6] uppercase">CREDITS (GOLD)</span>
          <span className="font-bold text-amber-400 tabular-nums">{USER_DATA.gold.toLocaleString()}</span>
        </div>
        <div className="pt-2">
          <span className="text-[10px] font-bold tracking-widest text-[#00D9FF] uppercase block mb-1.5">INTEL FEEDS</span>
          <div className="flex flex-wrap gap-1.5">
            {(!USER_DATA.interests || USER_DATA.interests.length === 0) ? (
              <span className="text-[10px] text-[#536174]">No feeds configured.</span>
            ) : (
              USER_DATA.interests.map(interest => (
                <span key={interest} className="px-2 py-0.5 rounded-sm bg-[#0E151E] border border-[rgba(0,217,255,0.2)] text-[#00D9FF] text-[9px] font-bold uppercase tracking-wider">
                  {interest}
                </span>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Achievements */}
      <div className="space-y-2.5">
        <h3 className="text-[10px] font-bold tracking-widest text-[#00D9FF] uppercase">DIRECTIVE ACCOLADES</h3>
        <div className="grid grid-cols-2 gap-2">
          {ALL_ACHIEVEMENTS.map((ach) => {
            const isUnlocked = ach.condition(USER_DATA);
            const Icon = ach.icon;
            
            return (
              <div 
                key={ach.id} 
                className={`bg-[#0B1018] rounded-sm p-3 flex flex-col items-center text-center border transition-all ${
                  isUnlocked 
                    ? 'border-[rgba(0,217,255,0.35)] shadow-[0_0_12px_rgba(0,217,255,0.05)]' 
                    : 'border-[rgba(0,217,255,0.08)] opacity-40 grayscale'
                }`}
              >
                <div className={`w-9 h-9 mb-2 rounded-sm flex justify-center items-center ${
                  isUnlocked ? 'bg-[rgba(0,217,255,0.1)] text-[#00D9FF] border border-[rgba(0,217,255,0.3)]' : 'bg-[#0E151E] text-[#536174]'
                }`}>
                  <Icon className="w-4 h-4" />
                </div>
                <span className="text-[10px] font-bold text-[#D7E2EE] uppercase leading-tight mb-0.5">{ach.title}</span>
                <span className="text-[8px] text-[#8292A6] leading-tight font-sans">{ach.description}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* System Reset Section */}
      <div className="pt-2">
        <AnimatePresence mode="wait">
          {showConfirmReset ? (
            <div className="bg-[#0B1018] rounded-sm p-4 border border-rose-500/40 flex flex-col items-center text-center space-y-3 shadow-[0_0_20px_rgba(244,63,94,0.15)]">
              <AlertTriangle className="w-6 h-6 text-rose-400" />
              <div>
                <h3 className="text-xs font-bold text-rose-400 tracking-widest uppercase mb-1">EXECUTE SYSTEM PURGE?</h3>
                <p className="text-[10px] text-[#8292A6]">All progress, missions, credentials, and telemetry will be erased.</p>
              </div>
              <div className="flex gap-2 w-full pt-1">
                <button 
                  onClick={() => setShowConfirmReset(false)}
                  className="flex-1 py-2 rounded-sm border border-[rgba(0,217,255,0.2)] bg-[#07090E] text-[#8292A6] text-[10px] font-bold tracking-wider hover:text-[#D7E2EE] uppercase"
                >
                  CANCEL
                </button>
                <button 
                  onClick={() => {
                    resetApp();
                    setShowConfirmReset(false);
                  }}
                  className="flex-1 py-2 rounded-sm bg-rose-600 text-white font-bold tracking-widest text-[10px] hover:bg-rose-500 uppercase shadow-[0_0_10px_rgba(244,63,94,0.4)]"
                >
                  CONFIRM PURGE
                </button>
              </div>
            </div>
          ) : (
            <button 
              onClick={() => setShowConfirmReset(true)}
              className="w-full py-3 rounded-sm border border-rose-500/20 text-rose-400 bg-[#0B1018] font-bold tracking-widest text-[10px] hover:border-rose-500/50 hover:bg-rose-950/20 transition-all flex items-center justify-center gap-2 uppercase"
            >
              <Settings className="w-3.5 h-3.5" /> PURGE OPERATIVE DATA
            </button>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
