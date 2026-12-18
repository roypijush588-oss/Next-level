import { Home, ListTodo, Brain, BarChart3, User } from 'lucide-react';
import { motion } from 'motion/react';

interface BottomNavProps {
  currentTab: string;
  setTab: (tab: string) => void;
}

export function BottomNav({ currentTab, setTab }: BottomNavProps) {
  const tabs = [
    { id: 'home', icon: Home, label: 'HOME' },
    { id: 'missions', icon: ListTodo, label: 'PLANNER' },
    { id: 'ai', icon: Brain, label: 'AI CORE' },
    { id: 'stats', icon: BarChart3, label: 'STATS' },
    { id: 'profile', icon: User, label: 'PROFILE' },
  ];

  return (
    <div className="absolute bottom-0 left-0 right-0 bg-[#07090E]/95 backdrop-blur-md border-t border-[rgba(0,217,255,0.18)] p-1.5 pb-5 z-50">
      <div className="flex justify-around items-center max-w-lg mx-auto">
        {tabs.map((tab) => {
          const isActive = currentTab === tab.id;
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => {
                if (currentTab !== tab.id) {
                  setTab(tab.id);
                }
              }}
              className="relative py-1.5 px-3 flex flex-col items-center gap-1 group transition-colors"
            >
              <div className="relative">
                <Icon 
                  className={`w-5 h-5 transition-all ${
                    isActive 
                      ? 'text-[#00D9FF] drop-shadow-[0_0_8px_rgba(0,217,255,0.6)] scale-105' 
                      : 'text-[#536174] group-hover:text-[#D7E2EE]'
                  }`} 
                />
                {isActive && (
                  <span className="absolute -top-1 -right-1 w-1.5 h-1.5 rounded-full bg-[#00D9FF] shadow-[0_0_6px_#00D9FF]" />
                )}
              </div>
              <span 
                className={`text-[9px] font-mono tracking-widest uppercase transition-colors ${
                  isActive ? 'text-[#00D9FF] font-bold' : 'text-[#536174] group-hover:text-[#8292A6]'
                }`}
              >
                {tab.label}
              </span>
              {isActive && (
                <motion.div
                  layoutId="bottom-nav-indicator"
                  className="absolute -bottom-1 w-6 h-[2px] bg-[#00D9FF] shadow-[0_0_8px_#00D9FF]"
                  transition={{ type: "spring", stiffness: 380, damping: 28 }}
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
