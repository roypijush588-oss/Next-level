import React, { useState } from 'react';
import { 
  Bell, X, Check, ExternalLink, RefreshCw, Trash2, 
  CheckCheck, Tag, Plus, Sparkles, ShieldCheck 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useGame } from '../context/GameContext';
import { playSound } from '../utils/audio';

const POPULAR_TOPICS = [
  'AI & Technology',
  'Science & Innovation',
  'Space Exploration',
  'Quantum Computing',
  'Cybersecurity',
  'Neuroscience & Biology',
  'Physics & Optics',
  'Applied Mathematics'
];

export function NotificationsPanel({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) {
  const { 
    notifications, 
    markNotificationRead, 
    deleteNotification, 
    markAllNotificationsRead, 
    clearAllNotifications, 
    triggerNewsSync, 
    isSyncingNews, 
    userData, 
    updateInterests,
    notificationPermission,
    requestNotificationPermission
  } = useGame();

  const [activeTab, setActiveTab] = useState<'all' | 'unread' | 'topics'>('all');
  const [customTopicInput, setCustomTopicInput] = useState('');
  const [syncStatusMsg, setSyncStatusMsg] = useState<string | null>(null);

  const currentInterests = userData.interests || ['AI & Technology', 'Science & Innovation', 'World News'];
  const unreadCount = notifications.filter(n => !n.read).length;

  const filteredNotifications = notifications
    .filter(n => {
      if (activeTab === 'unread') return !n.read;
      return true;
    })
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const handleSyncNews = async () => {
    playSound('click');
    setSyncStatusMsg('ACQUIRING LATEST INTEL...');
    const res = await triggerNewsSync(true);
    if (res.success) {
      setSyncStatusMsg(res.count > 0 ? `SYNCED ${res.count} NEW DISPATCH(ES)` : 'INTEL CACHE CURRENT');
    } else {
      setSyncStatusMsg(res.error || 'SYNC FAILED');
    }
    setTimeout(() => setSyncStatusMsg(null), 3000);
  };

  const handleAddTopic = (topic: string) => {
    playSound('click');
    const trimmed = topic.trim();
    if (!trimmed) return;
    if (currentInterests.some(t => t.toLowerCase() === trimmed.toLowerCase())) return;
    const updated = [...currentInterests, trimmed];
    updateInterests(updated);
    setCustomTopicInput('');
  };

  const handleRemoveTopic = (topic: string) => {
    playSound('click');
    const updated = currentInterests.filter(t => t !== topic);
    updateInterests(updated);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 z-50 backdrop-blur-xs"
            onClick={onClose}
          />
          <motion.div 
            initial={{ opacity: 0, y: 15, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 15, scale: 0.98 }}
            className="absolute top-14 right-3 left-3 md:left-auto md:right-4 md:w-96 max-h-[82vh] bg-[#0B1018] border border-[rgba(0,217,255,0.3)] rounded-sm shadow-[0_0_30px_rgba(0,217,255,0.1)] z-50 flex flex-col overflow-hidden font-mono text-[#D7E2EE]"
            onClick={e => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex justify-between items-center px-4 py-3 border-b border-[rgba(0,217,255,0.18)] bg-[#07090E]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-sm bg-[#0E151E] border border-[rgba(0,217,255,0.25)] flex items-center justify-center text-[#00D9FF]">
                  <Bell className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-xs text-[#00D9FF] tracking-wider uppercase">
                    INTEL DISPATCH
                  </h3>
                  <span className="text-[9px] text-[#8292A6] uppercase">
                    AUTOMATED STREAM
                  </span>
                </div>
              </div>
              
              <div className="flex items-center gap-1.5">
                <button 
                  onClick={handleSyncNews}
                  disabled={isSyncingNews}
                  title="Sync Intel Now"
                  className="p-1.5 hover:bg-[rgba(0,217,255,0.1)] rounded-sm text-[#8292A6] hover:text-[#00D9FF] transition-colors disabled:opacity-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isSyncingNews ? 'animate-spin text-[#00D9FF]' : ''}`} />
                </button>
                <button 
                  onClick={onClose} 
                  className="p-1.5 hover:bg-[#0E151E] rounded-sm text-[#8292A6] hover:text-[#D7E2EE] transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Sync status toast */}
            {syncStatusMsg && (
              <div className="bg-[rgba(0,217,255,0.1)] border-b border-[rgba(0,217,255,0.2)] px-4 py-1.5 text-center text-[9px] font-bold text-[#00D9FF] tracking-wider uppercase animate-pulse">
                {syncStatusMsg}
              </div>
            )}

            {/* Navigation Tabs */}
            <div className="flex items-center justify-between px-3 pt-2 pb-1.5 border-b border-[rgba(0,217,255,0.15)] bg-[#0B1018]">
              <div className="flex gap-1">
                <button 
                  onClick={() => setActiveTab('all')}
                  className={`px-2 py-1 rounded-sm text-[9px] font-bold tracking-wider uppercase transition-all ${
                    activeTab === 'all' 
                      ? 'bg-[rgba(0,217,255,0.15)] text-[#00D9FF] border border-[rgba(0,217,255,0.35)]' 
                      : 'text-[#8292A6] hover:text-[#D7E2EE]'
                  }`}
                >
                  ALL ({notifications.length})
                </button>
                <button 
                  onClick={() => setActiveTab('unread')}
                  className={`px-2 py-1 rounded-sm text-[9px] font-bold tracking-wider uppercase transition-all flex items-center gap-1 ${
                    activeTab === 'unread' 
                      ? 'bg-[rgba(0,217,255,0.15)] text-[#00D9FF] border border-[rgba(0,217,255,0.35)]' 
                      : 'text-[#8292A6] hover:text-[#D7E2EE]'
                  }`}
                >
                  UNREAD
                  {unreadCount > 0 && (
                    <span className="bg-[#00D9FF] text-[#07090E] text-[8px] font-bold px-1 rounded-xs">
                      {unreadCount}
                    </span>
                  )}
                </button>
                <button 
                  onClick={() => setActiveTab('topics')}
                  className={`px-2 py-1 rounded-sm text-[9px] font-bold tracking-wider uppercase transition-all flex items-center gap-1 ${
                    activeTab === 'topics' 
                      ? 'bg-[rgba(0,217,255,0.15)] text-[#00D9FF] border border-[rgba(0,217,255,0.35)]' 
                      : 'text-[#8292A6] hover:text-[#D7E2EE]'
                  }`}
                >
                  <Tag className="w-3 h-3" /> TOPICS
                </button>
              </div>

              {activeTab !== 'topics' && notifications.length > 0 && (
                <div className="flex items-center gap-1">
                  {unreadCount > 0 && (
                    <button 
                      onClick={markAllNotificationsRead}
                      title="Mark all as read"
                      className="p-1 hover:bg-[#0E151E] rounded-sm text-[#8292A6] hover:text-emerald-400 transition-colors"
                    >
                      <CheckCheck className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <button 
                    onClick={clearAllNotifications}
                    title="Clear all"
                    className="p-1 hover:bg-rose-950/20 rounded-sm text-[#8292A6] hover:text-rose-400 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>

            {/* Notification Permission Prompt if default */}
            {notificationPermission === 'default' && activeTab !== 'topics' && (
              <div className="mx-3 mt-2 p-2 rounded-sm bg-[#0E151E] border border-[rgba(0,217,255,0.2)] flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#00D9FF] shrink-0" />
                  <span className="text-[10px] text-[#8292A6]">
                    Enable push alerts for live news.
                  </span>
                </div>
                <button
                  onClick={() => requestNotificationPermission()}
                  className="px-2 py-1 rounded-sm bg-[#00D9FF] text-[#07090E] text-[9px] font-bold uppercase shrink-0 hover:bg-[#00B8D9]"
                >
                  ENABLE
                </button>
              </div>
            )}

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-3 hide-scrollbar">
              {activeTab === 'topics' ? (
                <div className="space-y-4 py-1">
                  <div className="p-3 rounded-sm bg-[#0E151E] border border-[rgba(0,217,255,0.15)]">
                    <h4 className="text-[10px] font-bold text-[#00D9FF] tracking-wider uppercase mb-1 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" />
                      ACTIVE INTEL FEEDS
                    </h4>
                    <p className="text-[10px] text-[#8292A6] leading-relaxed">
                      Autonomous background workers query these topics to stream daily intelligence.
                    </p>
                  </div>

                  {/* Add Custom Topic */}
                  <div className="flex gap-2">
                    <input 
                      type="text"
                      placeholder="Add topic (e.g. Astrophysics)..."
                      value={customTopicInput}
                      onChange={e => setCustomTopicInput(e.target.value)}
                      onKeyDown={e => {
                        if (e.key === 'Enter') handleAddTopic(customTopicInput);
                      }}
                      className="flex-1 bg-[#07090E] border border-[rgba(0,217,255,0.2)] rounded-sm px-3 py-1.5 text-xs text-[#D7E2EE] placeholder:text-[#536174] focus:outline-none focus:border-[#00D9FF]"
                    />
                    <button
                      onClick={() => handleAddTopic(customTopicInput)}
                      disabled={!customTopicInput.trim()}
                      className="px-3 py-1.5 rounded-sm bg-[#00D9FF] disabled:opacity-50 text-[#07090E] text-[10px] font-bold uppercase flex items-center gap-1 hover:bg-[#00B8D9]"
                    >
                      <Plus className="w-3.5 h-3.5" /> ADD
                    </button>
                  </div>

                  {/* Current Topics */}
                  <div className="space-y-1.5">
                    <span className="text-[9px] font-bold tracking-widest text-[#536174] uppercase">
                      ACTIVE ({currentInterests.length})
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {currentInterests.map(topic => (
                        <span 
                          key={topic}
                          className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-sm bg-[#0E151E] border border-[rgba(0,217,255,0.25)] text-[#00D9FF] text-[9px] font-bold uppercase"
                        >
                          {topic}
                          <button 
                            onClick={() => handleRemoveTopic(topic)}
                            className="hover:text-rose-400 text-[#536174]"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Recommended Topics */}
                  <div className="space-y-1.5 pt-2 border-t border-[rgba(0,217,255,0.1)]">
                    <span className="text-[9px] font-bold tracking-widest text-[#536174] uppercase">
                      SUGGESTED FEEDS
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {POPULAR_TOPICS.filter(t => !currentInterests.some(ci => ci.toLowerCase() === t.toLowerCase())).map(topic => (
                        <button
                          key={topic}
                          onClick={() => handleAddTopic(topic)}
                          className="px-2 py-0.5 rounded-sm bg-[#0E151E] hover:border-[rgba(0,217,255,0.4)] border border-[rgba(0,217,255,0.15)] text-[#8292A6] hover:text-[#00D9FF] text-[9px] flex items-center gap-1 transition-colors"
                        >
                          <Plus className="w-3 h-3 text-[#00D9FF]" />
                          {topic}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button
                    onClick={handleSyncNews}
                    disabled={isSyncingNews}
                    className="w-full py-2.5 rounded-sm bg-[#00D9FF] text-[#07090E] text-[10px] font-bold tracking-widest uppercase disabled:opacity-50 hover:bg-[#00B8D9] transition-colors flex items-center justify-center gap-1.5 shadow-[0_0_12px_rgba(0,217,255,0.3)]"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isSyncingNews ? 'animate-spin' : ''}`} />
                    {isSyncingNews ? 'SYNCHRONIZING...' : 'TRIGGER INTEL HARVEST'}
                  </button>
                </div>
              ) : filteredNotifications.length === 0 ? (
                <div className="py-8 text-center space-y-2">
                  <p className="text-xs font-bold text-[#8292A6] uppercase tracking-wider">
                    {activeTab === 'unread' ? 'NO UNREAD INTEL' : 'DISPATCH CACHE EMPTY'}
                  </p>
                  <p className="text-[10px] text-[#536174]">
                    The periodic service will ingest new briefings on schedule.
                  </p>
                  <button
                    onClick={handleSyncNews}
                    disabled={isSyncingNews}
                    className="mt-3 px-3 py-1.5 rounded-sm bg-[#0E151E] border border-[rgba(0,217,255,0.25)] text-[#00D9FF] text-[9px] font-bold uppercase hover:bg-[rgba(0,217,255,0.1)] transition-colors inline-flex items-center gap-1.5"
                  >
                    <RefreshCw className={`w-3 h-3 ${isSyncingNews ? 'animate-spin' : ''}`} />
                    FETCH RECENT
                  </button>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {filteredNotifications.map(notif => (
                    <div 
                      key={notif.id} 
                      className={`p-3 rounded-sm border transition-all ${
                        notif.read 
                          ? 'bg-[#0E151E]/60 border-[rgba(0,217,255,0.1)] opacity-70' 
                          : 'bg-[#0E151E] border-[rgba(0,217,255,0.3)] shadow-[0_0_12px_rgba(0,217,255,0.05)]'
                      }`}
                    >
                      <div className="flex justify-between items-start gap-2 mb-1.5">
                        <div className="flex items-center gap-2">
                          {!notif.read && (
                            <div className="w-1.5 h-1.5 rounded-full bg-[#00D9FF] shadow-[0_0_6px_#00D9FF] shrink-0" />
                          )}
                          <h4 className={`font-bold text-xs leading-snug ${notif.read ? 'text-[#8292A6]' : 'text-[#D7E2EE]'}`}>
                            {notif.title}
                          </h4>
                        </div>
                        <span className="text-[9px] text-[#536174] shrink-0">
                          {new Date(notif.date).toLocaleDateString()}
                        </span>
                      </div>
                      
                      <p className="text-[11px] text-[#8292A6] leading-relaxed mb-3 pl-3.5 font-sans">
                        {notif.content}
                      </p>
                      
                      <div className="flex items-center justify-between pt-2 border-t border-[rgba(0,217,255,0.1)] pl-3.5">
                        {notif.url ? (
                          <a 
                            href={notif.url} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            onClick={() => markNotificationRead(notif.id)}
                            className="text-[9px] text-[#00D9FF] hover:underline flex items-center gap-1 font-bold uppercase tracking-wider"
                          >
                            SOURCE INTEL <ExternalLink className="w-3 h-3" />
                          </a>
                        ) : (
                          <span className="text-[9px] text-[#536174] uppercase">AI DIRECTIVE</span>
                        )}

                        <div className="flex items-center gap-1.5">
                          {!notif.read && (
                            <button 
                              onClick={() => markNotificationRead(notif.id)}
                              className="px-2 py-0.5 rounded-sm bg-emerald-950/20 text-[9px] text-emerald-400 hover:bg-emerald-950/40 border border-emerald-500/30 flex items-center gap-1 font-bold tracking-wider"
                            >
                              <Check className="w-3 h-3" /> READ
                            </button>
                          )}
                          <button 
                            onClick={() => deleteNotification(notif.id)}
                            className="p-1 rounded-sm text-[#536174] hover:text-rose-400 transition-colors"
                            title="Purge notification"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
