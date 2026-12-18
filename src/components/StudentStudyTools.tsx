import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Layers, RotateCw, CheckCircle2, XCircle, Sparkles, Calculator, 
  BookOpen, Clock, Play, Pause, RotateCcw, Volume2, VolumeX, Lightbulb, 
  AlertTriangle, Star, Check, Flame, Trophy, ChevronLeft, ChevronRight, Bookmark
} from 'lucide-react';
import { formatLatexAndMath } from './StudySheetRenderer';
import { playSound } from '../utils/audio';

export interface Flashcard {
  id: string;
  front: string;
  back: string;
  hint?: string;
  mnemonic?: string;
  category?: string;
}

export interface FlashcardDeckData {
  title: string;
  subject?: string;
  cards: Flashcard[];
}

export interface StepByStepData {
  problemTitle: string;
  subject?: string;
  givenData?: { variable: string; value: string; unit?: string }[];
  targetUnknown?: { variable: string; description: string };
  formulas?: string[];
  steps: { stepNumber: number; description: string; calculation?: string; note?: string }[];
  finalAnswer: { value: string; unit?: string; statement?: string };
  pitfalls?: string[];
}

export interface ExamCheatsheetData {
  title: string;
  subject?: string;
  highYieldQuestions?: { question: string; shortAnswer: string; frequencyStars?: number }[];
  formulasAndUnits?: { name: string; formula: string; units?: string }[];
  mnemonics?: { concept: string; memoryHook: string }[];
  commonTraps?: string[];
}

