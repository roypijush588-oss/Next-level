import React, { useState, useMemo, useRef } from 'react';
import { motion, AnimatePresence, useAnimation, PanInfo } from 'motion/react';
import { 
  Search, Plus, MoreVertical, Pin, Trash2, Folder, 
  BookOpen, Calculator, FlaskConical, Dna, Compass, 
  ChevronLeft, Clock, Bookmark, Download, Edit3, 
  Menu, X, Sparkles, MessageSquare, ArrowRight,
  FolderPlus, Check, Star, Terminal, Zap, Shield, Activity
} from 'lucide-react';
import { playSound } from '../utils/audio';
import { useGame } from '../context/GameContext';
import { ChatSession, SubjectKey } from '../types';

export const SUBJECT_CONFIG: Record<Exclude<SubjectKey, 'All'>, { icon: any, color: string, bg: string, border: string, badge: string }> = {
  Physics: { 
    icon: Compass, 
    color: 'text-[#00D9FF]', 
    bg: 'bg-[rgba(0,217,255,0.1)]', 
    border: 'border-[rgba(0,217,255,0.3)]', 
    badge: 'bg-[rgba(0,217,255,0.12)] text-[#00D9FF] border border-[rgba(0,217,255,0.3)]' 
  },
  Chemistry: { 
    icon: FlaskConical, 
    color: 'text-purple-400', 
    bg: 'bg-purple-950/30', 
    border: 'border-purple-500/30', 
    badge: 'bg-purple-950/40 text-purple-300 border border-purple-500/30' 
  },
  Mathematics: { 
    icon: Calculator, 
    color: 'text-rose-400', 
    bg: 'bg-rose-950/30', 
    border: 'border-rose-500/30', 
    badge: 'bg-rose-950/40 text-rose-300 border border-rose-500/30' 
  },
  Biology: { 
    icon: Dna, 
    color: 'text-emerald-400', 
    bg: 'bg-emerald-950/30', 
    border: 'border-emerald-500/30', 
    badge: 'bg-emerald-950/40 text-emerald-300 border border-emerald-500/30' 
  },
  History: { 
    icon: BookOpen, 
    color: 'text-amber-400', 
    bg: 'bg-amber-950/30', 
    border: 'border-amber-500/30', 
    badge: 'bg-amber-950/40 text-amber-300 border border-amber-500/30' 
  },
  Geography: { 
    icon: Compass, 
    color: 'text-teal-400', 
    bg: 'bg-teal-950/30', 
    border: 'border-teal-500/30', 
    badge: 'bg-teal-950/40 text-teal-300 border border-teal-500/30' 
  },
  Other: { 
    icon: MessageSquare, 
    color: 'text-cyan-400', 
    bg: 'bg-cyan-950/30', 
    border: 'border-cyan-500/30', 
    badge: 'bg-cyan-950/40 text-cyan-300 border border-cyan-500/30' 
  },
};

