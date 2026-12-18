import { useState, useRef } from 'react';
import { 
  Brain, Play, BookOpen, Compass, Target, 
  ArrowRight, Mic, Globe, Image as ImageIcon, Loader2
} from 'lucide-react';
import { useGame, QuizConfig } from '../context/GameContext';
import { LearningLoopService } from '../services/learningLoopService';
import { playSound } from '../utils/audio';
import { motion } from 'motion/react';

export function QuizHub({ onBack, onNavigate }: { 
  onBack?: () => void; 
  onNavigate?: (screen: string) => void;
}) {
  const { setQuizConfig, startQuiz } = useGame();

  const [selectedSubject, setSelectedSubject] = useState('Physics');
  const [topicInput, setTopicInput] = useState('');
  const [questionCount, setQuestionCount] = useState(5);
  const [difficulty, setDifficulty] = useState('Medium');
  const [questionType] = useState('Multiple Choice');
  const [language, setLanguage] = useState('English');
  const [useSearchGrounding, setUseSearchGrounding] = useState(false);
  const [includeDiagrams, setIncludeDiagrams] = useState(true);
  const [activeTab, setActiveTab] = useState<'quick' | 'preset' | 'practice'>('quick');
  const [hubNotice, setHubNotice] = useState<{ text: string, type: 'info' | 'error' | 'success' } | null>(null);

  // Voice dictation state
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const speechRecognitionRef = useRef<any>(null);

  const startVoiceInput = async () => {
    setIsRecording(true);
    playSound('click');

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      try {
        const rec = new SpeechRecognition();
        rec.continuous = true;
        rec.interimResults = true;
        rec.lang = 'en-US';
        rec.onresult = (ev: any) => {
          let text = '';
          for (let i = ev.resultIndex; i < ev.results.length; i++) {
            if (ev.results[i].isFinal) {
              text += ev.results[i][0].transcript + ' ';
            }
          }
          if (text.trim()) {
            setTopicInput(prev => prev ? `${prev} ${text.trim()}` : text.trim());
          }
        };
        rec.onerror = (err: any) => {
          console.warn("SpeechRecognition error:", err);
          if (err.error === 'not-allowed' || err.error === 'service-not-allowed') {
            setIsRecording(false);
            setHubNotice({ text: "Microphone blocked. Please grant microphone permission in browser settings.", type: 'error' });
            setTimeout(() => setHubNotice(null), 5000);
          }
        };
        speechRecognitionRef.current = rec;
        rec.start();
      } catch (e) {
        console.warn("SpeechRecognition setup failed:", e);
      }
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioChunksRef.current = [];
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        setIsTranscribing(true);
        try {
          const reader = new FileReader();
          const base64Promise = new Promise<string>((resolve, reject) => {
            reader.onloadend = () => resolve(reader.result as string);
            reader.onerror = reject;
          });
          reader.readAsDataURL(audioBlob);
          const base64Data = await base64Promise;

          const res = await fetch('/api/transcribe-audio', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ audio: base64Data, mimeType: audioBlob.type })
          });
          const data = await res.json();
          if (data.text) {
            setTopicInput(prev => prev ? `${prev} ${data.text.trim()}` : data.text.trim());
            playSound('complete');
          }
        } catch (e) {
          console.error("Transcription error:", e);
        } finally {
          setIsTranscribing(false);
        }
      };

      mediaRecorder.start();
    } catch (e) {
      console.warn("MediaRecorder mic access error:", e);
    }
  };

  const stopVoiceInput = () => {
    setIsRecording(false);
    playSound('click');
    if (speechRecognitionRef.current) {
      try { speechRecognitionRef.current.stop(); } catch (e) {}
      speechRecognitionRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
  };

  const subjects = [
    { name: 'Physics', icon: '⚛️', color: 'from-blue-600 to-indigo-600', badge: 'Mechanics & Optics' },
    { name: 'Chemistry', icon: '🧪', color: 'from-emerald-600 to-teal-600', badge: 'Reactions & Bonding' },
    { name: 'Biology', icon: '🧬', color: 'from-amber-600 to-orange-600', badge: 'Cells & Genetics' },
    { name: 'Mathematics', icon: '📐', color: 'from-purple-600 to-pink-600', badge: 'Calculus & Algebra' },
  ];

  const quickPresets = [
    {
      subject: 'Physics',
      topic: 'Sound Wave Properties & Speed of Sound in Air',
      type: 'Multiple Choice',
      difficulty: 'Medium',
      count: 5,
      badge: 'High-Yield Chapter',
      desc: 'Wavelength, frequency, echo calculation, ultrasound reflection.'
    },
    {
      subject: 'Physics',
      topic: 'Refraction of Light & Convex Lens Ray Diagrams',
      type: 'Multiple Choice',
      difficulty: 'Medium',
      count: 5,
      badge: 'Exam Schematic',
      desc: "Snell's Law, real vs virtual inverted images, focal distance."
    },
    {
      subject: 'Biology',
      topic: 'Cell Division: Mitosis Stages & Chromosome Behavior',
      type: 'Multiple Choice',
      difficulty: 'Hard',
      count: 5,
      badge: 'Board Favorite',
      desc: 'Prophase, Metaphase, Anaphase, Telophase, spindle fiber attachment.'
    },
    {
      subject: 'Chemistry',
      topic: 'Periodic Table Trends & Chemical Bonding',
      type: 'Multiple Choice',
      difficulty: 'Medium',
      count: 5,
      badge: 'Core Foundation',
      desc: 'Electronegativity, ionization energy, ionic vs covalent lattices.'
    }
  ];

  const unmasteredMistakes = LearningLoopService.getMistakes().filter(m => !m.mastered);
  const weakTopics = LearningLoopService.getMasteryList().filter(t => t.level === 'Weak');

  const handleLaunchConfig = (customSub?: string, customTopic?: string, customDiff?: string, countOverride?: number) => {
    playSound('click');
    let finalTopic = customTopic || topicInput.trim() || `${selectedSubject} Fundamentals`;
    if (useSearchGrounding) {
      finalTopic += ' [Ground with Verified Live Web Facts]';
    }
    if (includeDiagrams) {
      finalTopic += ' [Include Diagram Visuals]';
    }

    const configToSet: QuizConfig = {
      source: 'Chapter / Topic',
      subject: customSub || selectedSubject,
      topic: finalTopic,
      type: questionType,
      difficulty: customDiff || difficulty,
      count: countOverride || questionCount,
      purpose: 'Practice',
      language: language
    };
    setQuizConfig(configToSet);
  };

  const handlePracticeMistakes = () => {
    if (unmasteredMistakes.length === 0) {
      setHubNotice({ text: 'All mistakes have been mastered in your Mistake Book! Outstanding work.', type: 'success' });
      setTimeout(() => setHubNotice(null), 4000);
      return;
    }

    const questions = unmasteredMistakes.slice(0, 10).map((m, idx) => ({
      id: `mistake-${idx}`,
      question: m.question,
      options: [
        m.correctAnswer,
        m.studentAnswer,
        'None of the above',
        'Cannot be determined from given conditions'
      ].sort(() => Math.random() - 0.5),
      correctAnswer: m.correctAnswer,
      explanation: m.whyWrong,
      topic: m.topic,
      subject: m.subject
    }));

    startQuiz({
      title: 'Mistake Book Adaptive Review',
      subject: 'Error Correction',
      questions
    });
  };

  return (
    <motion.div 
      initial="hidden"
      animate="show"
      variants={{
        hidden: { opacity: 0 },
        show: { opacity: 1, transition: { staggerChildren: 0.08 } }
      }}
      className="h-full flex flex-col p-4 sm:p-6 space-y-5 overflow-y-auto max-w-4xl mx-auto bg-[#07090E] text-[#D7E2EE] font-mono"
    >
      {/* Top Header */}
      <motion.div 
        variants={{
          hidden: { opacity: 0, y: 15 },
          show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 350, damping: 25 } }
        }}
        className="flex justify-between items-center bg-[#0B1018] p-4 rounded-sm border border-[rgba(0,217,255,0.25)] shadow-[0_0_25px_rgba(0,217,255,0.05)]"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-sm bg-[#0E151E] border border-[rgba(0,217,255,0.3)] flex items-center justify-center text-[#00D9FF]">
            <Brain className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#00D9FF] animate-pulse" />
              <span className="text-[10px] text-[#00D9FF] font-bold tracking-widest uppercase">TACTICAL ASSESSMENT</span>
            </div>
            <h1 className="text-sm sm:text-base font-bold tracking-wider text-[#D7E2EE] uppercase">
              INTERACTIVE QUIZ & PRACTICE HUB
            </h1>
          </div>
        </div>
        {onBack && (
          <button 
            onClick={onBack}
            className="px-3 py-1.5 rounded-sm bg-[#0E151E] border border-[rgba(0,217,255,0.2)] text-xs font-bold text-[#8292A6] hover:text-[#00D9FF] hover:border-[rgba(0,217,255,0.4)] transition-all"
          >
            [ BACK ]
          </button>
        )}
      </motion.div>

      {hubNotice && (
        <div className={`p-3 rounded-sm border text-xs font-mono flex items-center justify-between ${
          hubNotice.type === 'error' 
            ? 'bg-rose-950/40 border-rose-500/40 text-rose-300' 
            : hubNotice.type === 'success'
            ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300'
            : 'bg-[#0B1018] border-[rgba(0,217,255,0.3)] text-[#00D9FF]'
        }`}>
          <span>{hubNotice.text}</span>
          <button onClick={() => setHubNotice(null)} className="font-bold ml-2 hover:opacity-75">✕</button>
        </div>
      )}

      {/* Quick Action Banners */}
      <motion.div 
        variants={{
          hidden: { opacity: 0, y: 15 },
          show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 350, damping: 25 } }
        }}
        className="grid grid-cols-1 sm:grid-cols-2 gap-3"
      >
        <button
          onClick={handlePracticeMistakes}
          className="p-3.5 rounded-sm bg-[#0B1018] border border-[rgba(0,217,255,0.18)] hover:border-[rgba(0,217,255,0.45)] transition-all flex items-center justify-between text-left group"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-sm bg-[#0E151E] border border-rose-500/30 flex items-center justify-center text-rose-400 shrink-0">
              <BookOpen className="w-4 h-4" />
            </div>
            <div>
              <span className="text-xs font-bold text-[#D7E2EE] uppercase block">Mistake Book Re-test</span>
              <span className="text-[10px] text-[#8292A6]">{unmasteredMistakes.length} error(s) in review queue</span>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-[#536174] group-hover:text-[#00D9FF] group-hover:translate-x-0.5 transition-all" />
        </button>

        <button
          onClick={() => onNavigate ? onNavigate('mastery') : null}
          className="p-3.5 rounded-sm bg-[#0B1018] border border-[rgba(0,217,255,0.18)] hover:border-[rgba(0,217,255,0.45)] transition-all flex items-center justify-between text-left group"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-sm bg-[#0E151E] border border-[rgba(0,217,255,0.3)] flex items-center justify-center text-[#00D9FF] shrink-0">
              <Compass className="w-4 h-4" />
            </div>
            <div>
              <span className="text-xs font-bold text-[#D7E2EE] uppercase block">Weakness Radar</span>
              <span className="text-[10px] text-[#8292A6]">{weakTopics.length} weak topic(s) diagnosed</span>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-[#536174] group-hover:text-[#00D9FF] group-hover:translate-x-0.5 transition-all" />
        </button>
      </motion.div>

      {/* Tabs */}
      <motion.div 
        variants={{
          hidden: { opacity: 0, y: 15 },
          show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 350, damping: 25 } }
        }}
        className="flex gap-2 p-1 rounded-sm bg-[#0B1018] border border-[rgba(0,217,255,0.18)] text-xs font-bold uppercase tracking-wider"
      >
        <button
          onClick={() => setActiveTab('quick')}
          className={`flex-1 py-2 rounded-xs transition-all ${
            activeTab === 'quick' 
              ? 'bg-[#0E151E] text-[#00D9FF] border border-[rgba(0,217,255,0.4)] shadow-[0_0_10px_rgba(0,217,255,0.1)]' 
              : 'text-[#8292A6] hover:text-[#D7E2EE]'
          }`}
        >
          [ CUSTOM GENERATOR ]
        </button>
        <button
          onClick={() => setActiveTab('preset')}
          className={`flex-1 py-2 rounded-xs transition-all ${
            activeTab === 'preset' 
              ? 'bg-[#0E151E] text-[#00D9FF] border border-[rgba(0,217,255,0.4)] shadow-[0_0_10px_rgba(0,217,255,0.1)]' 
              : 'text-[#8292A6] hover:text-[#D7E2EE]'
          }`}
        >
          [ HIGH-YIELD TOPICS ]
        </button>
      </motion.div>

      {activeTab === 'quick' && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-[#0B1018] rounded-sm p-4 sm:p-5 border border-[rgba(0,217,255,0.18)] space-y-5"
        >
          {/* Subject Selector */}
          <div>
            <label className="text-[10px] font-bold text-[#00D9FF] uppercase tracking-widest block mb-2">
              01 // SELECT SUBJECT MODULE
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {subjects.map(s => (
                <button
                  key={s.name}
                  type="button"
                  onClick={() => setSelectedSubject(s.name)}
                  className={`p-2.5 rounded-sm border text-xs font-bold transition-all text-center ${
                    selectedSubject === s.name
                      ? 'bg-[#0E151E] text-[#00D9FF] border-[rgba(0,217,255,0.45)] shadow-[0_0_12px_rgba(0,217,255,0.15)]'
                      : 'bg-[#07090E] text-[#8292A6] border-[rgba(0,217,255,0.12)] hover:border-[rgba(0,217,255,0.3)] hover:text-[#D7E2EE]'
                  }`}
                >
                  <span className="mr-1">{s.icon}</span> {s.name}
                </button>
              ))}
            </div>
          </div>

          {/* Topic Input with Voice Dictation */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="text-[10px] font-bold text-[#00D9FF] uppercase tracking-widest block">
                02 // CHAPTER OR CONCEPT DIRECTIVE
              </label>
              <button
                type="button"
                onClick={isRecording ? stopVoiceInput : startVoiceInput}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-sm text-[10px] font-bold uppercase transition-all ${
                  isRecording 
                    ? 'bg-rose-950 text-rose-300 border border-rose-500 animate-pulse' 
                    : isTranscribing 
                    ? 'bg-[#0E151E] text-[#00D9FF] border border-[rgba(0,217,255,0.4)]' 
                    : 'bg-[#0E151E] text-[#8292A6] hover:text-[#00D9FF] border border-[rgba(0,217,255,0.2)]'
                }`}
                title="Speak your topic by voice"
              >
                {isTranscribing ? (
                  <>
                    <Loader2 className="w-3 h-3 animate-spin" />
                    <span>TRANSCRIBING...</span>
                  </>
                ) : (
                  <>
                    <Mic className="w-3 h-3 text-[#00D9FF]" />
                    <span>{isRecording ? 'HALT RECORDING' : 'VOICE TRANSMIT'}</span>
                  </>
                )}
              </button>
            </div>
            <div className="relative">
              <input
                type="text"
                value={topicInput}
                onChange={(e) => setTopicInput(e.target.value)}
                placeholder={`E.g. ${selectedSubject === 'Physics' ? 'Sound Waves & Frequency' : selectedSubject === 'Biology' ? 'Cell Division (Mitosis)' : 'Core Topics & Principles'}`}
                className="w-full p-3 rounded-sm border border-[rgba(0,217,255,0.2)] bg-[#07090E] text-[#D7E2EE] focus:outline-none focus:border-[#00D9FF] text-xs font-mono transition-all placeholder-[#536174]"
              />
            </div>
          </div>

          {/* AI Grounding & Features */}
          <div className="p-3.5 rounded-sm bg-[#07090E] border border-[rgba(0,217,255,0.18)] space-y-2.5">
            <span className="text-[10px] font-bold text-[#00D9FF] uppercase tracking-widest block">
              AI ENHANCEMENT PROTOCOLS
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setUseSearchGrounding(prev => !prev)}
                className={`p-2.5 rounded-sm border flex items-center gap-2.5 text-left transition-all ${
                  useSearchGrounding 
                    ? 'bg-[#0E151E] border-[#00D9FF] text-[#00D9FF] shadow-[0_0_10px_rgba(0,217,255,0.15)]' 
                    : 'bg-[#0B1018] border-[rgba(0,217,255,0.12)] text-[#8292A6] hover:border-[rgba(0,217,255,0.3)] hover:text-[#D7E2EE]'
                }`}
              >
                <div className={`w-6 h-6 rounded-xs flex items-center justify-center shrink-0 ${useSearchGrounding ? 'bg-[#00D9FF] text-[#07090E]' : 'bg-[#07090E] text-[#8292A6]'}`}>
                  <Globe className="w-3.5 h-3.5" />
                </div>
                <div>
                  <div className="text-xs font-bold uppercase">Search Grounding</div>
                  <div className="text-[9px] opacity-75">Verify live verified web data</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setIncludeDiagrams(prev => !prev)}
                className={`p-2.5 rounded-sm border flex items-center gap-2.5 text-left transition-all ${
                  includeDiagrams 
                    ? 'bg-[#0E151E] border-[#00D9FF] text-[#00D9FF] shadow-[0_0_10px_rgba(0,217,255,0.15)]' 
                    : 'bg-[#0B1018] border-[rgba(0,217,255,0.12)] text-[#8292A6] hover:border-[rgba(0,217,255,0.3)] hover:text-[#D7E2EE]'
                }`}
              >
                <div className={`w-6 h-6 rounded-xs flex items-center justify-center shrink-0 ${includeDiagrams ? 'bg-[#00D9FF] text-[#07090E]' : 'bg-[#07090E] text-[#8292A6]'}`}>
                  <ImageIcon className="w-3.5 h-3.5" />
                </div>
                <div>
                  <div className="text-xs font-bold uppercase">Visual Schematics</div>
                  <div className="text-[9px] opacity-75">Vectors, ray paths & circuit diagrams</div>
                </div>
              </button>
            </div>
          </div>

          {/* Difficulty & Count */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-[10px] font-bold text-[#00D9FF] uppercase tracking-widest block mb-2">
                03 // DIFFICULTY MATRIX
              </label>
              <div className="grid grid-cols-3 gap-2">
                {['Easy', 'Medium', 'Hard'].map(d => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDifficulty(d)}
                    className={`py-2 rounded-sm border text-xs font-bold transition-all uppercase ${
                      difficulty === d
                        ? 'bg-[#0E151E] border-[#00D9FF] text-[#00D9FF] shadow-[0_0_10px_rgba(0,217,255,0.15)]'
                        : 'bg-[#07090E] border-[rgba(0,217,255,0.12)] text-[#8292A6] hover:border-[rgba(0,217,255,0.3)] hover:text-[#D7E2EE]'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-[10px] font-bold text-[#00D9FF] uppercase tracking-widest block mb-2">
                04 // QUESTION QUOTA
              </label>
              <div className="grid grid-cols-4 gap-2">
                {[5, 10, 15, 20].map(c => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setQuestionCount(c)}
                    className={`py-2 rounded-sm border text-xs font-bold transition-all ${
                      questionCount === c
                        ? 'bg-[#0E151E] border-[#00D9FF] text-[#00D9FF] shadow-[0_0_10px_rgba(0,217,255,0.15)]'
                        : 'bg-[#07090E] border-[rgba(0,217,255,0.12)] text-[#8292A6] hover:border-[rgba(0,217,255,0.3)] hover:text-[#D7E2EE]'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Language Toggle */}
          <div>
            <label className="text-[10px] font-bold text-[#00D9FF] uppercase tracking-widest block mb-2">
              05 // DIALECT & LANGUAGE
            </label>
            <div className="grid grid-cols-2 gap-2">
              {['English', 'Bengali'].map(lang => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setLanguage(lang)}
                  className={`py-2 rounded-sm border text-xs font-bold transition-all uppercase ${
                    language === lang
                      ? 'bg-[#0E151E] border-[#00D9FF] text-[#00D9FF] shadow-[0_0_10px_rgba(0,217,255,0.15)]'
                      : 'bg-[#07090E] border-[rgba(0,217,255,0.12)] text-[#8292A6] hover:border-[rgba(0,217,255,0.3)] hover:text-[#D7E2EE]'
                  }`}
                >
                  {lang}
                </button>
              ))}
            </div>
          </div>

          {/* Launch Button */}
          <button
            onClick={() => handleLaunchConfig()}
            className="w-full py-3.5 rounded-sm bg-[#00D9FF] hover:bg-[#00B8D9] text-[#07090E] font-bold tracking-widest uppercase flex items-center justify-center gap-2 shadow-[0_0_15px_rgba(0,217,255,0.3)] transition-all text-xs mt-2"
          >
            <Play className="w-4 h-4 fill-[#07090E]" />
            <span>INITIALIZE ASSESSMENT RUN</span>
          </button>
        </motion.div>
      )}

      {activeTab === 'preset' && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="space-y-3"
        >
          {quickPresets.map((preset, idx) => (
            <div 
              key={idx}
              className="p-4 rounded-sm bg-[#0B1018] border border-[rgba(0,217,255,0.18)] hover:border-[rgba(0,217,255,0.45)] transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="text-[9px] px-2 py-0.5 rounded-xs bg-[#0E151E] text-[#00D9FF] font-bold border border-[rgba(0,217,255,0.3)] uppercase tracking-wider">
                    {preset.subject}
                  </span>
                  <span className="text-[9px] px-2 py-0.5 rounded-xs bg-[#07090E] text-[#8292A6] font-bold border border-[rgba(0,217,255,0.15)] uppercase tracking-wider">
                    {preset.badge}
                  </span>
                </div>
                <h3 className="text-xs font-bold text-[#D7E2EE] uppercase">
                  {preset.topic}
                </h3>
                <p className="text-[10px] text-[#8292A6] leading-relaxed">
                  {preset.desc}
                </p>
              </div>

              <button
                onClick={() => handleLaunchConfig(preset.subject, preset.topic, preset.difficulty, preset.count)}
                className="px-3.5 py-2 rounded-sm bg-[#0E151E] hover:bg-[#00D9FF] text-[#00D9FF] hover:text-[#07090E] border border-[rgba(0,217,255,0.3)] font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 shrink-0"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>LOAD RUN</span>
              </button>
            </div>
          ))}
        </motion.div>
      )}
    </motion.div>
  );
}
