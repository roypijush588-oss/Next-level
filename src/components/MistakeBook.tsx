import { useState, useEffect } from 'react';
import { 
  BookOpen, CheckCircle, Zap, Check
} from 'lucide-react';
import { LearningLoopService } from '../services/learningLoopService';
import { MistakeItem, MistakeCategory } from '../types';
import { useGame } from '../context/GameContext';

export function MistakeBook({ onBack }: { onBack?: () => void }) {
  const { startQuiz } = useGame();
  const [mistakes, setMistakes] = useState<MistakeItem[]>([]);
  const [filterSubject, setFilterSubject] = useState<string>('All');
  const [filterType, setFilterType] = useState<string>('All');
  const [showOnlyUnmastered, setShowOnlyUnmastered] = useState<boolean>(true);

  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const loadMistakes = () => {
    setMistakes(LearningLoopService.getMistakes());
  };

  useEffect(() => {
    loadMistakes();
  }, []);

  const subjects = ['All', ...Array.from(new Set(mistakes.map(m => m.subject)))];

  const filteredMistakes = mistakes.filter(m => {
    if (showOnlyUnmastered && m.mastered) return false;
    if (filterSubject !== 'All' && m.subject !== filterSubject) return false;
    if (filterType !== 'All' && m.mistakeType !== filterType) return false;
    return true;
  });

  const handleResolve = (id: string) => {
    LearningLoopService.resolveMistake(id);
    loadMistakes();
  };

  const handlePracticeMistakes = () => {
    const unmastered = mistakes.filter(m => !m.mastered);
    if (unmastered.length === 0) {
      setStatusMessage('🎉 All logged mistakes have been mastered! Outstanding mastery.');
      setTimeout(() => setStatusMessage(null), 4000);
      return;
    }

    const quizQuestions = unmastered.slice(0, 10).map((m, idx) => ({
      id: `mistake-q-${idx}`,
      question: m.question,
      options: [
        m.correctAnswer,
        m.studentAnswer,
        'None of the above',
        'Cannot be determined without additional constraints'
      ].sort(() => Math.random() - 0.5),
      correctAnswer: m.correctAnswer,
      explanation: m.whyWrong,
      topic: m.topic,
      chapter: m.chapter || 'Mistake Review',
      subject: m.subject
    }));

    startQuiz({
      title: 'Mistake Book Targeted Revision Test',
      subject: filterSubject !== 'All' ? filterSubject : 'Multiple Subjects',
      questions: quizQuestions
    });
  };

  const categoryLabels: Record<MistakeCategory, { label: string; color: string }> = {
    misunderstood_concept: { label: 'Concept Gap', color: 'bg-rose-950/40 text-rose-300 border-rose-500/40' },
    careless_mistake: { label: 'Careless Error', color: 'bg-amber-950/40 text-amber-300 border-amber-500/40' },
    calculation_error: { label: 'Calculation Error', color: 'bg-blue-950/40 text-blue-300 border-blue-500/40' },
    knowledge_gap: { label: 'Unstudied Material', color: 'bg-purple-950/40 text-purple-300 border-purple-500/40' },
    terminology_problem: { label: 'Keyword / Term', color: 'bg-cyan-950/40 text-cyan-300 border-cyan-500/40' },
    guessed_answer: { label: 'Guessed Attempt', color: 'bg-[#0E151E] text-[#8292A6] border-[rgba(0,217,255,0.2)]' }
  };

  return (
    <div className="flex flex-col h-full bg-[#07090E] text-[#D7E2EE] font-mono p-4 sm:p-6 md:p-8 overflow-y-auto space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[rgba(0,217,255,0.18)] pb-4">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-sm bg-[#0E151E] border border-rose-500/30 flex items-center justify-center text-rose-400">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
                <span className="text-[10px] text-rose-400 font-bold tracking-widest uppercase">DISCREPANCY LOG</span>
              </div>
              <h1 className="text-sm sm:text-base font-bold text-[#D7E2EE] tracking-wider uppercase">
                ADAPTIVE MISTAKE BOOK & ERROR DIAGNOSIS
              </h1>
            </div>
          </div>
          <p className="text-[11px] text-[#8292A6] mt-1 font-sans">
            Every recorded discrepancy is converted into targeted active recall missions.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={handlePracticeMistakes}
            className="px-4 py-2 rounded-sm bg-[#0E151E] hover:bg-[#00D9FF] text-[#00D9FF] hover:text-[#07090E] border border-[rgba(0,217,255,0.3)] text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all shadow-[0_0_12px_rgba(0,217,255,0.15)]"
          >
            <Zap className="w-3.5 h-3.5" />
            <span>PRACTICE MISTAKES ({mistakes.filter(m => !m.mastered).length})</span>
          </button>

          {onBack && (
            <button
              onClick={onBack}
              className="px-3.5 py-2 rounded-sm border border-[rgba(0,217,255,0.2)] bg-[#0B1018] text-xs font-bold text-[#8292A6] hover:text-[#00D9FF] hover:border-[rgba(0,217,255,0.4)] transition-all"
            >
              [ RETURN ]
            </button>
          )}
        </div>
      </div>

      {statusMessage && (
        <div className="p-3 rounded-sm bg-emerald-950/40 border border-emerald-500/40 text-emerald-300 text-xs flex items-center justify-between">
          <span>{statusMessage}</span>
          <button onClick={() => setStatusMessage(null)} className="text-emerald-400 font-bold ml-2">✕</button>
        </div>
      )}

      {/* Filter Controls */}
      <div className="flex flex-wrap items-center gap-3 bg-[#0B1018] p-3.5 rounded-sm border border-[rgba(0,217,255,0.18)] text-xs">
        <div className="flex items-center gap-2">
          <span className="text-[#8292A6] font-bold uppercase">Subject:</span>
          <select
            value={filterSubject}
            onChange={e => setFilterSubject(e.target.value)}
            className="bg-[#07090E] border border-[rgba(0,217,255,0.2)] rounded-xs px-2.5 py-1 text-[#D7E2EE] font-mono focus:outline-none focus:border-[#00D9FF]"
          >
            {subjects.map(s => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[#8292A6] font-bold uppercase">Type:</span>
          <select
            value={filterType}
            onChange={e => setFilterType(e.target.value)}
            className="bg-[#07090E] border border-[rgba(0,217,255,0.2)] rounded-xs px-2.5 py-1 text-[#D7E2EE] font-mono focus:outline-none focus:border-[#00D9FF]"
          >
            <option value="All">All Types</option>
            <option value="misunderstood_concept">Concept Gap</option>
            <option value="careless_mistake">Careless Error</option>
            <option value="calculation_error">Calculation Error</option>
            <option value="knowledge_gap">Unstudied</option>
            <option value="terminology_problem">Terminology</option>
          </select>
        </div>

        <label className="flex items-center gap-2 cursor-pointer text-[#8292A6] hover:text-[#D7E2EE] ml-auto">
          <input
            type="checkbox"
            checked={showOnlyUnmastered}
            onChange={e => setShowOnlyUnmastered(e.target.checked)}
            className="rounded border-[rgba(0,217,255,0.3)] bg-[#07090E] text-[#00D9FF] focus:ring-0 w-3.5 h-3.5"
          />
          <span className="text-[11px] uppercase">Unresolved Only</span>
        </label>
      </div>

      {/* Mistakes List */}
      <div className="space-y-3">
        {filteredMistakes.map(item => {
          const categoryInfo = categoryLabels[item.mistakeType] || { label: 'General', color: 'bg-[#0E151E] text-[#8292A6] border-[rgba(0,217,255,0.2)]' };

          return (
            <div 
              key={item.id}
              className={`p-4 rounded-sm border transition-all ${
                item.mastered 
                  ? 'bg-[#0B1018]/60 border-[rgba(0,217,255,0.1)] opacity-70 hover:opacity-100' 
                  : 'bg-[#0B1018] border-[rgba(0,217,255,0.2)] hover:border-[rgba(0,217,255,0.45)]'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2.5 mb-3">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] px-2 py-0.5 rounded-xs bg-[#07090E] border border-[rgba(0,217,255,0.15)] text-[#8292A6]">
                    {item.subject} // {item.topic}
                  </span>
                  <span className={`text-[9px] px-2 py-0.5 rounded-xs border font-bold uppercase tracking-wider ${categoryInfo.color}`}>
                    {categoryInfo.label}
                  </span>
                  {item.repeats > 1 && (
                    <span className="text-[9px] px-2 py-0.5 rounded-xs bg-rose-950/40 text-rose-300 font-bold border border-rose-500/40 uppercase">
                      REPEATED {item.repeats}X
                    </span>
                  )}
                </div>

                <div>
                  {item.mastered ? (
                    <span className="text-[10px] text-emerald-400 font-bold flex items-center gap-1 bg-emerald-950/40 px-2.5 py-1 rounded-xs border border-emerald-500/40 uppercase">
                      <Check className="w-3.5 h-3.5" /> MASTERED
                    </span>
                  ) : (
                    <button
                      onClick={() => handleResolve(item.id)}
                      className="text-[10px] px-2.5 py-1 rounded-xs bg-[#0E151E] hover:bg-emerald-950/50 text-[#8292A6] hover:text-emerald-300 border border-[rgba(0,217,255,0.2)] hover:border-emerald-500/40 font-bold uppercase tracking-wider transition-colors flex items-center gap-1"
                    >
                      <Check className="w-3 h-3" />
                      <span>MARK MASTERED</span>
                    </button>
                  )}
                </div>
              </div>

              <h3 className="text-xs sm:text-sm font-bold text-[#D7E2EE] mb-3 leading-relaxed">
                {item.question}
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs mb-3">
                <div className="p-3 rounded-xs bg-[#07090E] border border-rose-500/20 text-rose-300">
                  <span className="text-[9px] font-bold text-rose-400 block mb-1 uppercase tracking-wider">LOGGED USER ATTEMPT:</span>
                  <p className="font-mono text-xs">{item.studentAnswer || '(Blank / Incomplete)'}</p>
                </div>

                <div className="p-3 rounded-xs bg-[#07090E] border border-emerald-500/20 text-emerald-300">
                  <span className="text-[9px] font-bold text-emerald-400 block mb-1 uppercase tracking-wider">VALIDATED SCIENTIFIC ANSWER:</span>
                  <p className="font-mono text-xs">{item.correctAnswer}</p>
                </div>
              </div>

              {item.whyWrong && (
                <div className="p-3 rounded-xs bg-[#07090E] border border-[rgba(0,217,255,0.15)] text-xs text-[#8292A6]">
                  <span className="font-bold text-[#00D9FF] block mb-1 text-[10px] uppercase tracking-wider">Analysis & Correction Strategy:</span>
                  <p className="leading-relaxed font-sans text-[#D7E2EE]">{item.whyWrong}</p>
                </div>
              )}
            </div>
          );
        })}

        {filteredMistakes.length === 0 && (
          <div className="p-8 text-center rounded-sm bg-[#0B1018] border border-[rgba(0,217,255,0.18)] text-[#8292A6]">
            <div className="w-12 h-12 bg-[#0E151E] rounded-sm flex justify-center items-center mx-auto mb-3 border border-emerald-500/40 text-emerald-400">
              <CheckCircle className="w-6 h-6" />
            </div>
            <p className="text-sm font-bold text-[#D7E2EE] uppercase mb-1">NO DISCREPANCIES DETECTED IN THIS FILTER</p>
            <p className="text-xs text-[#8292A6] font-sans">Execute assessments or practice problem sets to capture and diagnose errors.</p>
          </div>
        )}
      </div>
    </div>
  );
}
