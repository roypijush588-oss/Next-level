import { useState, useEffect } from 'react';
import { 
  Radar, CheckCircle, Target
} from 'lucide-react';
import { LearningLoopService } from '../services/learningLoopService';
import { TopicMastery } from '../types';
import { useGame } from '../context/GameContext';
import { motion, AnimatePresence } from 'motion/react';

export function MasteryDashboard({ onNavigateToQuiz, onBack }: { 
  onNavigateToQuiz?: (topic: string, subject: string) => void;
  onBack?: () => void;
}) {
  const { submitQuizConfig } = useGame();
  const [masteryList, setMasteryList] = useState<TopicMastery[]>([]);
  const [selectedSubject, setSelectedSubject] = useState<string>('All');
  const [activeTab, setActiveTab] = useState<'radar' | 'due' | 'all'>('radar');

  useEffect(() => {
    setMasteryList(LearningLoopService.getMasteryList());
  }, []);

  const subjects = ['All', 'Physics', 'Chemistry', 'Biology', 'Mathematics'];

  const filteredTopics = masteryList.filter(t => 
    selectedSubject === 'All' || t.subject.toLowerCase() === selectedSubject.toLowerCase()
  );

  const weakTopics = filteredTopics.filter(t => t.level === 'Weak');
  const masteredTopics = filteredTopics.filter(t => t.level === 'Mastered' || t.level === 'Strong');

  const nowISO = new Date().toISOString();
  const dueTopics = filteredTopics.filter(t => !t.nextReviewDate || t.nextReviewDate <= nowISO);

  const averageScore = filteredTopics.length > 0 
    ? Math.round(filteredTopics.reduce((acc, t) => acc + t.score, 0) / filteredTopics.length)
    : 0;

  const handleStartRevision = (topic: TopicMastery) => {
    if (onNavigateToQuiz) {
      onNavigateToQuiz(topic.topic, topic.subject);
    } else {
      submitQuizConfig({
        topic: topic.topic,
        subject: topic.subject,
        difficulty: topic.level === 'Weak' ? 'Easy' : 'Medium',
        numQuestions: 5
      });
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#07090E] text-[#D7E2EE] font-mono p-4 sm:p-6 md:p-8 overflow-y-auto space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[rgba(0,217,255,0.18)] pb-4">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-sm bg-[#0E151E] border border-[rgba(0,217,255,0.3)] flex items-center justify-center text-[#00D9FF]">
              <Radar className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#00D9FF] animate-pulse" />
                <span className="text-[10px] text-[#00D9FF] font-bold tracking-widest uppercase">DIAGNOSTIC TELEMETRY</span>
              </div>
              <h1 className="text-sm sm:text-base font-bold text-[#D7E2EE] tracking-wider uppercase">
                WEAKNESS RADAR & MASTERY DASHBOARD
              </h1>
            </div>
          </div>
          <p className="text-[11px] text-[#8292A6] mt-1 font-sans">
            Real-time assessment evidence, error rates, and adaptive spaced repetition schedules.
          </p>
        </div>

        {onBack && (
          <button
            onClick={onBack}
            className="px-3.5 py-1.5 rounded-sm border border-[rgba(0,217,255,0.2)] bg-[#0E151E] text-xs font-bold text-[#8292A6] hover:text-[#00D9FF] hover:border-[rgba(0,217,255,0.4)] transition-all"
          >
            [ RETURN ]
          </button>
        )}
      </div>

      {/* Global Mastery Stats Overview */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-sm bg-[#0B1018] border border-[rgba(0,217,255,0.18)] text-center">
          <span className="text-[9px] font-bold text-[#8292A6] uppercase tracking-wider block mb-1">OVERALL MASTERY</span>
          <span className="text-2xl font-bold text-[#00D9FF]">
            {averageScore}%
          </span>
          <span className="text-[10px] text-[#536174] block mt-1">{masteredTopics.length} of {filteredTopics.length} Mastered</span>
        </div>

        <div className="p-3.5 rounded-sm bg-[#0B1018] border border-rose-500/30 text-center">
          <span className="text-[9px] font-bold text-rose-400 uppercase tracking-wider block mb-1">CRITICAL GAPS</span>
          <span className="text-2xl font-bold text-rose-400">{weakTopics.length}</span>
          <span className="text-[10px] text-rose-400/70 block mt-1">High exam priority</span>
        </div>

        <div className="p-3.5 rounded-sm bg-[#0B1018] border border-amber-500/30 text-center">
          <span className="text-[9px] font-bold text-amber-400 uppercase tracking-wider block mb-1">SPACED RECALL DUE</span>
          <span className="text-2xl font-bold text-amber-400">{dueTopics.length}</span>
          <span className="text-[10px] text-amber-400/70 block mt-1">Retention check</span>
        </div>

        <div className="p-3.5 rounded-sm bg-[#0B1018] border border-emerald-500/30 text-center">
          <span className="text-[9px] font-bold text-emerald-400 uppercase tracking-wider block mb-1">MASTERED NODES</span>
          <span className="text-2xl font-bold text-emerald-400">{masteredTopics.length}</span>
          <span className="text-[10px] text-emerald-400/70 block mt-1">&gt;85% retention</span>
        </div>
      </div>

      {/* Subject Filter Bar */}
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-xs text-[#8292A6] uppercase font-bold mr-1">SUBJECT:</span>
        {subjects.map(s => (
          <button
            key={s}
            onClick={() => setSelectedSubject(s)}
            className={`px-3 py-1.5 rounded-sm text-xs font-bold uppercase tracking-wider transition-all ${
              selectedSubject === s
                ? 'bg-[#0E151E] text-[#00D9FF] border border-[#00D9FF] shadow-[0_0_10px_rgba(0,217,255,0.15)]'
                : 'bg-[#0B1018] text-[#8292A6] border border-[rgba(0,217,255,0.12)] hover:border-[rgba(0,217,255,0.3)] hover:text-[#D7E2EE]'
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[rgba(0,217,255,0.18)] pb-3 text-xs">
        <button
          onClick={() => setActiveTab('radar')}
          className={`px-3 py-1.5 rounded-sm font-bold uppercase transition-all ${
            activeTab === 'radar' 
              ? 'bg-[#0E151E] text-[#00D9FF] border border-[#00D9FF]' 
              : 'bg-[#0B1018] text-[#8292A6] border border-[rgba(0,217,255,0.12)] hover:text-[#D7E2EE]'
          }`}
        >
          Weakness Radar ({weakTopics.length})
        </button>
        <button
          onClick={() => setActiveTab('due')}
          className={`px-3 py-1.5 rounded-sm font-bold uppercase transition-all ${
            activeTab === 'due' 
              ? 'bg-[#0E151E] text-[#00D9FF] border border-[#00D9FF]' 
              : 'bg-[#0B1018] text-[#8292A6] border border-[rgba(0,217,255,0.12)] hover:text-[#D7E2EE]'
          }`}
        >
          Spaced Due ({dueTopics.length})
        </button>
        <button
          onClick={() => setActiveTab('all')}
          className={`px-3 py-1.5 rounded-sm font-bold uppercase transition-all ${
            activeTab === 'all' 
              ? 'bg-[#0E151E] text-[#00D9FF] border border-[#00D9FF]' 
              : 'bg-[#0B1018] text-[#8292A6] border border-[rgba(0,217,255,0.12)] hover:text-[#D7E2EE]'
          }`}
        >
          All Topics ({filteredTopics.length})
        </button>
      </div>

      {/* Topics List Rendering */}
      <motion.div 
        initial="hidden"
        animate="show"
        variants={{
          hidden: { opacity: 0 },
          show: { opacity: 1, transition: { staggerChildren: 0.06 } }
        }}
        className="space-y-3"
      >
        <AnimatePresence mode="popLayout">
        {(activeTab === 'radar' ? weakTopics : activeTab === 'due' ? dueTopics : filteredTopics).map(topic => {
          const badgeBg = 
            topic.level === 'Weak' ? 'bg-rose-950/40 text-rose-300 border-rose-500/40' :
            topic.level === 'Learning' ? 'bg-amber-950/40 text-amber-300 border-amber-500/40' :
            'bg-emerald-950/40 text-emerald-300 border-emerald-500/40';

          return (
            <motion.div 
              layout
              variants={{
                hidden: { opacity: 0, y: 15, scale: 0.98 },
                show: { opacity: 1, y: 0, scale: 1, transition: { type: "spring", stiffness: 350, damping: 25 } }
              }}
              exit={{ opacity: 0, scale: 0.98 }}
              key={topic.id}
              className="p-4 rounded-sm bg-[#0B1018] border border-[rgba(0,217,255,0.18)] hover:border-[rgba(0,217,255,0.4)] transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-2 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[10px] px-2 py-0.5 rounded-xs bg-[#07090E] text-[#8292A6] border border-[rgba(0,217,255,0.12)] font-mono">
                    {topic.subject} // {topic.chapter}
                  </span>
                  <span className={`text-[9px] px-2 py-0.5 rounded-xs border font-bold uppercase tracking-wider ${badgeBg}`}>
                    {topic.level} [{topic.score}%]
                  </span>
                  {topic.mistakeCount > 0 && (
                    <span className="text-[9px] text-rose-400 bg-rose-950/30 px-2 py-0.5 rounded-xs border border-rose-500/30">
                      {topic.mistakeCount} error(s)
                    </span>
                  )}
                </div>

                <h3 className="text-sm font-bold text-[#D7E2EE] uppercase">{topic.topic}</h3>

                {topic.whyWeak && (
                  <p className="text-xs text-rose-300 flex items-start gap-2 bg-[#07090E] p-2.5 rounded-xs border border-rose-500/20">
                    <span className="font-bold text-rose-400 uppercase text-[9px] shrink-0 mt-0.5">DIAGNOSIS:</span>
                    <span className="leading-relaxed font-sans">{topic.whyWeak}</span>
                  </p>
                )}

                {topic.recommendedAction && (
                  <p className="text-xs text-[#00D9FF] flex items-start gap-2 bg-[#07090E] p-2.5 rounded-xs border border-[rgba(0,217,255,0.2)]">
                    <span className="font-bold uppercase text-[9px] shrink-0 mt-0.5">ACTION:</span>
                    <span className="leading-relaxed font-sans text-[#D7E2EE]">{topic.recommendedAction}</span>
                  </p>
                )}

                {topic.relatedFormulas && topic.relatedFormulas.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    <span className="text-[9px] text-[#536174] font-bold uppercase">Formulas:</span>
                    {topic.relatedFormulas.map((f, i) => (
                      <span key={i} className="text-[10px] px-2 py-0.5 rounded-xs bg-[#07090E] text-[#00D9FF] border border-[rgba(0,217,255,0.2)] font-mono">
                        {f}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Progress Bar & Action */}
              <div className="flex flex-col sm:flex-row md:flex-col items-start sm:items-center md:items-end gap-3 shrink-0">
                <div className="w-full sm:w-36 text-right">
                  <div className="flex justify-between text-[10px] text-[#8292A6] font-bold uppercase mb-1">
                    <span>Mastery</span>
                    <span className="text-[#00D9FF]">{topic.score}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-[#07090E] rounded-full overflow-hidden border border-[rgba(0,217,255,0.15)]">
                    <div 
                      className="h-full bg-[#00D9FF] shadow-[0_0_8px_rgba(0,217,255,0.5)] transition-all duration-300"
                      style={{ width: `${topic.score}%` }}
                    />
                  </div>
                </div>

                <button
                  onClick={() => handleStartRevision(topic)}
                  className="w-full sm:w-auto px-4 py-2 rounded-sm bg-[#0E151E] hover:bg-[#00D9FF] text-[#00D9FF] hover:text-[#07090E] border border-[rgba(0,217,255,0.3)] text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all"
                >
                  <Target className="w-3.5 h-3.5" />
                  <span>START REVISION</span>
                </button>
              </div>
            </motion.div>
          );
        })}
        </AnimatePresence>

        {(activeTab === 'radar' ? weakTopics : activeTab === 'due' ? dueTopics : filteredTopics).length === 0 && (
          <div className="p-8 text-center rounded-sm bg-[#0B1018] border border-[rgba(0,217,255,0.18)] text-[#8292A6]">
            <div className="w-12 h-12 bg-[#0E151E] rounded-sm flex justify-center items-center mx-auto mb-3 border border-emerald-500/40 text-emerald-400">
              <CheckCircle className="w-6 h-6" />
            </div>
            <p className="text-sm font-bold text-[#D7E2EE] uppercase mb-1">NO DEFICITS DETECTED IN THIS CATEGORY</p>
            <p className="text-xs text-[#8292A6] font-sans">Execute assessments to populate real-time mastery telemetry metrics.</p>
          </div>
        )}
      </motion.div>
    </div>
  );
}