export function ChatHistory({ 
  onBack, 
  onOpenChat 
}: { 
  onBack: () => void; 
  onOpenChat: (id: string, options?: { title?: string; newChat?: boolean; sessionId?: string }) => void;
}) {
  const { 
    chatSessions, 
    togglePinSession, 
    deleteChatSession, 
    renameSession, 
    moveSessionToFolder, 
    toggleBookmarkSession, 
    folders, 
    addFolder, 
    deleteFolder,
    createChatSession,
    setActiveSessionId
  } = useGame();

  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<SubjectKey | 'All'>('All');
  const [activeFolder, setActiveFolder] = useState<string | null>(null);
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null);
  
  // Modals state
  const [renameModalSession, setRenameModalSession] = useState<ChatSession | null>(null);
  const [renameInput, setRenameInput] = useState('');
  const [folderModalSession, setFolderModalSession] = useState<ChatSession | null>(null);
  const [newFolderName, setNewFolderName] = useState('');
  const [isAddingNewFolder, setIsAddingNewFolder] = useState(false);
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  const searchInputRef = useRef<HTMLInputElement>(null);

  const handleStartNewChat = () => {
    playSound('navigate');
    const newSession = createChatSession('New Academic Directive', activeFilter !== 'All' ? (activeFilter as Exclude<SubjectKey, 'All'>) : 'Other', activeFolder || undefined);
    setActiveSessionId(newSession.id);
    onOpenChat(newSession.id, { title: newSession.title, sessionId: newSession.id, newChat: true });
  };

  const handleOpenExistingChat = (session: ChatSession) => {
    playSound('navigate');
    setActiveSessionId(session.id);
    onOpenChat(session.id, { title: session.title, sessionId: session.id });
  };

  const handleExportChat = async (session: ChatSession) => {
    playSound('click');
    const lines: string[] = [];
    lines.push(`# ${session.title}`);
    lines.push(`**Subject:** ${session.subject} | **Date:** ${session.date}`);
    if (session.folder) lines.push(`**Folder:** ${session.folder}`);
    lines.push(`\n---\n`);
    
    if (session.messages && session.messages.length > 0) {
      session.messages.forEach(m => {
        lines.push(`### ${m.sender === 'user' ? '👤 Operative' : '🤖 AI Omni Tutor'}`);
        lines.push(m.text || '');
        lines.push('');
      });
    } else {
      lines.push(session.preview || 'No message history recorded.');
    }

    const { exportMarkdownToPDF } = await import('../utils/pdfExport');
    await exportMarkdownToPDF(lines.join('\n'), `${session.title} Chat History`);
    setMenuOpenId(null);
  };

  const handleSaveRename = () => {
    if (renameModalSession && renameInput.trim()) {
      playSound('click');
      renameSession(renameModalSession.id, renameInput.trim());
      setRenameModalSession(null);
      setRenameInput('');
    }
  };

  const handleCreateFolder = () => {
    if (newFolderName.trim()) {
      playSound('click');
      addFolder(newFolderName.trim());
      setNewFolderName('');
      setIsAddingNewFolder(false);
    }
  };

  // Filter & Search Logic across Titles AND Message Content
  const filteredChats = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return (chatSessions || []).filter(chat => {
      let matchesSearch = true;
      if (q) {
        const titleMatch = (chat.title || '').toLowerCase().includes(q);
        const previewMatch = (chat.preview || '').toLowerCase().includes(q);
        const messageMatch = chat.messages && chat.messages.some(m => (m.text || '').toLowerCase().includes(q));
        matchesSearch = titleMatch || previewMatch || Boolean(messageMatch);
      }

      const matchesFilter = activeFilter === 'All' || chat.subject === activeFilter;
      const matchesFolder = activeFolder ? chat.folder === activeFolder : true;

      return matchesSearch && matchesFilter && matchesFolder;
    }).sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
  }, [chatSessions, searchQuery, activeFilter, activeFolder]);

  const pinnedChats = useMemo(() => filteredChats.filter(c => c.isPinned), [filteredChats]);
  const unpinnedChats = useMemo(() => filteredChats.filter(c => !c.isPinned), [filteredChats]);

  // Group unpinned chats into Today, Yesterday, This Week, Older
  const groupedChats = useMemo(() => {
    const today: ChatSession[] = [];
    const yesterday: ChatSession[] = [];
    const thisWeek: ChatSession[] = [];
    const older: ChatSession[] = [];

    const now = Date.now();
    const oneDay = 24 * 60 * 60 * 1000;
    const todayMidnight = new Date();
    todayMidnight.setHours(0, 0, 0, 0);
    const todayTime = todayMidnight.getTime();
    const yesterdayTime = todayTime - oneDay;
    const weekTime = todayTime - (6 * oneDay);

    unpinnedChats.forEach(chat => {
      const chatTime = chat.timestamp || 0;
      if (chatTime >= todayTime) {
        today.push(chat);
      } else if (chatTime >= yesterdayTime) {
        yesterday.push(chat);
      } else if (chatTime >= weekTime) {
        thisWeek.push(chat);
      } else {
        older.push(chat);
      }
    });

    return { today, yesterday, thisWeek, older };
  }, [unpinnedChats]);

  const latestStudySession = useMemo(() => {
    return (chatSessions || []).slice().sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0))[0];
  }, [chatSessions]);

  return (
    <motion.div 
      initial="hidden"
      animate="show"
      variants={{
        hidden: { opacity: 0 },
        show: { opacity: 1, transition: { staggerChildren: 0.08 } }
      }}
      className="flex flex-col h-full bg-[#07090E] text-[#D7E2EE] font-mono relative selection:bg-[#00D9FF]/20 selection:text-[#00D9FF]"
    >
      {/* 1. Top Cyber HUD Header */}
      <motion.div 
        variants={{
          hidden: { opacity: 0, y: -15 },
          show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 350, damping: 25 } }
        }}
        className="flex items-center justify-between px-4 py-3 border-b border-[rgba(0,217,255,0.18)] bg-[#0B1018]/95 backdrop-blur-xl sticky top-0 z-30 shadow-[0_4px_20px_rgba(0,0,0,0.5)]"
      >
        <div className="flex items-center gap-3">
          <button 
            id="chat-history-back-btn"
            onClick={onBack} 
            className="w-8 h-8 rounded-xs bg-[#0E151E] border border-[rgba(0,217,255,0.2)] flex items-center justify-center text-[#8292A6] hover:text-[#00D9FF] hover:border-[rgba(0,217,255,0.5)] transition-colors active:scale-95"
            title="Return to Core"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#00D9FF] animate-pulse shadow-[0_0_6px_#00D9FF]" />
              <h1 className="text-xs sm:text-sm font-bold text-[#D7E2EE] tracking-wider uppercase">
                CHAT SESSIONS ARCHIVE
              </h1>
              <span className="text-[9px] font-bold px-1.5 py-0.2 rounded-xs bg-[rgba(0,217,255,0.1)] text-[#00D9FF] border border-[rgba(0,217,255,0.25)]">
                {filteredChats.length} {filteredChats.length === 1 ? 'SESSION' : 'SESSIONS'}
              </span>
            </div>
            <p className="text-[10px] text-[#536174] tracking-wider uppercase hidden sm:block">
              AI OMNI TUTOR DIRECTIVE LOGS
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button 
            onClick={() => {
              playSound('click');
              searchInputRef.current?.focus();
            }}
            className="w-8 h-8 rounded-xs bg-[#0E151E] border border-[rgba(0,217,255,0.2)] text-[#8292A6] hover:text-[#00D9FF] hover:border-[rgba(0,217,255,0.5)] flex items-center justify-center transition-colors active:scale-95"
            title="Focus Search"
          >
            <Search className="w-4 h-4" />
          </button>
          <button 
            onClick={handleStartNewChat}
            className="flex items-center gap-1.5 bg-[#00D9FF] hover:bg-[#00B8D9] text-[#07090E] text-xs font-bold px-3 py-1.5 rounded-xs shadow-[0_0_12px_rgba(0,217,255,0.3)] transition-all active:scale-95 uppercase tracking-wider"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">NEW CHAT</span>
          </button>
        </div>
      </motion.div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto hide-scrollbar pb-28">
        <div className="p-4 sm:p-5 space-y-5 max-w-4xl mx-auto">
          
          {/* Tactical Search Bar */}
          <motion.div 
            variants={{
              hidden: { opacity: 0, y: 15 },
              show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 350, damping: 25 } }
            }}
            className={`relative transition-all duration-200 ${isSearchFocused ? 'ring-1 ring-[#00D9FF]' : ''}`}
          >
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#00D9FF]">
              <Search className="w-4 h-4" />
            </div>
            <input
              ref={searchInputRef}
              type="text"
              placeholder="SEARCH CONVERSATIONS, TOPICS, OR CONCEPTS..."
              value={searchQuery}
              onFocus={() => setIsSearchFocused(true)}
              onBlur={() => setIsSearchFocused(false)}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#0B1018] border border-[rgba(0,217,255,0.2)] text-[#D7E2EE] text-xs rounded-xs pl-10 pr-9 py-2.5 focus:outline-none focus:border-[#00D9FF] shadow-[0_0_15px_rgba(0,0,0,0.5)] transition-all placeholder:text-[#536174] font-mono tracking-wide"
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-[#8292A6] hover:text-[#00D9FF]"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </motion.div>

          {/* Continue Where You Left Off Card */}
          {!searchQuery && activeFilter === 'All' && !activeFolder && latestStudySession && (
            <motion.div 
              variants={{
                hidden: { opacity: 0, y: 15 },
                show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 350, damping: 25 } }
              }}
              className="space-y-2"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#00D9FF]" />
                  <h2 className="text-[10px] font-bold text-[#00D9FF] uppercase tracking-widest">
                    CONTINUE WHERE YOU LEFT OFF // LATEST DIRECTIVE
                  </h2>
                </div>
                <span className="text-[10px] font-mono text-[#536174] uppercase">ACTIVE LOG</span>
              </div>
              
              <motion.button 
                whileHover={{ scale: 1.005 }}
                whileTap={{ scale: 0.995 }}
                onClick={() => handleOpenExistingChat(latestStudySession)}
                className="w-full text-left p-4 rounded-sm bg-gradient-to-r from-[#0B1018] via-[#0E151E] to-[#0B1018] border border-[rgba(0,217,255,0.3)] shadow-[0_0_20px_rgba(0,217,255,0.05)] hover:border-[#00D9FF] transition-all group relative overflow-hidden"
              >
                <div className="flex items-start gap-3.5 relative">
                  <div className={`p-2.5 rounded-sm ${SUBJECT_CONFIG[latestStudySession.subject || 'Other'].bg} ${SUBJECT_CONFIG[latestStudySession.subject || 'Other'].color} border ${SUBJECT_CONFIG[latestStudySession.subject || 'Other'].border} shrink-0 shadow-[0_0_10px_rgba(0,217,255,0.1)]`}>
                    {React.createElement(SUBJECT_CONFIG[latestStudySession.subject || 'Other'].icon, { className: 'w-5 h-5' })}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-[#D7E2EE] text-sm truncate group-hover:text-[#00D9FF] transition-colors">
                        {latestStudySession.title}
                      </h3>
                      {latestStudySession.isPinned && (
                        <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400 shrink-0" />
                      )}
                    </div>
                    <p className="text-xs text-[#8292A6] line-clamp-2 mt-1 font-sans leading-relaxed">
                      {latestStudySession.preview}
                    </p>
                    <div className="flex items-center gap-3 mt-2.5">
                      <div className="flex items-center gap-1.5 text-[#00D9FF] text-[10px] font-mono">
                        <Clock className="w-3 h-3" />
                        <span>{latestStudySession.date}</span>
                      </div>
                      <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-xs ${SUBJECT_CONFIG[latestStudySession.subject || 'Other'].badge}`}>
                        {latestStudySession.subject}
                      </span>
                    </div>
                  </div>
                  <div className="w-8 h-8 rounded-xs bg-[#0E151E] border border-[rgba(0,217,255,0.25)] flex items-center justify-center shrink-0 group-hover:bg-[#00D9FF] group-hover:border-[#00D9FF] group-hover:text-[#07090E] text-[#00D9FF] transition-colors self-center">
                    <ArrowRight className="w-4 h-4" />
                  </div>
                </div>
              </motion.button>
            </motion.div>
          )}

          {/* Folders Bar */}
          <motion.div 
            variants={{
              hidden: { opacity: 0, y: 15 },
              show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 350, damping: 25 } }
            }}
            className="space-y-2"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-[10px] font-bold text-[#8292A6] uppercase tracking-widest flex items-center gap-1.5">
                <Folder className="w-3.5 h-3.5 text-[#00D9FF]" />
                DIRECTORIES // FOLDERS
              </h2>
              {activeFolder && (
                <button 
                  onClick={() => setActiveFolder(null)}
                  className="text-[10px] font-bold text-[#00D9FF] hover:underline flex items-center gap-1"
                >
                  <X className="w-3 h-3" /> CLEAR FILTER
                </button>
              )}
            </div>

            <div className="flex overflow-x-auto hide-scrollbar gap-2 pb-1 -mx-4 px-4 items-center">
              <button
                onClick={() => {
                  playSound('click');
                  setActiveFolder(null);
                }}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-xs border text-xs font-mono shrink-0 transition-all uppercase tracking-wider ${
                  activeFolder === null 
                    ? 'bg-[rgba(0,217,255,0.18)] border-[#00D9FF] text-[#00D9FF] shadow-[0_0_10px_rgba(0,217,255,0.2)]' 
                    : 'bg-[#0B1018] border-[rgba(0,217,255,0.15)] text-[#8292A6] hover:text-[#D7E2EE] hover:border-[rgba(0,217,255,0.3)]'
                }`}
              >
                ALL FOLDERS
              </button>

              {(folders || []).map(folder => (
                <button
                  key={folder}
                  onClick={() => { 
                    playSound('click'); 
                    setActiveFolder(activeFolder === folder ? null : folder); 
                  }}
                  className={`flex items-center gap-1.5 px-3 py-1 rounded-xs border text-xs font-mono shrink-0 transition-all uppercase tracking-wider ${
                    activeFolder === folder 
                      ? 'bg-[rgba(0,217,255,0.2)] border-[#00D9FF] text-[#00D9FF] shadow-[0_0_10px_rgba(0,217,255,0.2)]' 
                      : 'bg-[#0B1018] border-[rgba(0,217,255,0.15)] text-[#8292A6] hover:text-[#D7E2EE] hover:border-[rgba(0,217,255,0.3)]'
                  }`}
                >
                  <Folder className={`w-3.5 h-3.5 ${activeFolder === folder ? 'text-[#00D9FF]' : 'text-[#8292A6]'}`} />
                  <span>{folder}</span>
                </button>
              ))}

              <button
                onClick={() => {
                  playSound('click');
                  setIsAddingNewFolder(true);
                }}
                className="flex items-center gap-1 px-3 py-1 rounded-xs border border-dashed border-[rgba(0,217,255,0.3)] text-[#00D9FF] hover:bg-[rgba(0,217,255,0.08)] text-xs font-mono shrink-0 transition-colors uppercase tracking-wider"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>NEW FOLDER</span>
              </button>
            </div>
          </motion.div>

          {/* Subject Filter Chips */}
          <motion.div 
            variants={{
              hidden: { opacity: 0, y: 15 },
              show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 350, damping: 25 } }
            }}
            className="space-y-2"
          >
            <div className="flex overflow-x-auto hide-scrollbar gap-2 pb-1 -mx-4 px-4">
              <button
                onClick={() => { playSound('click'); setActiveFilter('All'); }}
                className={`px-3 py-1 rounded-xs text-xs font-mono shrink-0 transition-all border uppercase tracking-wider ${
                  activeFilter === 'All' 
                    ? 'bg-[#00D9FF] border-[#00D9FF] text-[#07090E] font-bold shadow-[0_0_10px_rgba(0,217,255,0.3)]' 
                    : 'bg-[#0B1018] border-[rgba(0,217,255,0.18)] text-[#8292A6] hover:text-[#D7E2EE]'
                }`}
              >
                ALL SUBJECTS
              </button>
              {(Object.keys(SUBJECT_CONFIG) as (Exclude<SubjectKey, 'All'>)[]).map(subject => {
                const cfg = SUBJECT_CONFIG[subject];
                const isActive = activeFilter === subject;
                return (
                  <button
                    key={subject}
                    onClick={() => { playSound('click'); setActiveFilter(subject); }}
                    className={`flex items-center gap-1.5 px-3 py-1 rounded-xs text-xs font-mono shrink-0 transition-all border uppercase tracking-wider ${
                      isActive 
                        ? `${cfg.bg} ${cfg.color} ${cfg.border} shadow-[0_0_8px_rgba(0,217,255,0.15)] ring-1 ring-inset ring-current` 
                        : 'bg-[#0B1018] border-[rgba(0,217,255,0.15)] text-[#8292A6] hover:text-[#D7E2EE]'
                    }`}
                  >
                    {React.createElement(cfg.icon, { className: 'w-3.5 h-3.5' })}
                    <span>{subject}</span>
                  </button>
                );
              })}
            </div>
          </motion.div>

          {/* Conversations Section */}
          {filteredChats.length === 0 ? (
            <motion.div 
              variants={{
                hidden: { opacity: 0, scale: 0.95 },
                show: { opacity: 1, scale: 1, transition: { type: 'spring', stiffness: 350, damping: 25 } }
              }}
              className="flex flex-col items-center justify-center py-16 text-center px-4 bg-[#0B1018] rounded-sm border border-[rgba(0,217,255,0.18)] p-8 shadow-[0_0_25px_rgba(0,0,0,0.5)]"
            >
              <div className="w-14 h-14 bg-[#0E151E] rounded-sm flex items-center justify-center mb-4 border border-[rgba(0,217,255,0.3)] text-[#00D9FF] shadow-[0_0_15px_rgba(0,217,255,0.1)]">
                <Terminal className="w-7 h-7" />
              </div>
              <h3 className="text-sm font-bold text-[#D7E2EE] mb-1 uppercase tracking-wider">
                {searchQuery ? '[ NO MATCHING LOGS LOCATED ]' : '[ NO DIRECTIVES ARCHIVED ]'}
              </h3>
              <p className="text-xs text-[#8292A6] mb-6 max-w-sm font-sans leading-relaxed">
                {searchQuery 
                  ? `No logs matched query "${searchQuery}". Reset filters or adjust search parameters.`
                  : 'Initialize an AI Omni Tutor session to ask questions, solve equations, or study notes.'}
              </p>
              <button 
                onClick={handleStartNewChat}
                className="bg-[#00D9FF] hover:bg-[#00B8D9] text-[#07090E] px-5 py-2.5 rounded-xs text-xs font-bold transition-all flex items-center gap-2 shadow-[0_0_15px_rgba(0,217,255,0.3)] active:scale-95 uppercase tracking-wider"
              >
                <Plus className="w-4 h-4" />
                INITIALIZE NEW CHAT
              </button>
            </motion.div>
          ) : (
            <div className="space-y-6">
              
              {/* Pinned Section */}
              {pinnedChats.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5 mb-1 text-amber-400">
                    <Star className="w-3.5 h-3.5 fill-amber-400" />
                    <h2 className="text-[10px] font-bold uppercase tracking-widest text-amber-400">
                      PINNED DIRECTIVES // PRIORITY
                    </h2>
                  </div>
                  <div className="space-y-2">
                    {pinnedChats.map(chat => (
                      <ChatCard 
                        key={chat.id} 
                        chat={chat} 
                        onTogglePin={() => togglePinSession(chat.id)} 
                        onDelete={() => deleteChatSession(chat.id)}
                        onOpen={() => handleOpenExistingChat(chat)}
                        onRename={() => {
                          setRenameModalSession(chat);
                          setRenameInput(chat.title);
                          setMenuOpenId(null);
                        }}
                        onMoveFolder={() => {
                          setFolderModalSession(chat);
                          setMenuOpenId(null);
                        }}
                        onToggleBookmark={() => {
                          toggleBookmarkSession(chat.id);
                          setMenuOpenId(null);
                        }}
                        onExport={() => handleExportChat(chat)}
                        isMenuOpen={menuOpenId === chat.id}
                        setMenuOpen={(isOpen) => setMenuOpenId(isOpen ? chat.id : null)}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Today */}
              {groupedChats.today.length > 0 && (
                <div className="space-y-2">
                  <h2 className="text-[10px] font-bold text-[#536174] uppercase tracking-widest mb-1 flex items-center gap-1.5">
                    <span className="w-1 h-1 rounded-full bg-[#00D9FF]" />
                    TODAY
                  </h2>
                  <div className="space-y-2">
                    {groupedChats.today.map(chat => (
                      <ChatCard 
                        key={chat.id} 
                        chat={chat} 
                        onTogglePin={() => togglePinSession(chat.id)} 
                        onDelete={() => deleteChatSession(chat.id)}
                        onOpen={() => handleOpenExistingChat(chat)}
                        onRename={() => {
                          setRenameModalSession(chat);
                          setRenameInput(chat.title);
                          setMenuOpenId(null);
                        }}
                        onMoveFolder={() => {
                          setFolderModalSession(chat);
                          setMenuOpenId(null);
                        }}
                        onToggleBookmark={() => {
                          toggleBookmarkSession(chat.id);
                          setMenuOpenId(null);
                        }}
                        onExport={() => handleExportChat(chat)}
                        isMenuOpen={menuOpenId === chat.id}
                        setMenuOpen={(isOpen) => setMenuOpenId(isOpen ? chat.id : null)}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Yesterday */}
              {groupedChats.yesterday.length > 0 && (
                <div className="space-y-2">
                  <h2 className="text-[10px] font-bold text-[#536174] uppercase tracking-widest mb-1">
                    YESTERDAY
                  </h2>
                  <div className="space-y-2">
                    {groupedChats.yesterday.map(chat => (
                      <ChatCard 
                        key={chat.id} 
                        chat={chat} 
                        onTogglePin={() => togglePinSession(chat.id)} 
                        onDelete={() => deleteChatSession(chat.id)}
                        onOpen={() => handleOpenExistingChat(chat)}
                        onRename={() => {
                          setRenameModalSession(chat);
                          setRenameInput(chat.title);
                          setMenuOpenId(null);
                        }}
                        onMoveFolder={() => {
                          setFolderModalSession(chat);
                          setMenuOpenId(null);
                        }}
                        onToggleBookmark={() => {
                          toggleBookmarkSession(chat.id);
                          setMenuOpenId(null);
                        }}
                        onExport={() => handleExportChat(chat)}
                        isMenuOpen={menuOpenId === chat.id}
                        setMenuOpen={(isOpen) => setMenuOpenId(isOpen ? chat.id : null)}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* This Week */}
              {groupedChats.thisWeek.length > 0 && (
                <div className="space-y-2">
                  <h2 className="text-[10px] font-bold text-[#536174] uppercase tracking-widest mb-1">
                    THIS WEEK
                  </h2>
                  <div className="space-y-2">
                    {groupedChats.thisWeek.map(chat => (
                      <ChatCard 
                        key={chat.id} 
                        chat={chat} 
                        onTogglePin={() => togglePinSession(chat.id)} 
                        onDelete={() => deleteChatSession(chat.id)}
                        onOpen={() => handleOpenExistingChat(chat)}
                        onRename={() => {
                          setRenameModalSession(chat);
                          setRenameInput(chat.title);
                          setMenuOpenId(null);
                        }}
                        onMoveFolder={() => {
                          setFolderModalSession(chat);
                          setMenuOpenId(null);
                        }}
                        onToggleBookmark={() => {
                          toggleBookmarkSession(chat.id);
                          setMenuOpenId(null);
                        }}
                        onExport={() => handleExportChat(chat)}
                        isMenuOpen={menuOpenId === chat.id}
                        setMenuOpen={(isOpen) => setMenuOpenId(isOpen ? chat.id : null)}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Older */}
              {groupedChats.older.length > 0 && (
                <div className="space-y-2">
                  <h2 className="text-[10px] font-bold text-[#536174] uppercase tracking-widest mb-1">
                    ARCHIVED / OLDER
                  </h2>
                  <div className="space-y-2">
                    {groupedChats.older.map(chat => (
                      <ChatCard 
                        key={chat.id} 
                        chat={chat} 
                        onTogglePin={() => togglePinSession(chat.id)} 
                        onDelete={() => deleteChatSession(chat.id)}
                        onOpen={() => handleOpenExistingChat(chat)}
                        onRename={() => {
                          setRenameModalSession(chat);
                          setRenameInput(chat.title);
                          setMenuOpenId(null);
                        }}
                        onMoveFolder={() => {
                          setFolderModalSession(chat);
                          setMenuOpenId(null);
                        }}
                        onToggleBookmark={() => {
                          toggleBookmarkSession(chat.id);
                          setMenuOpenId(null);
                        }}
                        onExport={() => handleExportChat(chat)}
                        isMenuOpen={menuOpenId === chat.id}
                        setMenuOpen={(isOpen) => setMenuOpenId(isOpen ? chat.id : null)}
                      />
                    ))}
                  </div>
                </div>
              )}

            </div>
          )}
        </div>
      </div>

      {/* Floating New Chat Button */}
      <motion.div 
        initial={{ opacity: 0, scale: 0 }}
        animate={{ opacity: 1, scale: 1, transition: { type: 'spring', stiffness: 350, damping: 25, delay: 0.2 } }}
        className="fixed bottom-6 right-6 z-40"
      >
        <motion.button 
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.92 }}
          onClick={handleStartNewChat}
          className="w-12 h-12 bg-[#00D9FF] hover:bg-[#00B8D9] text-[#07090E] rounded-sm flex items-center justify-center shadow-[0_0_20px_rgba(0,217,255,0.45)] border border-[#00D9FF] transition-all"
          title="Initialize New Session"
        >
          <Plus className="w-6 h-6 stroke-[2.5]" />
        </motion.button>
      </motion.div>

      {/* Add New Folder Modal */}
      <AnimatePresence>
        {isAddingNewFolder && (
          <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
              onClick={() => setIsAddingNewFolder(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="bg-[#0B1018] rounded-sm w-full max-w-sm overflow-hidden shadow-[0_0_35px_rgba(0,217,255,0.12)] relative z-10 p-5 border border-[rgba(0,217,255,0.3)] text-[#D7E2EE] font-mono"
            >
              <div className="flex items-center gap-2.5 mb-2 text-[#00D9FF] font-bold">
                <FolderPlus className="w-5 h-5" />
                <h3 className="text-sm uppercase tracking-wider text-[#D7E2EE]">CREATE STUDY FOLDER</h3>
              </div>
              <p className="text-xs text-[#8292A6] mb-4 font-sans leading-relaxed">
                Group conversations by syllabus chapters, exam prep, or specific subjects.
              </p>
              
              <input 
                type="text"
                placeholder="e.g. Optics & Waves, Calculus, Revision"
                value={newFolderName}
                onChange={(e) => setNewFolderName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleCreateFolder()}
                autoFocus
                className="w-full bg-[#07090E] border border-[rgba(0,217,255,0.25)] rounded-xs px-3.5 py-2 text-xs text-[#D7E2EE] focus:outline-none focus:border-[#00D9FF] mb-4 font-mono placeholder:text-[#536174]"
              />

              <div className="flex gap-2.5">
                <button 
                  onClick={() => setIsAddingNewFolder(false)}
                  className="flex-1 py-2 bg-[#0E151E] text-[#8292A6] hover:text-[#D7E2EE] border border-[rgba(0,217,255,0.2)] rounded-xs text-xs font-bold transition-colors uppercase tracking-wider"
                >
                  CANCEL
                </button>
                <button 
                  onClick={handleCreateFolder}
                  disabled={!newFolderName.trim()}
                  className="flex-1 py-2 bg-[#00D9FF] hover:bg-[#00B8D9] disabled:opacity-40 text-[#07090E] rounded-xs text-xs font-bold transition-colors shadow-[0_0_12px_rgba(0,217,255,0.3)] uppercase tracking-wider"
                >
                  CREATE
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Rename Conversation Modal */}
      <AnimatePresence>
        {renameModalSession && (
          <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
              onClick={() => setRenameModalSession(null)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="bg-[#0B1018] rounded-sm w-full max-w-sm overflow-hidden shadow-[0_0_35px_rgba(0,217,255,0.12)] relative z-10 p-5 border border-[rgba(0,217,255,0.3)] text-[#D7E2EE] font-mono"
            >
              <div className="flex items-center gap-2.5 mb-2 text-[#00D9FF] font-bold">
                <Edit3 className="w-5 h-5" />
                <h3 className="text-sm uppercase tracking-wider text-[#D7E2EE]">RENAME DIRECTIVE</h3>
              </div>
              <p className="text-xs text-[#8292A6] mb-4 font-sans leading-relaxed">
                Assign a distinct, memorable identifier for this chat session.
              </p>
              
              <input 
                type="text"
                value={renameInput}
                onChange={(e) => setRenameInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSaveRename()}
                autoFocus
                className="w-full bg-[#07090E] border border-[rgba(0,217,255,0.25)] rounded-xs px-3.5 py-2 text-xs text-[#D7E2EE] focus:outline-none focus:border-[#00D9FF] mb-4 font-mono placeholder:text-[#536174]"
              />

              <div className="flex gap-2.5">
                <button 
                  onClick={() => setRenameModalSession(null)}
                  className="flex-1 py-2 bg-[#0E151E] text-[#8292A6] hover:text-[#D7E2EE] border border-[rgba(0,217,255,0.2)] rounded-xs text-xs font-bold transition-colors uppercase tracking-wider"
                >
                  CANCEL
                </button>
                <button 
                  onClick={handleSaveRename}
                  disabled={!renameInput.trim()}
                  className="flex-1 py-2 bg-[#00D9FF] hover:bg-[#00B8D9] disabled:opacity-40 text-[#07090E] rounded-xs text-xs font-bold transition-colors shadow-[0_0_12px_rgba(0,217,255,0.3)] uppercase tracking-wider"
                >
                  SAVE
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Move to Folder Modal */}
      <AnimatePresence>
        {folderModalSession && (
          <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
              onClick={() => setFolderModalSession(null)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="bg-[#0B1018] rounded-sm w-full max-w-sm overflow-hidden shadow-[0_0_35px_rgba(0,217,255,0.12)] relative z-10 p-5 border border-[rgba(0,217,255,0.3)] text-[#D7E2EE] font-mono"
            >
              <div className="flex items-center gap-2.5 mb-2 text-[#00D9FF] font-bold">
                <Folder className="w-5 h-5" />
                <h3 className="text-sm uppercase tracking-wider text-[#D7E2EE]">MOVE TO DIRECTORY</h3>
              </div>
              <p className="text-xs text-[#8292A6] mb-4 font-sans leading-relaxed">
                Select target folder for "{folderModalSession.title}"
              </p>
              
              <div className="space-y-1.5 max-h-56 overflow-y-auto mb-4 hide-scrollbar">
                <button
                  onClick={() => {
                    playSound('click');
                    moveSessionToFolder(folderModalSession.id, null);
                    setFolderModalSession(null);
                  }}
                  className={`w-full text-left px-3 py-2 rounded-xs text-xs font-mono flex items-center justify-between border transition-all ${
                    !folderModalSession.folder 
                      ? 'bg-[rgba(0,217,255,0.12)] text-[#00D9FF] border-[#00D9FF]' 
                      : 'bg-[#0E151E] border-[rgba(0,217,255,0.15)] text-[#8292A6] hover:text-[#D7E2EE]'
                  }`}
                >
                  <span>[ NO DIRECTORY / ROOT ]</span>
                  {!folderModalSession.folder && <Check className="w-4 h-4 text-[#00D9FF]" />}
                </button>

                {(folders || []).map(folder => (
                  <button
                    key={folder}
                    onClick={() => {
                      playSound('click');
                      moveSessionToFolder(folderModalSession.id, folder);
                      setFolderModalSession(null);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-xs text-xs font-mono flex items-center justify-between border transition-all ${
                      folderModalSession.folder === folder 
                        ? 'bg-[rgba(0,217,255,0.12)] text-[#00D9FF] border-[#00D9FF]' 
                        : 'bg-[#0E151E] border-[rgba(0,217,255,0.15)] text-[#8292A6] hover:text-[#D7E2EE]'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <Folder className="w-3.5 h-3.5 text-[#00D9FF]" />
                      {folder}
                    </span>
                    {folderModalSession.folder === folder && <Check className="w-4 h-4 text-[#00D9FF]" />}
                  </button>
                ))}
              </div>

              <div className="flex justify-end">
                <button 
                  onClick={() => setFolderModalSession(null)}
                  className="w-full py-2 bg-[#0E151E] text-[#8292A6] hover:text-[#D7E2EE] border border-[rgba(0,217,255,0.2)] rounded-xs text-xs font-bold transition-colors uppercase tracking-wider"
                >
                  CLOSE
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </motion.div>
  );
}

interface ChatCardProps {
  chat: ChatSession;
  onTogglePin: () => void;
  onDelete: () => void;
  onOpen: () => void;
  onRename: () => void;
  onMoveFolder: () => void;
  onToggleBookmark: () => void;
  onExport: () => void;
  isMenuOpen: boolean;
  setMenuOpen: (isOpen: boolean) => void;
}

const ChatCard: React.FC<ChatCardProps> = ({ 
  chat, 
  onTogglePin, 
  onDelete, 
  onOpen,
  onRename,
  onMoveFolder,
  onToggleBookmark,
  onExport,
  isMenuOpen,
  setMenuOpen
}) => {
  const controls = useAnimation();
  const [isDeleting, setIsDeleting] = useState(false);

  const cfg = SUBJECT_CONFIG[chat.subject || 'Other'] || SUBJECT_CONFIG.Other;

  const handleDragEnd = async (_event: any, info: PanInfo) => {
    const threshold = 70;
    if (info.offset.x > threshold) {
      playSound('click');
      onTogglePin();
      controls.start({ x: 0 });
    } else if (info.offset.x < -threshold) {
      setIsDeleting(true);
      controls.start({ x: 0 });
    } else {
      controls.start({ x: 0 });
    }
  };

  const confirmDelete = () => {
    playSound('error');
    onDelete();
    setIsDeleting(false);
  };

  return (
    <div className="relative rounded-sm overflow-visible font-mono">
      {/* Background Swipe Actions */}
      <div className="absolute inset-0 rounded-sm flex justify-between items-center px-4 bg-[#0E151E] border border-[rgba(0,217,255,0.2)] pointer-events-none">
        <div className="flex items-center gap-1.5 text-amber-400 font-bold text-xs uppercase tracking-wider">
          <Star className="w-4 h-4 fill-amber-400" /> {chat.isPinned ? 'UNPIN' : 'PIN'}
        </div>
        <div className="flex items-center gap-1.5 text-rose-400 font-bold text-xs uppercase tracking-wider">
          <Trash2 className="w-4 h-4" /> DELETE
        </div>
      </div>

      <motion.div
        drag="x"
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.15}
        onDragEnd={handleDragEnd}
        animate={controls}
        className={`relative bg-[#0B1018] border ${
          chat.isPinned 
            ? 'border-amber-500/40 shadow-[0_0_12px_rgba(245,158,11,0.08)] bg-gradient-to-r from-[#0B1018] via-[#12130e] to-[#0B1018]' 
            : 'border-[rgba(0,217,255,0.18)] hover:border-[rgba(0,217,255,0.45)]'
        } rounded-sm p-3.5 flex gap-3 hover:shadow-[0_0_15px_rgba(0,217,255,0.06)] transition-all cursor-pointer group`}
        onClick={(e) => {
          if (!isMenuOpen) {
            playSound('click');
            onOpen();
          }
        }}
      >
        {/* Subject Icon */}
        <div className={`w-9 h-9 rounded-sm ${cfg.bg} ${cfg.color} border ${cfg.border} flex items-center justify-center shrink-0 shadow-[0_0_10px_rgba(0,217,255,0.08)]`}>
          {React.createElement(cfg.icon, { className: 'w-4 h-4' })}
        </div>
        
        {/* Content Preview */}
        <div className="flex-1 min-w-0 flex flex-col justify-center">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-1.5 min-w-0">
              <h3 className="font-bold text-[#D7E2EE] text-xs sm:text-sm truncate group-hover:text-[#00D9FF] transition-colors">
                {chat.title}
              </h3>
              {chat.isPinned && (
                <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400 shrink-0" title="Pinned" />
              )}
            </div>
            <span className="text-[10px] font-mono text-[#536174] whitespace-nowrap shrink-0 mt-0.5 uppercase">
              {chat.date}
            </span>
          </div>

          <p className="text-xs text-[#8292A6] line-clamp-1 mt-0.5 font-sans">
            {chat.preview || 'Directive opened...'}
          </p>

          <div className="flex items-center gap-2 mt-2">
            <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-xs font-mono uppercase ${cfg.badge}`}>
              {chat.subject || 'Other'}
            </span>

            {chat.folder && (
              <span className="flex items-center gap-1 text-[9px] font-mono uppercase tracking-wider text-[#8292A6] bg-[#0E151E] border border-[rgba(0,217,255,0.2)] px-1.5 py-0.5 rounded-xs">
                <Folder className="w-2.5 h-2.5 text-[#00D9FF]" /> {chat.folder}
              </span>
            )}

            {chat.isBookmarked && (
              <span className="flex items-center gap-1 text-[9px] font-mono uppercase text-[#00D9FF] bg-[rgba(0,217,255,0.1)] border border-[rgba(0,217,255,0.3)] px-1.5 py-0.5 rounded-xs">
                <Bookmark className="w-2.5 h-2.5 fill-[#00D9FF]" /> SAVED
              </span>
            )}
          </div>
        </div>

        {/* Action Menu Trigger Button */}
        <button 
          onClick={(e) => {
            e.stopPropagation();
            playSound('click');
            setMenuOpen(!isMenuOpen);
          }}
          className="w-7 h-7 rounded-xs bg-[#0E151E] border border-[rgba(0,217,255,0.18)] text-[#8292A6] hover:text-[#00D9FF] hover:border-[rgba(0,217,255,0.45)] flex items-center justify-center shrink-0 self-center transition-colors"
          title="Actions"
        >
          <MoreVertical className="w-4 h-4" />
        </button>

        {/* Dropdown Menu */}
        <AnimatePresence>
          {isMenuOpen && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: -5 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -5 }}
              transition={{ duration: 0.12 }}
              className="absolute right-3 top-11 w-48 bg-[#0B1018] rounded-sm shadow-[0_0_25px_rgba(0,0,0,0.9)] border border-[rgba(0,217,255,0.3)] py-1.5 z-40 text-[#D7E2EE] font-mono"
              onClick={(e) => e.stopPropagation()}
            >
              <button 
                onClick={() => {
                  playSound('click');
                  onTogglePin();
                  setMenuOpen(false);
                }}
                className="w-full text-left px-3.5 py-2 text-xs text-[#D7E2EE] hover:bg-[#0E151E] hover:text-[#00D9FF] flex items-center gap-2.5 font-mono uppercase tracking-wider transition-colors"
              >
                <Star className={`w-3.5 h-3.5 ${chat.isPinned ? 'text-amber-400 fill-amber-400' : 'text-[#8292A6]'}`} />
                {chat.isPinned ? 'UNPIN' : 'PIN TO TOP'}
              </button>

              <button 
                onClick={() => {
                  playSound('click');
                  onRename();
                }}
                className="w-full text-left px-3.5 py-2 text-xs text-[#D7E2EE] hover:bg-[#0E151E] hover:text-[#00D9FF] flex items-center gap-2.5 font-mono uppercase tracking-wider transition-colors"
              >
                <Edit3 className="w-3.5 h-3.5 text-[#8292A6]" /> 
                RENAME DIRECTIVE
              </button>

              <button 
                onClick={() => {
                  playSound('click');
                  onMoveFolder();
                }}
                className="w-full text-left px-3.5 py-2 text-xs text-[#D7E2EE] hover:bg-[#0E151E] hover:text-[#00D9FF] flex items-center gap-2.5 font-mono uppercase tracking-wider transition-colors"
              >
                <Folder className="w-3.5 h-3.5 text-[#8292A6]" /> 
                MOVE TO DIRECTORY
              </button>

              <button 
                onClick={() => {
                  playSound('click');
                  onToggleBookmark();
                }}
                className="w-full text-left px-3.5 py-2 text-xs text-[#D7E2EE] hover:bg-[#0E151E] hover:text-[#00D9FF] flex items-center gap-2.5 font-mono uppercase tracking-wider transition-colors"
              >
                <Bookmark className={`w-3.5 h-3.5 ${chat.isBookmarked ? 'text-[#00D9FF] fill-[#00D9FF]' : 'text-[#8292A6]'}`} /> 
                {chat.isBookmarked ? 'REMOVE BOOKMARK' : 'BOOKMARK'}
              </button>

              <button 
                onClick={() => {
                  onExport();
                }}
                className="w-full text-left px-3.5 py-2 text-xs text-[#D7E2EE] hover:bg-[#0E151E] hover:text-[#00D9FF] flex items-center gap-2.5 font-mono uppercase tracking-wider transition-colors"
              >
                <Download className="w-3.5 h-3.5 text-[#8292A6]" /> 
                EXPORT PDF
              </button>

              <div className="h-px bg-[rgba(0,217,255,0.15)] my-1 mx-2"></div>

              <button 
                onClick={() => {
                  setMenuOpen(false);
                  setIsDeleting(true);
                }}
                className="w-full text-left px-3.5 py-2 text-xs text-rose-400 hover:bg-rose-950/40 flex items-center gap-2.5 font-bold transition-colors uppercase tracking-wider"
              >
                <Trash2 className="w-3.5 h-3.5" /> 
                DELETE DIRECTIVE
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {isDeleting && (
          <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
              onClick={() => { setIsDeleting(false); controls.start({ x: 0 }); }}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="bg-[#0B1018] rounded-sm w-full max-w-sm overflow-hidden shadow-[0_0_35px_rgba(244,63,94,0.15)] relative z-10 p-5 border border-rose-500/40 text-[#D7E2EE] font-mono"
            >
              <div className="w-10 h-10 bg-rose-950/40 border border-rose-500/40 rounded-sm flex items-center justify-center mb-3 text-rose-400">
                <Trash2 className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-[#D7E2EE] mb-1 uppercase tracking-wider">
                DELETE CONVERSATION DIRECTIVE?
              </h3>
              <p className="text-xs text-[#8292A6] mb-5 font-sans leading-relaxed">
                Permanently purge "{chat.title}" from local and cloud memory archives? This action is irreversible.
              </p>
              
              <div className="flex gap-2.5">
                <button 
                  onClick={() => { playSound('click'); setIsDeleting(false); controls.start({ x: 0 }); }}
                  className="flex-1 py-2 bg-[#0E151E] text-[#8292A6] hover:text-[#D7E2EE] border border-[rgba(0,217,255,0.2)] rounded-xs text-xs font-bold transition-colors uppercase tracking-wider"
                >
                  CANCEL
                </button>
                <button 
                  onClick={confirmDelete}
                  className="flex-1 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xs text-xs font-bold transition-colors shadow-[0_0_12px_rgba(244,63,94,0.4)] uppercase tracking-wider"
                >
                  PURGE
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
