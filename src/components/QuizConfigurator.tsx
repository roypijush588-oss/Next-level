import React, { useState, useEffect } from 'react';
import { useGame, QuizConfig } from '../context/GameContext';
import { X, Loader2, Play, BookOpen, Layers, CheckCircle2, Globe, HelpCircle, Sparkles, Upload } from 'lucide-react';

function SelectPill({ value, onChange, options }: { value: string; onChange: (v: string) => void; options: string[] }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
      {options.map(opt => {
        const isSelected = value === opt;
        return (
          <button 
            key={opt}
            type="button"
            onClick={() => onChange(opt)}
            className={`py-2.5 px-3 rounded-xl border text-xs font-bold font-mono transition-all text-center ${
              isSelected 
                ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300 shadow-[0_0_15px_rgba(0,217,255,0.25)] ring-1 ring-cyan-400/50' 
                : 'border-slate-800/90 text-slate-400 bg-[#07090E] hover:border-cyan-500/40 hover:text-slate-200 hover:bg-[#0c121c]'
            }`}
          >
            {opt}
          </button>
        );
      })}
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2.5">
      <h2 className="text-[11px] font-mono font-bold tracking-widest text-cyan-400 uppercase flex items-center gap-1.5">
        <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 inline-block" />
        {title}
      </h2>
      {children}
    </div>
  );
}