// 🗂️ Interactive 3D Flashcard Deck Component
export function FlashcardDeck({ data, onSaveToMemory }: { data: FlashcardDeckData; onSaveToMemory?: (title: string, content: string) => void }) {
  const { title, subject, cards } = data;
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [masteredIds, setMasteredIds] = useState<Record<string, boolean>>({});
  const [isSaved, setIsSaved] = useState(false);

  if (!cards || cards.length === 0) return null;

  const currentCard = cards[currentIndex] || cards[0];
  const masteredCount = Object.values(masteredIds).filter(Boolean).length;
  const progressPercent = Math.round((masteredCount / cards.length) * 100);

  const handleNext = () => {
    setIsFlipped(false);
    setShowHint(false);
    setCurrentIndex((prev) => (prev + 1) % cards.length);
  };

  const handlePrev = () => {
    setIsFlipped(false);
    setShowHint(false);
    setCurrentIndex((prev) => (prev - 1 + cards.length) % cards.length);
  };

  const handleMarkMastered = (correct: boolean) => {
    setMasteredIds((prev) => ({ ...prev, [currentCard.id || currentIndex]: correct }));
    if (correct) {
      playSound('success');
    }
    handleNext();
  };

  const handleSave = () => {
    if (onSaveToMemory) {
      const markdown = cards.map(c => `**Q: ${c.front}**\n*A: ${c.back}*${c.mnemonic ? `\n💡 Mnemonic: ${c.mnemonic}` : ''}`).join('\n\n');
      onSaveToMemory(title, markdown);
      setIsSaved(true);
      playSound('success');
    }
  };

  return (
    <div className="my-4 p-3.5 sm:p-5 rounded-2xl bg-[#090b14] border border-[#8B5CF6]/40 shadow-xl max-w-full overflow-hidden">
      {/* Top Header */}
      <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3 mb-3">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-[#8B5CF6]/20 border border-[#8B5CF6]/40 flex items-center justify-center text-[#8B5CF6] shrink-0">
            <Layers className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h4 className="text-xs sm:text-sm font-display font-bold text-white truncate">{title}</h4>
            <span className="text-[10px] font-mono text-slate-400">{subject || 'ACTIVE RECALL DECK'}</span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
            {masteredCount}/{cards.length} Mastered
          </span>
          {onSaveToMemory && (
            <button
              onClick={handleSave}
              disabled={isSaved}
              className={`p-1.5 rounded-lg border text-xs transition-all flex items-center gap-1 ${
                isSaved ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' : 'bg-white/5 hover:bg-white/10 text-slate-300 border-white/10'
              }`}
              title="Save deck to Memorize bank"
            >
              <Bookmark className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-1.5 bg-white/5 rounded-full mb-3 overflow-hidden">
        <div 
          className="h-full bg-gradient-to-r from-[#8B5CF6] to-[#4F9DFF] transition-all duration-300"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* 3D Flipping Card Stage */}
      <div className="relative min-h-[300px] sm:min-h-[270px] w-full perspective-1000 my-2">
        <motion.div
          animate={{ rotateY: isFlipped ? 180 : 0 }}
          transition={{ duration: 0.45, ease: "easeInOut" }}
          className="w-full min-h-[300px] sm:min-h-[270px] relative cursor-pointer select-none [transform-style:preserve-3d]"
          onClick={() => setIsFlipped(!isFlipped)}
        >
          {/* Front Face (Question) */}
          <div className="absolute inset-0 rounded-2xl bg-[#0f1322] border-2 border-[#8B5CF6]/30 p-4 sm:p-5 flex flex-col justify-between [backface-visibility:hidden] shadow-lg overflow-hidden">
            <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono shrink-0 pb-2 border-b border-white/5">
              <span className="px-2 py-0.5 rounded bg-white/5 border border-white/10">QUESTION {currentIndex + 1} OF {cards.length}</span>
              <span className="flex items-center gap-1 text-[#8B5CF6]">
                <RotateCw className="w-3 h-3" /> Tap to reveal answer
              </span>
            </div>

            <div className="my-auto text-center px-1 sm:px-3 py-2 max-h-[170px] overflow-y-auto hide-scrollbar">
              <p className="text-sm sm:text-base font-medium text-white leading-relaxed">
                {formatLatexAndMath(currentCard.front)}
              </p>
              {showHint && currentCard.hint && (
                <div className="mt-3 p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-300 flex items-center justify-center gap-1.5 animate-in fade-in">
                  <Lightbulb className="w-3.5 h-3.5 shrink-0 text-amber-400" />
                  <span>Hint: {currentCard.hint}</span>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-white/5 shrink-0">
              {currentCard.hint ? (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowHint(!showHint);
                  }}
                  className="text-[11px] text-amber-400 hover:text-amber-300 flex items-center gap-1 font-mono py-1 px-1.5 rounded hover:bg-amber-500/10 transition-colors"
                >
                  <Lightbulb className="w-3 h-3" /> {showHint ? 'Hide Hint' : 'Show Hint'}
                </button>
              ) : <div />}
              <span className="text-[10px] text-slate-500 font-mono">Tap card to flip ↵</span>
            </div>
          </div>

          {/* Back Face (Answer) */}
          <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-[#13192f] to-[#0d1120] border-2 border-emerald-500/40 p-4 sm:p-5 flex flex-col justify-between [backface-visibility:hidden] [transform:rotateY(180deg)] shadow-lg overflow-hidden">
            <div className="flex items-center justify-between text-[10px] text-emerald-400 font-mono shrink-0 pb-2 border-b border-emerald-500/20">
              <span className="px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/30 font-bold">ANSWER {currentIndex + 1}/{cards.length}</span>
              <span className="flex items-center gap-1 text-slate-400">
                <RotateCw className="w-3 h-3" /> Tap to flip back
              </span>
            </div>

            <div className="my-auto text-center px-1 sm:px-3 py-2 max-h-[170px] overflow-y-auto hide-scrollbar space-y-2.5">
              <p className="text-xs sm:text-sm font-semibold text-emerald-200 leading-relaxed text-left sm:text-center">
                {formatLatexAndMath(currentCard.back)}
              </p>
              {currentCard.mnemonic && (
                <div className="p-2.5 rounded-xl bg-[#8B5CF6]/15 border border-[#8B5CF6]/30 text-xs text-[#c4b5fd] flex items-center justify-center gap-2 text-left">
                  <Sparkles className="w-4 h-4 shrink-0 text-amber-300" />
                  <span className="leading-snug"><strong className="text-amber-200">Mnemonic:</strong> {currentCard.mnemonic}</span>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-white/5 shrink-0 text-[10px] text-slate-400 font-mono">
              <span>Card {currentIndex + 1} of {cards.length}</span>
              <span className="text-emerald-400">Rate your recall below ↓</span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Bottom Controls */}
      <div className="flex items-center justify-between gap-2 mt-4 pt-3.5 border-t border-white/10">
        <button
          onClick={handlePrev}
          className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 transition-colors shrink-0"
          title="Previous Card"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        {/* Recall Mastery Buttons */}
        <div className="flex items-center justify-center gap-2 flex-1 min-w-0">
          <button
            onClick={() => handleMarkMastered(false)}
            className="px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 text-xs font-semibold flex items-center gap-1.5 transition-all active:scale-95 shrink-0"
          >
            <XCircle className="w-3.5 h-3.5" />
            <span className="truncate">Need Review</span>
          </button>
          <button
            onClick={() => handleMarkMastered(true)}
            className="px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/40 text-xs font-semibold flex items-center gap-1.5 transition-all active:scale-95 shadow-[0_0_12px_rgba(16,185,129,0.2)] shrink-0"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span className="truncate">Mastered (+10 XP)</span>
          </button>
        </div>

        <button
          onClick={handleNext}
          className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 transition-colors shrink-0"
          title="Next Card"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

// 🧮 Step-by-Step Problem & Numerical Solver
export function StepByStepSolver({ data }: { data: StepByStepData }) {
  const { problemTitle, subject, givenData, targetUnknown, formulas, steps, finalAnswer, pitfalls } = data;

  return (
    <div className="my-4 p-4 sm:p-5 rounded-2xl bg-[#090b14] border border-[#4F9DFF]/40 shadow-xl max-w-full overflow-hidden text-left">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#4F9DFF]/20 border border-[#4F9DFF]/40 flex items-center justify-center text-[#4F9DFF] shrink-0">
            <Calculator className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs sm:text-sm font-display font-bold text-white tracking-wide">{problemTitle}</h4>
            <span className="text-[10px] font-mono text-slate-400">{subject || 'NUMERICAL & STEP-BY-STEP SOLUTION'}</span>
          </div>
        </div>
        <span className="px-2 py-0.5 rounded-full text-[9px] font-mono font-bold bg-[#4F9DFF]/15 text-[#4F9DFF] border border-[#4F9DFF]/30">
          SOLVER
        </span>
      </div>

      {/* Given Data & Target Unknown Grid */}
      {(givenData?.length || targetUnknown) && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-3.5">
          {givenData && givenData.length > 0 && (
            <div className="p-3 rounded-xl bg-white/[0.02] border border-white/10">
              <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block mb-1.5">
                📋 GIVEN VARIABLES:
              </span>
              <div className="space-y-1">
                {givenData.map((g, idx) => (
                  <div key={idx} className="text-xs text-slate-200 flex items-center justify-between font-mono">
                    <span className="text-[#8B5CF6] font-semibold">{formatLatexAndMath(g.variable)}</span>
                    <span>= {formatLatexAndMath(g.value)} {g.unit && <span className="text-slate-400 text-[10px]">{g.unit}</span>}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {targetUnknown && (
            <div className="p-3 rounded-xl bg-[#8B5CF6]/10 border border-[#8B5CF6]/20">
              <span className="text-[10px] font-mono uppercase tracking-wider text-[#c4b5fd] block mb-1.5">
                🎯 TO CALCULATE / FIND:
              </span>
              <div className="text-xs text-white font-mono font-semibold">
                <span>{formatLatexAndMath(targetUnknown.variable)}</span>
                <p className="text-[11px] text-slate-300 font-sans font-normal mt-0.5">{targetUnknown.description}</p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Core Formula Box */}
      {formulas && formulas.length > 0 && (
        <div className="p-3 rounded-xl bg-[#4F9DFF]/10 border border-[#4F9DFF]/30 mb-3.5">
          <span className="text-[10px] font-mono uppercase tracking-wider text-[#93c5fd] block mb-1">
            ⚙️ CORE FORMULA USED:
          </span>
          <div className="flex flex-wrap gap-2">
            {formulas.map((f, idx) => (
              <code key={idx} className="px-2 py-1 rounded bg-black/60 text-[#4F9DFF] text-xs font-mono font-bold border border-[#4F9DFF]/30">
                {formatLatexAndMath(f)}
              </code>
            ))}
          </div>
        </div>
      )}

      {/* Step by Step Timeline */}
      <div className="space-y-2.5 my-3">
        <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block">
          📝 STEP-BY-STEP CALCULATION:
        </span>
        {steps.map((step, idx) => (
          <div key={idx} className="p-3 rounded-xl bg-white/[0.02] border border-white/5 flex items-start gap-3">
            <div className="w-5 h-5 rounded-full bg-[#8B5CF6]/20 border border-[#8B5CF6]/40 flex items-center justify-center text-[10px] font-mono font-bold text-[#8B5CF6] shrink-0 mt-0.5">
              {step.stepNumber || idx + 1}
            </div>
            <div className="space-y-1 flex-1 min-w-0">
              <p className="text-xs text-slate-200 leading-relaxed font-medium">
                {formatLatexAndMath(step.description)}
              </p>
              {step.calculation && (
                <div className="p-2 rounded bg-black/50 border border-white/10 font-mono text-xs text-[#4F9DFF] overflow-x-auto">
                  {formatLatexAndMath(step.calculation)}
                </div>
              )}
              {step.note && (
                <p className="text-[11px] text-slate-400 italic">💡 {formatLatexAndMath(step.note)}</p>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Final Answer Banner */}
      <div className="my-3 p-3.5 rounded-xl bg-gradient-to-r from-emerald-500/20 via-emerald-500/10 to-transparent border border-emerald-500/40 flex items-center justify-between gap-3">
        <div>
          <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400 block font-bold">
            🏆 FINAL RESULT:
          </span>
          <p className="text-xs text-slate-200 mt-0.5">{finalAnswer.statement || 'Calculated Answer'}</p>
        </div>
        <div className="text-right font-mono font-bold text-sm sm:text-base text-emerald-300 shrink-0">
          <span>{formatLatexAndMath(finalAnswer.value)}</span> {finalAnswer.unit && <span className="text-xs text-emerald-400">{finalAnswer.unit}</span>}
        </div>
      </div>

      {/* Common Pitfalls / Exam Traps */}
      {pitfalls && pitfalls.length > 0 && (
        <div className="mt-3 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300">
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider mb-1">
            <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
            <span>COMMON EXAM PITFALLS & MISTAKES TO AVOID:</span>
          </div>
          <ul className="list-disc list-inside space-y-1 text-xs text-slate-300">
            {pitfalls.map((p, idx) => (
              <li key={idx}>{formatLatexAndMath(p)}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

// 📋 Condensed Exam Cheat-Sheet & High-Yield Revision Card
export function ExamCheatsheet({ data }: { data: ExamCheatsheetData }) {
  const { title, subject, highYieldQuestions, formulasAndUnits, mnemonics, commonTraps } = data;

  return (
    <div className="my-4 p-4 sm:p-5 rounded-2xl bg-[#0a0c16] border border-amber-500/40 shadow-xl max-w-full overflow-hidden text-left">
      {/* Top Header */}
      <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 shrink-0">
            <Star className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs sm:text-sm font-display font-bold text-white tracking-wide">{title}</h4>
            <span className="text-[10px] font-mono text-slate-400">{subject || 'EXAM REVISION CHEAT-SHEET'}</span>
          </div>
        </div>
        <span className="px-2 py-0.5 rounded-full text-[9px] font-mono font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30">
          HIGH-YIELD
        </span>
      </div>

      {/* 2-Column Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
        {/* Formulas & Units */}
        {formulasAndUnits && formulasAndUnits.length > 0 && (
          <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/10 space-y-2">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[#4F9DFF] font-bold block">
              📦 MUST-KNOW FORMULAS & UNITS:
            </span>
            <div className="space-y-1.5">
              {formulasAndUnits.map((f, idx) => (
                <div key={idx} className="p-2 rounded-lg bg-black/40 border border-white/5 flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-300 font-sans text-[11px]">{f.name}:</span>
                  <div className="text-right">
                    <span className="text-[#4F9DFF] font-bold">{formatLatexAndMath(f.formula)}</span>
                    {f.units && <span className="text-[10px] text-slate-400 block">({f.units})</span>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Mnemonics & Memory Hooks */}
        {mnemonics && mnemonics.length > 0 && (
          <div className="p-3.5 rounded-xl bg-[#8B5CF6]/10 border border-[#8B5CF6]/20 space-y-2">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[#c4b5fd] font-bold block">
              🧠 MEMORY TRICKS & MNEMONICS:
            </span>
            <div className="space-y-1.5">
              {mnemonics.map((m, idx) => (
                <div key={idx} className="p-2 rounded-lg bg-black/40 border border-white/5 text-xs">
                  <span className="font-semibold text-white block">{m.concept}</span>
                  <span className="text-amber-300 font-medium text-[11px]">💡 {m.memoryHook}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 5-Star High-Yield Questions */}
      {highYieldQuestions && highYieldQuestions.length > 0 && (
        <div className="my-3 space-y-2">
          <span className="text-[10px] font-mono uppercase tracking-wider text-amber-300 font-bold block">
            ⭐️ TOP HIGH-FREQUENCY EXAM QUESTIONS:
          </span>
          <div className="space-y-1.5">
            {highYieldQuestions.map((q, idx) => (
              <div key={idx} className="p-3 rounded-xl bg-white/[0.02] border border-white/10 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-bold text-white">{q.question}</p>
                  {q.frequencyStars && (
                    <span className="text-[10px] text-amber-400 shrink-0 font-mono">
                      {'★'.repeat(q.frequencyStars)}
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-300 leading-relaxed font-sans">{formatLatexAndMath(q.shortAnswer)}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Common Exam Traps */}
      {commonTraps && commonTraps.length > 0 && (
        <div className="mt-3 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300">
          <span className="text-[10px] font-bold uppercase tracking-wider block mb-1">
            ⚠️ 3 COMMON EXAM MISTAKES:
          </span>
          <ul className="list-disc list-inside space-y-1 text-xs text-slate-300">
            {commonTraps.map((t, idx) => (
              <li key={idx}>{formatLatexAndMath(t)}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

// ⏱️ Focus Sprint / Pomodoro Study Session Timer
export function FocusSprintTimer({ 
  durationMinutes = 25, 
  goal = "Deep Study Focus Sprint", 
  subject = "GENERAL",
  onComplete 
}: { 
  durationMinutes?: number; 
  goal?: string; 
  subject?: string;
  onComplete?: () => void;
}) {
  const [timeLeft, setTimeLeft] = useState(durationMinutes * 60);
  const [isActive, setIsActive] = useState(false);
  const [isFinished, setIsFinished] = useState(false);

  useEffect(() => {
    let interval: any = null;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((t) => t - 1);
      }, 1000);
    } else if (timeLeft === 0 && isActive) {
      setIsActive(false);
      setIsFinished(true);
      playSound('success');
      if (onComplete) onComplete();
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeft, onComplete]);

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const progressPercent = Math.round(((durationMinutes * 60 - timeLeft) / (durationMinutes * 60)) * 100);

  return (
    <div className="my-4 p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-[#0c0e18] to-[#12182c] border border-[#8B5CF6]/40 shadow-xl max-w-full overflow-hidden text-center">
      <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-3">
        <div className="flex items-center gap-2 text-left">
          <Clock className="w-5 h-5 text-[#8B5CF6] animate-pulse" />
          <div>
            <h4 className="text-xs sm:text-sm font-display font-bold text-white">{goal}</h4>
            <span className="text-[10px] font-mono text-slate-400">{subject} • {durationMinutes} MIN SPRINT</span>
          </div>
        </div>
        <span className="px-2 py-0.5 rounded-full text-[9px] font-mono font-bold bg-[#8B5CF6]/20 text-[#8B5CF6] border border-[#8B5CF6]/40">
          FOCUS MODE
        </span>
      </div>

      {/* Radial / Countdown Timer Display */}
      <div className="my-4 flex flex-col items-center justify-center">
        <div className="text-4xl sm:text-5xl font-mono font-bold text-white tracking-widest drop-shadow-[0_0_20px_rgba(139,92,246,0.5)]">
          {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
        </div>
        <p className="text-[10px] font-mono text-slate-400 mt-2 uppercase tracking-wider">
          {isActive ? '🧠 Focus Sprint Active - Minimize Distractions' : isFinished ? '🎉 SPRINT COMPLETE! +50 XP AWARDED' : 'Ready to start'}
        </p>

        {/* Progress Bar */}
        <div className="w-48 h-1.5 bg-white/10 rounded-full mt-3 overflow-hidden">
          <div 
            className="h-full bg-gradient-to-r from-[#8B5CF6] to-[#4F9DFF] transition-all duration-500"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Timer Controls */}
      <div className="flex items-center justify-center gap-3 pt-2">
        <button
          onClick={() => setIsActive(!isActive)}
          className={`px-4 py-2 rounded-xl text-xs font-display font-bold flex items-center gap-2 transition-all active:scale-95 shadow-lg ${
            isActive 
              ? 'bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40'
              : 'bg-[#8B5CF6] hover:bg-[#7c3aed] text-white shadow-[0_0_20px_rgba(139,92,246,0.4)]'
          }`}
        >
          {isActive ? <><Pause className="w-4 h-4" /> Pause Sprint</> : <><Play className="w-4 h-4" /> Start Focus Sprint</>}
        </button>

        <button
          onClick={() => {
            setIsActive(false);
            setTimeLeft(durationMinutes * 60);
            setIsFinished(false);
          }}
          className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 border border-white/10 transition-colors"
          title="Reset Timer"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

// 🔬 Re-export Interactive Physics Simulation Controller
export { InteractivePhysicsSimulationController } from './InteractivePhysicsSimulationController';
export type { PhysicsSimType, PhysicsSimConfig } from './InteractivePhysicsSimulationController';

