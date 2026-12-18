import React, { useState, useMemo } from 'react';
import { 
  ChevronLeft, Brain, Plus, Search, Trash2, Cpu, Edit3, 
  Check, Copy, AlertTriangle, X, Clock
} from 'lucide-react';
import { useGame, Memory } from '../context/GameContext';
import { motion, AnimatePresence } from 'motion/react';
import { playSound } from '../utils/audio';

export function MemoryBank({ onBack }: { onBack: () => void }) {
  const { memories: MEMORIES, addMemory, deleteMemory, updateMemory, clearAllMemories } = useGame();
  
  const [activeTab, setActiveTab] = useState<'player' | 'system'>('player');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Add Memory State
  const [isAdding, setIsAdding] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newType, setNewType] = useState<'player' | 'system'>('player');

  // Edit Memory State
  const [editingMemory, setEditingMemory] = useState<Memory | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDesc, setEditDesc] = useState('');

  // Delete & Clear Confirm State
  const [deletingId, setDeletingId] = useState<number | string | null>(null);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [copiedId, setCopiedId] = useState<number | string | null>(null);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (newTitle.trim() && newDesc.trim()) {
      playSound('complete');
      addMemory(newTitle.trim(), newDesc.trim(), newType);
      setNewTitle('');
      setNewDesc('');
      setIsAdding(false);
    }
  };

  const handleStartEdit = (memory: Memory) => {
    playSound('click');
    setEditingMemory(memory);
    setEditTitle(memory.title);
    setEditDesc(memory.description);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingMemory && editTitle.trim() && editDesc.trim()) {
      playSound('complete');
      updateMemory(editingMemory.id, {
        title: editTitle.trim(),
        description: editDesc.trim()
      });
      setEditingMemory(null);
    }
  };

  const handleDelete = (id: number | string) => {
    playSound('click');
    deleteMemory(id);
    setDeletingId(null);
  };

  const handleClearCategory = () => {
    playSound('click');
    clearAllMemories(activeTab);
    setShowClearConfirm(false);
  };

  const handleCopy = (memory: Memory) => {
    playSound('complete');
    navigator.clipboard.writeText(`[${memory.title}]\n${memory.description}`);
    setCopiedId(memory.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const filteredMemories = useMemo(() => {
    return MEMORIES.filter(m => {
      const matchesTab = (m.type || 'player') === activeTab;
      if (!matchesTab) return false;
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return m.title.toLowerCase().includes(q) || m.description.toLowerCase().includes(q);
    });
  }, [MEMORIES, activeTab, searchQuery]);

  return (
    <div className="h-full flex flex-col p-4 space-y-4 relative overflow-hidden bg-[#07090E] text-[#D7E2EE] font-mono">
      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {deletingId !== null && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          >
            <div className="bg-[#0B1018] rounded-sm p-5 border border-rose-500/40 max-w-xs w-full space-y-3.5 text-center shadow-[0_0_30px_rgba(244,63,94,0.15)]">
              <div className="w-10 h-10 rounded-sm bg-rose-950/40 text-rose-400 flex items-center justify-center mx-auto border border-rose-500/30">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-[#D7E2EE] uppercase tracking-wider">
                PURGE NEURAL RECORD?
              </h3>
              <p className="text-xs text-[#8292A6] font-sans leading-relaxed">
                Confirm erasure of this synapse memory node from operative neural store.
              </p>
              <div className="flex gap-2 pt-1">
                <button
                  onClick={() => setDeletingId(null)}
                  className="flex-1 py-2 rounded-xs border border-[rgba(0,217,255,0.2)] bg-[#0E151E] text-[#8292A6] text-xs font-bold tracking-wider hover:text-[#D7E2EE] transition-colors"
                >
                  [ CANCEL ]
                </button>
                <button
                  onClick={() => handleDelete(deletingId)}
                  className="flex-1 py-2 rounded-xs bg-rose-950/60 border border-rose-500/50 text-rose-300 text-xs font-bold tracking-wider hover:bg-rose-900 transition-colors"
                >
                  [ PURGE ]
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Clear All Category Confirmation Modal */}
      <AnimatePresence>
        {showClearConfirm && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          >
            <div className="bg-[#0B1018] rounded-sm p-5 border border-rose-500/40 max-w-xs w-full space-y-3.5 text-center shadow-[0_0_30px_rgba(244,63,94,0.15)]">
              <div className="w-10 h-10 rounded-sm bg-rose-950/40 text-rose-400 flex items-center justify-center mx-auto border border-rose-500/30">
                <Trash2 className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-[#D7E2EE] uppercase tracking-wider">
                PURGE {activeTab === 'player' ? 'ALL ROUTINES' : 'SYSTEM LORE'}?
              </h3>
              <p className="text-xs text-[#8292A6] font-sans leading-relaxed">
                This will permanently delete all {activeTab === 'player' ? 'user rules and routines' : 'system lore entries'} in this category.
              </p>
              <div className="flex gap-2 pt-1">
                <button
                  onClick={() => setShowClearConfirm(false)}
                  className="flex-1 py-2 rounded-xs border border-[rgba(0,217,255,0.2)] bg-[#0E151E] text-[#8292A6] text-xs font-bold tracking-wider hover:text-[#D7E2EE] transition-colors"
                >
                  [ CANCEL ]
                </button>
                <button
                  onClick={handleClearCategory}
                  className="flex-1 py-2 rounded-xs bg-rose-950/60 border border-rose-500/50 text-rose-300 text-xs font-bold tracking-wider hover:bg-rose-900 transition-colors"
                >
                  [ PURGE ALL ]
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Edit Memory Modal */}
      <AnimatePresence>
        {editingMemory && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          >
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[#0B1018] rounded-sm p-5 border border-[rgba(0,217,255,0.4)] max-w-sm w-full space-y-3.5 shadow-[0_0_30px_rgba(0,217,255,0.1)]"
            >
              <div className="flex justify-between items-center pb-2 border-b border-[rgba(0,217,255,0.18)]">
                <div>
                  <p className="text-[9px] font-bold text-[#00D9FF] tracking-widest uppercase">NEURAL OVERWRITE</p>
                  <h3 className="text-xs font-bold text-[#D7E2EE] uppercase tracking-wider">
                    EDIT SYNAPSE RECORD
                  </h3>
                </div>
                <button
                  onClick={() => setEditingMemory(null)}
                  className="w-7 h-7 rounded-xs flex items-center justify-center text-[#8292A6] hover:text-[#D7E2EE] hover:bg-[#0E151E] transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSaveEdit} className="space-y-3">
                <div>
                  <label className="text-[9px] font-bold text-[#8292A6] uppercase tracking-wider block mb-1">Title</label>
                  <input 
                    type="text" 
                    value={editTitle}
                    onChange={e => setEditTitle(e.target.value)}
                    className="w-full bg-[#07090E] border border-[rgba(0,217,255,0.2)] rounded-xs px-2.5 py-1.5 text-xs text-[#D7E2EE] focus:outline-none focus:border-[#00D9FF]"
                    required
                  />
                </div>
                <div>
                  <label className="text-[9px] font-bold text-[#8292A6] uppercase tracking-wider block mb-1">Content</label>
                  <textarea 
                    value={editDesc}
                    onChange={e => setEditDesc(e.target.value)}
                    className="w-full bg-[#07090E] border border-[rgba(0,217,255,0.2)] rounded-xs px-2.5 py-1.5 text-xs text-[#D7E2EE] focus:outline-none focus:border-[#00D9FF] h-24 resize-none"
                    required
                  />
                </div>
                <div className="flex gap-2 pt-1">
                  <button 
                    type="button"
                    onClick={() => setEditingMemory(null)} 
                    className="flex-1 py-2 rounded-xs border border-[rgba(0,217,255,0.2)] bg-[#0E151E] text-[#8292A6] text-xs font-bold tracking-wider hover:text-[#D7E2EE]"
                  >
                    [ CANCEL ]
                  </button>
                  <button 
                    type="submit" 
                    className="flex-1 py-2 rounded-xs bg-[#00D9FF] text-[#07090E] text-xs font-bold tracking-wider hover:bg-[#00B8D9] shadow-[0_0_12px_rgba(0,217,255,0.3)]"
                  >
                    [ SAVE OVERWRITE ]
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Header Bar */}
      <div className="flex justify-between items-center shrink-0">
        <div className="flex items-center gap-3">
          <button 
            onClick={onBack} 
            className="w-9 h-9 rounded-sm bg-[#0E151E] flex justify-center items-center hover:bg-[#07090E] transition-colors border border-[rgba(0,217,255,0.2)] text-[#8292A6] hover:text-[#00D9FF]"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#00D9FF] animate-pulse" />
              <p className="text-[9px] font-bold tracking-widest text-[#00D9FF] uppercase">NEURAL ARCHIVE</p>
            </div>
            <h1 className="text-sm sm:text-base font-bold tracking-wider text-[#D7E2EE] uppercase">MEMORY BANK</h1>
          </div>
        </div>

        <button 
          onClick={() => {
            playSound('click');
            setIsAdding(prev => !prev);
          }}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-[#00D9FF] hover:bg-[#00B8D9] text-[#07090E] text-xs font-bold tracking-wider uppercase shadow-[0_0_12px_rgba(0,217,255,0.3)] transition-all active:scale-95"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>NEW NODE</span>
        </button>
      </div>

      {/* Category Tabs */}
      <div className="flex gap-2 p-1 bg-[#0B1018] rounded-sm shrink-0 border border-[rgba(0,217,255,0.18)]">
        <button 
          onClick={() => {
            playSound('navigate');
            setActiveTab('player');
          }} 
          className={`flex-1 py-2 rounded-xs text-xs tracking-wider font-bold transition-all flex items-center justify-center gap-2 ${
            activeTab === 'player' 
              ? 'bg-[#0E151E] text-[#00D9FF] border border-[#00D9FF] shadow-[0_0_10px_rgba(0,217,255,0.15)]' 
              : 'text-[#8292A6] hover:text-[#D7E2EE]'
          }`}
        >
          <Brain className="w-3.5 h-3.5" />
          <span>[ ROUTINES & RULES ]</span>
        </button>
        <button 
          onClick={() => {
            playSound('navigate');
            setActiveTab('system');
          }} 
          className={`flex-1 py-2 rounded-xs text-xs tracking-wider font-bold transition-all flex items-center justify-center gap-2 ${
            activeTab === 'system' 
              ? 'bg-[#0E151E] text-[#00D9FF] border border-[#00D9FF] shadow-[0_0_10px_rgba(0,217,255,0.15)]' 
              : 'text-[#8292A6] hover:text-[#D7E2EE]'
          }`}
        >
          <Cpu className="w-3.5 h-3.5" />
          <span>[ SYSTEM LORE ]</span>
        </button>
      </div>

      {/* Search & Top Action Bar */}
      <div className="flex items-center gap-2 shrink-0">
        <div className="relative flex-1">
          <Search className="w-3.5 h-3.5 text-[#536174] absolute left-3 top-1/2 -translate-y-1/2" />
          <input 
            type="text"
            placeholder={`Filter ${activeTab === 'player' ? 'routines and rules' : 'system lore'}...`}
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full bg-[#0B1018] border border-[rgba(0,217,255,0.2)] rounded-sm pl-8 pr-8 py-2 text-xs text-[#D7E2EE] placeholder-[#536174] focus:outline-none focus:border-[#00D9FF]"
          />
          {searchQuery && (
            <button 
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#8292A6] hover:text-[#D7E2EE]"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {filteredMemories.length > 0 && (
          <button
            onClick={() => setShowClearConfirm(true)}
            className="p-2 rounded-sm bg-[#0E151E] border border-rose-500/30 text-rose-400 hover:text-rose-300 hover:bg-rose-950/40 transition-colors"
            title="Purge all in category"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Add New Memory Expandable Card */}
      <AnimatePresence>
        {isAdding && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-[#0B1018] rounded-sm p-4 border border-[rgba(0,217,255,0.3)] shadow-[0_0_20px_rgba(0,217,255,0.08)] flex flex-col gap-3 overflow-hidden shrink-0"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold tracking-widest text-[#00D9FF] uppercase">
                INITIALIZE NEW NEURAL MEMORY
              </span>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setNewType('player')}
                  className={`px-2 py-0.5 rounded-xs text-[9px] font-bold uppercase ${newType === 'player' ? 'bg-[#00D9FF] text-[#07090E]' : 'bg-[#0E151E] text-[#8292A6]'}`}
                >
                  PLAYER
                </button>
                <button
                  type="button"
                  onClick={() => setNewType('system')}
                  className={`px-2 py-0.5 rounded-xs text-[9px] font-bold uppercase ${newType === 'system' ? 'bg-[#00D9FF] text-[#07090E]' : 'bg-[#0E151E] text-[#8292A6]'}`}
                >
                  SYSTEM
                </button>
              </div>
            </div>

            <input 
              type="text" 
              placeholder="Memory Title (e.g. Daily Schedule Rule)..." 
              value={newTitle}
              onChange={e => setNewTitle(e.target.value)}
              className="bg-[#07090E] border border-[rgba(0,217,255,0.2)] rounded-xs px-2.5 py-1.5 text-xs text-[#D7E2EE] focus:outline-none focus:border-[#00D9FF]"
            />
            <textarea 
              placeholder="Operational rules, routines, constraints or information for the AI to retain..." 
              value={newDesc}
              onChange={e => setNewDesc(e.target.value)}
              className="bg-[#07090E] border border-[rgba(0,217,255,0.2)] rounded-xs px-2.5 py-1.5 text-xs text-[#D7E2EE] focus:outline-none focus:border-[#00D9FF] h-20 resize-none"
            />
            <div className="flex gap-2 pt-1">
              <button 
                type="button"
                onClick={() => setIsAdding(false)} 
                className="flex-1 py-2 rounded-xs border border-[rgba(0,217,255,0.2)] bg-[#0E151E] text-[#8292A6] text-xs font-bold tracking-wider hover:text-[#D7E2EE]"
              >
                [ CANCEL ]
              </button>
              <button 
                type="button"
                onClick={handleAdd} 
                className="flex-1 py-2 rounded-xs bg-[#00D9FF] text-[#07090E] text-xs font-bold tracking-wider uppercase hover:bg-[#00B8D9] shadow-[0_0_12px_rgba(0,217,255,0.3)]"
              >
                [ SAVE MEMORY ]
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Memory List Container */}
      <div className="flex-1 flex flex-col min-h-0 space-y-2">
        <div className="flex justify-between items-center px-1">
          <h2 className="text-[10px] font-bold tracking-widest text-[#8292A6] uppercase">
            {activeTab === 'player' ? 'SYNAPSE ENTRIES' : 'UNLOCKED LORE LOGS'} ({filteredMemories.length})
          </h2>
          <span className="text-[9px] text-[#00D9FF]">SYNCED TO AI CONTEXT</span>
        </div>

        <motion.div 
          initial="hidden"
          animate="show"
          variants={{
            hidden: { opacity: 0 },
            show: { opacity: 1, transition: { staggerChildren: 0.06 } }
          }}
          className="flex-1 overflow-y-auto space-y-2.5 hide-scrollbar pb-24 px-0.5"
        >
          {filteredMemories.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-8 space-y-3 opacity-60">
              <div className="w-12 h-12 rounded-sm bg-[#0B1018] border border-[rgba(0,217,255,0.2)] flex items-center justify-center text-[#00D9FF]">
                {activeTab === 'system' ? <Cpu className="w-6 h-6" /> : <Brain className="w-6 h-6" />}
              </div>
              <div className="space-y-1 max-w-xs">
                <p className="text-xs text-[#D7E2EE] font-bold tracking-widest uppercase">
                  {searchQuery ? 'NO MATCHING RECORDS' : activeTab === 'system' ? 'SYSTEM LORE EMPTY' : 'NO ROUTINES STORED'}
                </p>
                <p className="text-[11px] text-[#8292A6] font-sans leading-relaxed">
                  {searchQuery 
                    ? `No entries match "${searchQuery}".` 
                    : activeTab === 'system' 
                    ? 'Level up and complete quests to uncover system fragments.' 
                    : 'Save important rules or tell the AI "Remember this" to populate memory bank.'}
                </p>
              </div>

              {!searchQuery && activeTab === 'player' && (
                <button
                  onClick={() => setIsAdding(true)}
                  className="px-3.5 py-1.5 rounded-sm bg-[#0E151E] border border-[rgba(0,217,255,0.3)] text-[#00D9FF] text-xs font-bold tracking-wider uppercase hover:bg-[#00D9FF] hover:text-[#07090E] transition-all mt-2"
                >
                  + ADD INITIAL MEMORY
                </button>
              )}
            </div>
          ) : (
            filteredMemories.map(memory => (
              <motion.div 
                layout
                variants={{
                  hidden: { opacity: 0, y: 15, scale: 0.98 },
                  show: { opacity: 1, y: 0, scale: 1, transition: { type: "spring", stiffness: 350, damping: 25 } }
                }}
                exit={{ opacity: 0, scale: 0.98 }}
                key={memory.id} 
                className="bg-[#0B1018] rounded-sm p-3.5 flex flex-col gap-2 border border-[rgba(0,217,255,0.18)] hover:border-[rgba(0,217,255,0.4)] transition-all"
              >
                {/* Header of Memory Card */}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 rounded-xs flex items-center justify-center text-[10px] bg-[#0E151E] text-[#00D9FF] border border-[rgba(0,217,255,0.3)] shrink-0">
                      {activeTab === 'system' ? <Cpu className="w-3 h-3" /> : <Brain className="w-3 h-3" />}
                    </div>
                    <h3 className="font-bold text-xs truncate text-[#D7E2EE] uppercase">
                      {memory.title}
                    </h3>
                  </div>

                  {/* Actions (Copy, Edit, Delete) */}
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => handleCopy(memory)}
                      className="w-6 h-6 rounded-xs flex items-center justify-center text-[#8292A6] hover:text-[#00D9FF] hover:bg-[#0E151E] transition-colors"
                      title="Copy to clipboard"
                    >
                      {copiedId === memory.id ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    </button>

                    <button
                      onClick={() => handleStartEdit(memory)}
                      className="w-6 h-6 rounded-xs flex items-center justify-center text-[#8292A6] hover:text-[#00D9FF] hover:bg-[#0E151E] transition-colors"
                      title="Edit Memory"
                    >
                      <Edit3 className="w-3 h-3" />
                    </button>

                    <button 
                      onClick={() => setDeletingId(memory.id)}
                      className="w-6 h-6 rounded-xs flex items-center justify-center text-[#8292A6] hover:text-rose-400 hover:bg-rose-950/40 transition-colors"
                      title="Delete Memory"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                {/* Description Body */}
                <p className="text-xs font-mono leading-relaxed whitespace-pre-wrap text-[#8292A6]">
                  {memory.description}
                </p>

                {/* Footer Metadata */}
                <div className="flex justify-between items-center pt-1.5 border-t border-[rgba(0,217,255,0.1)] text-[9px] text-[#536174]">
                  <span className="flex items-center gap-1">
                    <Clock className="w-2.5 h-2.5" /> {memory.date || 'Active'}
                  </span>
                  <span className="uppercase text-[8px] tracking-wider px-1.5 py-0.5 rounded-xs bg-[#0E151E] text-[#00D9FF] border border-[rgba(0,217,255,0.2)]">
                    {memory.type === 'system' ? 'SYSTEM LORE' : 'ROUTINE RULE'}
                  </span>
                </div>
              </motion.div>
            ))
          )}
        </motion.div>
      </div>
    </div>
  );
}
