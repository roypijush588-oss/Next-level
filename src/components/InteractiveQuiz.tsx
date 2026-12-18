import { useState } from 'react';
import { useGame } from '../context/GameContext';
import { 
  X, CheckCircle, XCircle, Trophy, ArrowRight, Brain, AlertCircle, 
  Check
} from 'lucide-react';
import { playSound } from '../utils/audio';
import { LearningLoopService } from '../services/learningLoopService';
import { ConfidenceLevel, MistakeCategory } from '../types';

export function InteractiveQuiz() {
  const { activeQuiz, endQuiz, awardQuizRewards, addGeneratedMissions } = useGame();
  
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [textAnswer, setTextAnswer] = useState('');
  const [confidence, setConfidence] = useState<ConfidenceLevel>(75);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [selectedMistakeCategory, setSelectedMistakeCategory] = useState<MistakeCategory>('misunderstood_concept');
  const [score, setScore] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [results, setResults] = useState<{ 
    id: string; 
    correct: boolean; 
    userAnswer: string;
    confidence: number;
    mistakeType?: MistakeCategory;
  }[]>([]);
  
  if (!activeQuiz) return null;

  const currentQuestion = activeQuiz.questions[currentIndex] as any;
  const isQuestionType = currentQuestion?.type || 'mcq';

  const handleSubmit = () => {
    const answerToEval = isQuestionType === 'fill_blanks' || isQuestionType === 'short_answer' || isQuestionType === 'numerical'
      ? textAnswer.trim()
      : selectedOption;

    if (!answerToEval) return;
    
    // Normalize comparison
    const cleanUser = answerToEval.toLowerCase().trim();
    const cleanCorrect = (currentQuestion.correctAnswer || '').toLowerCase().trim();
    const isCorrect = cleanUser === cleanCorrect || (isQuestionType === 'short_answer' && cleanCorrect.includes(cleanUser));
    
    setResults(prev => [...prev, { 
      id: currentQuestion.id, 
      correct: isCorrect,
      userAnswer: answerToEval,
      confidence
    }]);
    
    if (isCorrect) {
      setScore(s => s + 1);
      playSound('success');
      LearningLoopService.updateTopicMasteryOnSuccess(
        activeQuiz.subject || 'General',
        currentQuestion.topic || activeQuiz.title || 'General',
        confidence
      );
    } else {
      playSound('error');
      LearningLoopService.recordMistake({
        subject: activeQuiz.subject || 'General',
        chapter: currentQuestion.chapter || 'Core Chapter',
        topic: currentQuestion.topic || activeQuiz.title || 'General',
        concept: currentQuestion.concept || currentQuestion.question,
        question: currentQuestion.question,
        studentAnswer: answerToEval,
        correctAnswer: currentQuestion.correctAnswer,
        whyWrong: currentQuestion.explanation || 'Answer did not match the expected scientific model.',
        misconception: currentQuestion.whyIncorrect?.[answerToEval] || 'Misunderstood fundamental relationship.',
        mistakeType: selectedMistakeCategory,
        confidenceAtAttempt: confidence
      });
    }
    
    setIsSubmitted(true);
  };

  const handleNext = () => {
    if (currentIndex < activeQuiz.questions.length - 1) {
      setCurrentIndex(i => i + 1);
      setSelectedOption(null);
      setTextAnswer('');
      setIsSubmitted(false);
      setConfidence(75);
    } else {
      setIsFinished(true);
      
      // Calculate rewards
      const expEarned = score * 20 + activeQuiz.questions.length * 10;
      const goldEarned = score * 15;
      const statGain = Math.max(1, Math.floor(score / 2));
      
      awardQuizRewards(expEarned, goldEarned, statGain);
      
      // Generate revision missions with Proof of Learning
      const incorrectQuestions = activeQuiz.questions.filter((_, i) => !results[i]?.correct);
      if (incorrectQuestions.length > 0) {
        const errorMissions = incorrectQuestions.map((q: any) => ({
          title: `Revision: ${q.topic || activeQuiz.title}`,
          description: `Analyze incorrect attempt on question: "${q.question}". Review underlying principles.`,
          reward: 50,
          gold: 25,
          stat: (activeQuiz.subject === 'Physical Science' || activeQuiz.subject === 'Physics') ? 'intelligence' as const : 'focus' as const,
          category: 'academic' as const,
          priority: 'high' as const,
          type: 'Revision' as const,
          subject: activeQuiz.subject || 'General',
          time: 'Today',
          proofOfLearningRequired: true,
          conceptVerified: q.topic || 'Core Principle'
        }));
        addGeneratedMissions(errorMissions);
      }
    }
  };

  if (isFinished) {
    const accuracy = Math.round((score / activeQuiz.questions.length) * 100);
    const expEarned = score * 20 + activeQuiz.questions.length * 10;
    const goldEarned = score * 15;

    return (
      <div className="absolute inset-0 z-50 bg-[#07090E] text-[#D7E2EE] font-mono flex flex-col p-6 animate-in fade-in duration-300 overflow-y-auto">
        <div className="flex-1 flex flex-col items-center justify-center space-y-6 max-w-lg mx-auto w-full my-auto">
          <div className="w-20 h-20 rounded-sm bg-[#0B1018] border border-[rgba(0,217,255,0.4)] flex items-center justify-center shadow-[0_0_25px_rgba(0,217,255,0.15)] text-[#00D9FF]">
            <Trophy className="w-10 h-10" />
          </div>
          
          <div className="text-center space-y-1">
            <div className="flex items-center justify-center gap-1.5 mb-1">
              <span className="w-1.5 h-1.5 rounded-full bg-[#00D9FF] animate-pulse" />
              <span className="text-[10px] text-[#00D9FF] font-bold uppercase tracking-widest">RUN REPORT DEPLOYED</span>
            </div>
            <h1 className="text-xl md:text-2xl font-bold text-[#D7E2EE] tracking-wider uppercase">ASSESSMENT RUN COMPLETED</h1>
            <p className="text-[#8292A6] text-xs uppercase tracking-widest">{activeQuiz.title} // {activeQuiz.subject}</p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 w-full">
            <div className="bg-[#0B1018] rounded-sm p-3.5 text-center border border-[rgba(0,217,255,0.2)]">
              <p className="text-[9px] text-[#8292A6] font-bold uppercase tracking-widest mb-1">SCORE</p>
              <p className="text-xl font-bold text-[#D7E2EE]">{score} <span className="text-xs text-[#536174]">/ {activeQuiz.questions.length}</span></p>
            </div>
            <div className="bg-[#0B1018] rounded-sm p-3.5 text-center border border-[rgba(0,217,255,0.2)]">
              <p className="text-[9px] text-[#8292A6] font-bold uppercase tracking-widest mb-1">ACCURACY</p>
              <p className="text-xl font-bold text-[#00D9FF]">{accuracy}%</p>
            </div>
            <div className="bg-[#0B1018] rounded-sm p-3.5 text-center border border-[rgba(0,217,255,0.2)]">
              <p className="text-[9px] text-[#8292A6] font-bold uppercase tracking-widest mb-1">XP EARNED</p>
              <p className="text-xl font-bold text-emerald-400">+{expEarned}</p>
            </div>
            <div className="bg-[#0B1018] rounded-sm p-3.5 text-center border border-[rgba(0,217,255,0.2)]">
              <p className="text-[9px] text-[#8292A6] font-bold uppercase tracking-widest mb-1">CREDITS</p>
              <p className="text-xl font-bold text-amber-400">+{goldEarned}</p>
            </div>
          </div>

          {/* Mistake Loop Notice */}
          {activeQuiz.questions.length - score > 0 ? (
            <div className="w-full p-4 rounded-sm bg-[#0B1018] border border-amber-500/30 text-left space-y-2">
              <div className="flex items-center gap-2 text-amber-400 font-bold text-xs uppercase tracking-wider">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{activeQuiz.questions.length - score} Error(s) Logged to Mistake Book</span>
              </div>
              <p className="text-xs text-[#8292A6] leading-relaxed font-sans">
                These questions have been transferred to your adaptive spaced repetition queue. Targeted error-fixing missions have been generated with Proof-of-Learning verification.
              </p>
            </div>
          ) : (
            <div className="w-full p-4 rounded-sm bg-[#0B1018] border border-emerald-500/30 text-left space-y-1.5">
              <div className="flex items-center gap-2 text-emerald-400 font-bold text-xs uppercase tracking-wider">
                <Check className="w-4 h-4 shrink-0" />
                <span>100% OPERATIONAL MASTERY DEMONSTRATED</span>
              </div>
              <p className="text-xs text-[#8292A6] leading-relaxed font-sans">
                All assessed parameters reached Mastered tier. Intelligence telemetry and focus cores have been reinforced.
              </p>
            </div>
          )}
        </div>

        <button 
          onClick={endQuiz}
          className="w-full max-w-lg mx-auto py-3.5 rounded-sm bg-[#00D9FF] hover:bg-[#00B8D9] text-[#07090E] font-bold tracking-widest uppercase transition-colors shadow-[0_0_15px_rgba(0,217,255,0.3)] text-xs mt-4"
        >
          [ RETURN TO COMMAND CONSOLE ]
        </button>
      </div>
    );
  }

  return (
    <div className="absolute inset-0 z-50 bg-[#07090E] text-[#D7E2EE] font-mono flex flex-col animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-[rgba(0,217,255,0.18)] bg-[#0B1018] shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-sm bg-[#0E151E] border border-[rgba(0,217,255,0.3)] flex items-center justify-center text-[#00D9FF]">
            <Brain className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-xs sm:text-sm font-bold text-[#D7E2EE] tracking-wider uppercase leading-none">{activeQuiz.subject}</h2>
            <p className="text-[9px] text-[#00D9FF] font-bold tracking-widest uppercase mt-1">ACADEMIC RUN // ASSESSMENT</p>
          </div>
        </div>
        <button onClick={endQuiz} className="p-2 rounded-sm bg-[#0E151E] text-[#8292A6] hover:text-[#00D9FF] border border-[rgba(0,217,255,0.2)] transition-colors">
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-1 bg-[#0B1018] shrink-0">
        <div 
          className="h-full bg-[#00D9FF] shadow-[0_0_8px_rgba(0,217,255,0.6)] transition-all duration-300"
          style={{ width: `${((currentIndex) / activeQuiz.questions.length) * 100}%` }}
        />
      </div>

      <div className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8 flex flex-col max-w-3xl mx-auto w-full">
        <div className="mb-6">
          <div className="flex flex-wrap items-center justify-between mb-3 gap-2">
            <span className="text-[10px] font-bold tracking-widest uppercase text-[#00D9FF]">
              [ QUESTION {currentIndex + 1} OF {activeQuiz.questions.length} ]
            </span>
            {currentQuestion.topic && (
              <span className="text-[10px] px-2.5 py-0.5 rounded-xs bg-[#0E151E] border border-[rgba(0,217,255,0.2)] text-[#8292A6]">
                {currentQuestion.topic}
              </span>
            )}
          </div>
          <h3 className="text-base sm:text-lg text-[#D7E2EE] font-bold leading-relaxed tracking-wide">{currentQuestion.question}</h3>
        </div>

        {/* Confidence Selector before answering */}
        {!isSubmitted && (
          <div className="mb-5 p-3 rounded-sm bg-[#0B1018] border border-[rgba(0,217,255,0.18)] flex flex-wrap items-center justify-between gap-3 text-xs">
            <span className="text-[#8292A6] font-bold uppercase tracking-wider flex items-center gap-2 text-[10px]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#00D9FF]" />
              <span>Target Confidence Level:</span>
            </span>
            <div className="flex items-center gap-1.5">
              {([25, 50, 75, 100] as ConfidenceLevel[]).map(lvl => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setConfidence(lvl)}
                  className={`px-2.5 py-1 rounded-xs text-[10px] font-bold uppercase transition-all ${
                    confidence === lvl
                      ? 'bg-[#0E151E] border border-[#00D9FF] text-[#00D9FF] shadow-[0_0_8px_rgba(0,217,255,0.2)]'
                      : 'bg-[#07090E] text-[#8292A6] border border-[rgba(0,217,255,0.12)] hover:border-[rgba(0,217,255,0.3)]'
                  }`}
                >
                  {lvl}%
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Options / Input Form */}
        <div className="space-y-3 flex-1">
          {currentQuestion.options && currentQuestion.options.length > 0 ? (
            currentQuestion.options.map((option: string, idx: number) => {
              const isSelected = selectedOption === option;
              const isCorrect = option === currentQuestion.correctAnswer;
              
              let btnClass = "w-full p-4 rounded-sm border text-left transition-all flex items-center gap-3.5 ";
              
              if (!isSubmitted) {
                btnClass += isSelected 
                  ? "bg-[#0E151E] border-[#00D9FF] text-[#00D9FF] shadow-[0_0_12px_rgba(0,217,255,0.15)]" 
                  : "bg-[#0B1018] border-[rgba(0,217,255,0.15)] text-[#D7E2EE] hover:border-[rgba(0,217,255,0.4)]";
              } else {
                if (isCorrect) {
                  btnClass += "bg-emerald-950/40 border-emerald-500 text-emerald-300";
                } else if (isSelected && !isCorrect) {
                  btnClass += "bg-rose-950/40 border-rose-500 text-rose-300";
                } else {
                  btnClass += "bg-[#0B1018] border-[rgba(0,217,255,0.1)] text-[#536174] opacity-50";
                }
              }

              const letter = String.fromCharCode(65 + idx);

              return (
                <button
                  key={idx}
                  onClick={() => !isSubmitted && setSelectedOption(option)}
                  disabled={isSubmitted}
                  className={btnClass}
                >
                  <div className={`w-8 h-8 shrink-0 rounded-xs flex items-center justify-center text-xs font-bold border ${
                    !isSubmitted && isSelected ? 'bg-[#00D9FF] text-[#07090E] border-[#00D9FF]' : 
                    isSubmitted && isCorrect ? 'bg-emerald-500 text-black border-emerald-500' :
                    isSubmitted && isSelected && !isCorrect ? 'bg-rose-500 text-white border-rose-500' :
                    'bg-[#07090E] text-[#8292A6] border-[rgba(0,217,255,0.2)]'
                  }`}>
                    {letter}
                  </div>
                  <span className="flex-1 font-mono text-xs sm:text-sm">{option}</span>
                  {isSubmitted && isCorrect && <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0" />}
                  {isSubmitted && isSelected && !isCorrect && <XCircle className="w-5 h-5 text-rose-400 shrink-0" />}
                </button>
              );
            })
          ) : (
            <div className="space-y-2">
              <label className="text-xs text-[#8292A6] block font-bold uppercase tracking-wider">Type numerical or conceptual value:</label>
              <input
                type="text"
                disabled={isSubmitted}
                value={textAnswer}
                onChange={e => setTextAnswer(e.target.value)}
                placeholder="Enter exact formula, value, or term..."
                className="w-full p-3 rounded-sm bg-[#0B1018] border border-[rgba(0,217,255,0.25)] text-[#D7E2EE] focus:outline-none focus:border-[#00D9FF] text-xs font-mono"
              />
            </div>
          )}
        </div>

        {/* Detailed Explanation & Error Classification if Submitted */}
        {isSubmitted && (
          <div className="mt-6 p-4 sm:p-5 rounded-sm bg-[#0B1018] border border-[rgba(0,217,255,0.2)] space-y-4">
            <div className="flex items-center justify-between border-b border-[rgba(0,217,255,0.15)] pb-3">
              <p className={`text-xs font-bold tracking-widest uppercase flex items-center gap-2 ${
                (selectedOption || textAnswer).toLowerCase().trim() === (currentQuestion.correctAnswer || '').toLowerCase().trim()
                  ? 'text-emerald-400'
                  : 'text-rose-400'
              }`}>
                {(selectedOption || textAnswer).toLowerCase().trim() === (currentQuestion.correctAnswer || '').toLowerCase().trim()
                  ? <><CheckCircle className="w-4 h-4" /> ASSESSMENT VALIDATED</>
                  : <><XCircle className="w-4 h-4" /> DISCREPANCY DETECTED</>}
              </p>
              <span className="text-[10px] font-bold text-[#8292A6] bg-[#07090E] px-2 py-0.5 rounded-xs border border-[rgba(0,217,255,0.15)]">CONFIDENCE: {confidence}%</span>
            </div>

            <div className="p-3 rounded-sm bg-[#07090E] border border-[rgba(0,217,255,0.12)] text-xs text-[#D7E2EE] leading-relaxed">
              <span className="font-bold text-[#00D9FF] block mb-1.5 tracking-wider text-[10px] uppercase">Scientific Evaluation:</span>
              <p className="font-mono text-xs text-[#8292A6]">{currentQuestion.explanation}</p>
            </div>

            {/* Error Classification Selector for Mistakes */}
            {(selectedOption || textAnswer).toLowerCase().trim() !== (currentQuestion.correctAnswer || '').toLowerCase().trim() && (
              <div className="p-3.5 rounded-sm bg-[#07090E] border border-amber-500/30 text-xs space-y-3">
                <span className="font-bold text-amber-400 flex items-center gap-1.5 uppercase tracking-wide text-[10px]">
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>CLASSIFY DISCREPANCY REASON:</span>
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {[
                    { id: 'misunderstood_concept', label: 'Concept Gap' },
                    { id: 'careless_mistake', label: 'Careless Error' },
                    { id: 'calculation_error', label: 'Calculation' },
                    { id: 'knowledge_gap', label: 'Didn\'t Study' },
                    { id: 'terminology_problem', label: 'Keyword/Term' },
                    { id: 'guessed_answer', label: 'Blind Guess' }
                  ].map(cat => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setSelectedMistakeCategory(cat.id as MistakeCategory)}
                      className={`p-2 rounded-xs text-left transition-all border text-[10px] font-bold uppercase ${
                        selectedMistakeCategory === cat.id
                          ? 'bg-[#0E151E] text-amber-300 border-amber-400'
                          : 'bg-[#0B1018] text-[#8292A6] border-[rgba(0,217,255,0.12)] hover:text-[#D7E2EE]'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-[rgba(0,217,255,0.18)] bg-[#0B1018] shrink-0">
        <div className="max-w-3xl mx-auto w-full">
          {!isSubmitted ? (
            <button
              onClick={handleSubmit}
              disabled={!selectedOption && !textAnswer.trim()}
              className={`w-full py-3.5 rounded-sm font-bold tracking-widest uppercase transition-all text-xs ${
                selectedOption || textAnswer.trim()
                  ? 'bg-[#00D9FF] hover:bg-[#00B8D9] text-[#07090E] shadow-[0_0_15px_rgba(0,217,255,0.3)]' 
                  : 'bg-[#0E151E] text-[#536174] border border-[rgba(0,217,255,0.1)] cursor-not-allowed'
              }`}
            >
              [ SUBMIT ANSWER ]
            </button>
          ) : (
            <button
              onClick={handleNext}
              className="w-full py-3.5 rounded-sm bg-[#00D9FF] text-[#07090E] font-bold tracking-widest uppercase hover:bg-[#00B8D9] transition-all flex items-center justify-center gap-2 shadow-[0_0_15px_rgba(0,217,255,0.3)] text-xs"
            >
              <span>{currentIndex < activeQuiz.questions.length - 1 ? '[ PROCEED TO NEXT ITEM ]' : '[ COMPILE MISSION RESULTS ]'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