export function QuizConfigurator() {
  const { quizConfig, setQuizConfig, submitQuizConfig, isGeneratingQuiz } = useGame();
  const [config, setConfig] = useState<QuizConfig | null>(null);

  useEffect(() => {
    if (quizConfig) setConfig(quizConfig);
  }, [quizConfig]);

  if (!quizConfig || !config) return null;

  const handleGenerate = () => {
    submitQuizConfig(config);
  };

  const handleCancel = () => {
    setQuizConfig(null);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        const [meta, data] = result.split(',');
        const mimeType = meta.split(':')[1].split(';')[0];
        setConfig({
          ...config,
          fileData: { data, mimeType, name: file.name }
        });
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="fixed inset-0 z-[70] bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-[#0B1018] border border-cyan-500/30 w-full max-w-2xl rounded-2xl shadow-[0_0_50px_rgba(0,217,255,0.15)] flex flex-col max-h-[90vh] overflow-hidden my-auto text-slate-100 font-sans">
        
        {/* Header */}
        <div className="p-5 border-b border-cyan-500/20 bg-[#07090E]/95 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/15 border border-cyan-500/40 flex items-center justify-center text-cyan-400 shadow-[0_0_15px_rgba(0,217,255,0.25)]">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono uppercase tracking-widest text-cyan-400 bg-cyan-500/10 border border-cyan-500/30 px-1.5 py-0.5 rounded">
                  PRACTICE MATRIX
                </span>
              </div>
              <h1 className="text-base font-bold font-display text-white tracking-tight leading-none mt-1">
                Tactical Quiz Filter & Setup
              </h1>
              <p className="text-xs text-slate-400 font-mono mt-1">Confirm context parameters before synthesis</p>
            </div>
          </div>
          <button 
            onClick={handleCancel} 
            className="w-8 h-8 rounded-xl bg-[#07090E] border border-slate-800 flex items-center justify-center hover:bg-cyan-500/20 hover:border-cyan-400 text-slate-400 hover:text-cyan-400 transition-all shadow-sm"
            title="Close configurator"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        
        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
          <Section title="1. Context Source">
            <SelectPill 
              value={config.source || 'Chapter / Topic'} 
              onChange={(v) => setConfig({...config, source: v})} 
              options={['Chapter / Topic', 'Current Image', 'Document', 'AI Knowledge']} 
            />
            {(config.source === 'Document' || config.source === 'Current Image') && (
              <div className="mt-3 p-4 border border-dashed border-cyan-500/30 rounded-xl bg-[#07090E]/60 flex flex-col items-center justify-center hover:border-cyan-400/60 transition-colors">
                <input 
                  type="file" 
                  accept={config.source === 'Document' ? ".pdf,.txt,.doc,.docx" : "image/*"} 
                  onChange={handleFileUpload} 
                  className="hidden" 
                  id="quiz-file-upload" 
                />
                <label htmlFor="quiz-file-upload" className="cursor-pointer text-xs font-mono font-bold text-cyan-400 hover:text-cyan-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Upload className="w-4 h-4" />
                  {config.fileData ? `✓ File Selected: ${config.fileData.name}` : '+ Upload Document / Image Context'}
                </label>
                <p className="text-[11px] text-slate-400 font-mono mt-1">
                  {config.source === 'Document' ? 'PDF or text notes to parse' : 'Textbook diagram or handwritten page'}
                </p>
              </div>
            )}
          </Section>
          
          <Section title="2. Subject">
            <SelectPill 
              value={config.subject || 'Physical Science'} 
              onChange={(v) => setConfig({...config, subject: v})} 
              options={['Physics', 'Chemistry', 'Biology', 'Mathematics', 'History', 'Geography', 'Bengali', 'English']} 
            />
          </Section>
          
          <Section title="3. Chapter / Topic Name">
            <input 
              value={config.topic} 
              onChange={(e) => setConfig({...config, topic: e.target.value})} 
              className="w-full bg-[#07090E] border border-slate-800 rounded-xl p-3.5 text-white text-sm font-medium focus:bg-[#0c121c] focus:outline-none focus:border-cyan-400 focus:shadow-[0_0_15px_rgba(0,217,255,0.2)] transition-all placeholder:text-slate-600"
              placeholder="E.g. Sound Waves, Chemical Bonding, Cell Organelles"
            />
          </Section>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Section title="4. Question Type">
              <div className="grid grid-cols-2 gap-2">
                {['Multiple Choice', 'Short Answer', 'Mixed'].map(type => {
                  const isSelected = config.type === type;
                  return (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setConfig({...config, type})}
                      className={`py-2.5 px-3 rounded-xl border text-xs font-bold font-mono transition-all text-center ${
                        isSelected
                          ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300 shadow-[0_0_15px_rgba(0,217,255,0.25)] ring-1 ring-cyan-400/50'
                          : 'border-slate-800 text-slate-400 bg-[#07090E] hover:border-cyan-500/40 hover:text-white hover:bg-[#0c121c]'
                      }`}
                    >
                      {type}
                    </button>
                  );
                })}
              </div>
            </Section>
            
            <Section title="5. Difficulty Tier">
              <div className="grid grid-cols-3 gap-2">
                {['Easy', 'Medium', 'Hard'].map(diff => {
                  const isSelected = config.difficulty === diff;
                  return (
                    <button
                      key={diff}
                      type="button"
                      onClick={() => setConfig({...config, difficulty: diff})}
                      className={`py-2.5 px-3 rounded-xl border text-xs font-bold font-mono transition-all text-center ${
                        isSelected
                          ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300 shadow-[0_0_15px_rgba(0,217,255,0.25)] ring-1 ring-cyan-400/50'
                          : 'border-slate-800 text-slate-400 bg-[#07090E] hover:border-cyan-500/40 hover:text-white hover:bg-[#0c121c]'
                      }`}
                    >
                      {diff}
                    </button>
                  );
                })}
              </div>
            </Section>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Section title="6. Question Count">
              <div className="grid grid-cols-4 gap-2">
                {[5, 10, 15, 20].map(num => {
                  const isSelected = config.count === num;
                  return (
                    <button 
                      key={num} 
                      type="button"
                      onClick={() => setConfig({...config, count: num})} 
                      className={`py-2.5 rounded-xl border text-xs font-bold font-mono transition-all ${
                        isSelected 
                          ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300 shadow-[0_0_15px_rgba(0,217,255,0.25)] ring-1 ring-cyan-400/50' 
                          : 'border-slate-800 text-slate-400 bg-[#07090E] hover:border-cyan-500/40 hover:text-white hover:bg-[#0c121c]'
                      }`}
                    >
                      {num} Qs
                    </button>
                  );
                })}
              </div>
            </Section>
            
            <Section title="7. Language">
              <div className="grid grid-cols-2 gap-2">
                {['English', 'Bengali'].map(lang => {
                  const isSelected = (config.language || 'English') === lang;
                  return (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => setConfig({...config, language: lang})}
                      className={`py-2.5 rounded-xl border text-xs font-bold font-mono transition-all ${
                        isSelected
                          ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300 shadow-[0_0_15px_rgba(0,217,255,0.25)] ring-1 ring-cyan-400/50'
                          : 'border-slate-800 text-slate-400 bg-[#07090E] hover:border-cyan-500/40 hover:text-white hover:bg-[#0c121c]'
                      }`}
                    >
                      {lang}
                    </button>
                  );
                })}
              </div>
            </Section>
          </div>
          
          {/* Summary Preview Box */}
          <div className="p-4 rounded-xl border border-cyan-500/30 bg-cyan-950/20 space-y-2 text-xs font-mono shadow-[0_0_20px_rgba(0,217,255,0.06)]">
            <div className="flex items-center justify-between text-cyan-300 font-bold">
              <span className="flex items-center gap-1.5 font-display">
                <Sparkles className="w-4 h-4 text-cyan-400" />
                Target Practice Profile
              </span>
              <span className="bg-cyan-500/20 border border-cyan-500/40 text-cyan-300 px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider">
                {config.count} Questions • {config.difficulty}
              </span>
            </div>
            <p className="text-slate-300 font-sans text-xs">
              Generating active recall practice on <strong className="text-cyan-400 font-semibold">{config.topic || config.subject}</strong> ({config.language || 'English'}).
            </p>
          </div>
        </div>
        
        {/* Footer */}
        <div className="p-4 border-t border-cyan-500/20 bg-[#07090E]/95 flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={handleCancel}
            className="px-5 py-3 rounded-xl border border-slate-800 bg-[#0B1018] text-slate-400 font-mono font-bold text-xs uppercase tracking-wider hover:text-white hover:border-slate-700 transition-all"
          >
            Cancel
          </button>
          <button 
            type="button"
            onClick={handleGenerate} 
            disabled={isGeneratingQuiz} 
            className="flex-1 py-3.5 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-display font-bold tracking-widest uppercase flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(0,217,255,0.3)] transition-all text-xs disabled:opacity-50"
          >
            {isGeneratingQuiz ? (
              <><Loader2 className="w-4 h-4 animate-spin text-white" /> SYNTHESIZING QUIZ MATRIX...</>
            ) : (
              <><Play className="w-4 h-4 fill-white text-white" /> LAUNCH QUIZ PRACTICE</>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
