import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ExternalLink, X, Newspaper, ChevronRight } from 'lucide-react';
import { useGame } from '../context/GameContext';

interface SystemNoticeBannerProps {
  onOpenNotifications: () => void;
}

export function SystemNoticeBanner({ onOpenNotifications }: SystemNoticeBannerProps) {
  const { activeNotice, dismissNotice, markNotificationRead } = useGame();

  useEffect(() => {
    if (activeNotice) {
      const timer = setTimeout(() => {
        dismissNotice();
      }, 9000);
      return () => clearTimeout(timer);
    }
  }, [activeNotice, dismissNotice]);

  if (!activeNotice) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -40, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -30, scale: 0.95 }}
        transition={{ type: 'spring', damping: 25, stiffness: 350 }}
        className="fixed top-4 left-4 right-4 z-50 max-w-md mx-auto font-mono text-[#D7E2EE]"
      >
        <div className="relative overflow-hidden rounded-sm bg-[#0B1018] border border-[rgba(0,217,255,0.45)] shadow-[0_10px_35px_rgba(0,0,0,0.8),0_0_20px_rgba(0,217,255,0.15)] p-3.5 backdrop-blur-md">
          {/* Futuristic top scanner beam */}
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#00D9FF] to-transparent animate-pulse" />

          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3 flex-1 min-w-0">
              <div className="w-8 h-8 rounded-sm bg-[#0E151E] border border-[rgba(0,217,255,0.3)] flex items-center justify-center shrink-0 text-[#00D9FF]">
                <Newspaper className="w-4 h-4" />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 mb-0.5">
                  <span className="text-[9px] font-bold tracking-widest text-[#00D9FF] uppercase">
                    SYSTEM INTEL DISPATCH
                  </span>
                  <span className="w-1.5 h-1.5 rounded-full bg-[#00D9FF] animate-ping" />
                </div>
                
                <h4 className="text-xs font-bold text-[#D7E2EE] truncate">
                  {activeNotice.title}
                </h4>

                <p className="text-[11px] text-[#8292A6] font-sans line-clamp-2 mt-1 leading-relaxed">
                  {activeNotice.content}
                </p>

                <div className="flex items-center gap-3 mt-2">
                  <button
                    onClick={() => {
                      markNotificationRead(activeNotice.id);
                      dismissNotice();
                      onOpenNotifications();
                    }}
                    className="text-[9px] font-bold text-[#00D9FF] hover:underline tracking-wider uppercase flex items-center gap-1 transition-colors"
                  >
                    VIEW ALL INTEL <ChevronRight className="w-3 h-3" />
                  </button>

                  {activeNotice.url && (
                    <a
                      href={activeNotice.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[9px] font-bold text-[#8292A6] hover:text-[#D7E2EE] tracking-wider uppercase flex items-center gap-1 transition-colors"
                      onClick={() => markNotificationRead(activeNotice.id)}
                    >
                      SOURCE <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </div>
            </div>

            <button
              onClick={dismissNotice}
              className="p-1 text-[#8292A6] hover:text-[#D7E2EE] rounded-sm hover:bg-[#0E151E] transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
