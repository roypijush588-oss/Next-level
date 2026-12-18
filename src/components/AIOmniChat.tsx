import React, { useState, useRef, useEffect, useMemo } from 'react';
import { 
  Send, UploadCloud, BrainCircuit, Search, Globe, Mic, MicOff, Loader2, Bot, User, X, 
  FileText, Download, Save, Trash2, Edit3, ChevronLeft, RotateCcw, Eye, EyeOff, Camera, 
  Monitor, Smartphone, Sparkles, CheckCircle, ExternalLink, Copy, Check, BookOpen, Layers, Volume2,
  Square, Radio, Code, GraduationCap, Clock, Wrench, Zap, BarChart3, Database, SlidersHorizontal,
  ArrowRight, CornerDownLeft, CheckCircle2, ChevronRight, Info, VolumeX, MessageSquareText, Palette, Activity
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useSystemMessages } from './SystemMessage';
import { useGame } from '../context/GameContext';
import { playAmbience, playSound } from '../utils/audio';
import { AILoadingIndicator } from './AILoadingIndicator';
import { StudySheetRenderer, sanitizeAIText, StudyColorScheme } from './StudySheetRenderer';
import { 
  FlashcardDeck, StepByStepSolver, ExamCheatsheet, FocusSprintTimer, InteractivePhysicsSimulationController,
  FlashcardDeckData, StepByStepData, ExamCheatsheetData 
} from './StudentStudyTools';
import { ChatDiagramRenderer } from './ChatDiagramRenderer';
import { VisualAssetCard } from './VisualAssetCard';

export interface AICapabilityMeta {
  id: string;
  number: number;
  title: string;
  shortTitle: string;
  icon: any;
  color: string;
  bgColor: string;
  borderColor: string;
  activeBg: string;
  badge: string;
  description: string;
  features: string[];
  samplePrompts: string[];
}

export const AI_CAPABILITIES: AICapabilityMeta[] = [
  {
    id: 'reasoning',
    number: 1,
    title: 'Advanced Reasoning',
    shortTitle: 'Reasoning',
    icon: BrainCircuit,
    color: 'text-purple-600',
    bgColor: 'bg-purple-50',
    borderColor: 'border-purple-200',
    activeBg: 'bg-purple-600 text-white',
    badge: 'Step-by-Step Logic',
    description: 'Solve complex problems step-by-step, analyze difficult Math & Science questions, evaluate idea trade-offs, and break large goals into milestones.',
    features: [
      'Step-by-step mathematical proofs & scratch derivations',
      'Complex Science & Physics mechanism breakdowns',
      'Objective idea evaluation (feasibility, risks, trade-offs)',
      'Actionable milestone decomposition with dependency chains'
    ],
    samplePrompts: [
      'Solve this complex calculus optimization problem step-by-step.',
      'Evaluate whether building a decentralized task scheduler is feasible and list key trade-offs.',
      'Break down preparing for final board exams into 5 ordered milestones.'
    ]
  },
  {
    id: 'web_research',
    number: 2,
    title: 'Web Research',
    shortTitle: 'Web Search',
    icon: Globe,
    color: 'text-sky-600',
    bgColor: 'bg-sky-50',
    borderColor: 'border-sky-200',
    activeBg: 'bg-sky-600 text-white',
    badge: 'Live Grounding',
    description: 'Search the live web for real-time news, latest tech releases, market pricing, official specs, online tools, and current documentation.',
    features: [
      'Live news & real-time global event updates',
      'Current product prices, benchmarks & specifications',
      'Latest AI, software & tech documentation lookup',
      'Verified citations with clickable web links'
    ],
    samplePrompts: [
      'Search the web for the latest breakthrough announcements in AI this week.',
      'Find current prices and specs for M3 vs M4 MacBook Air models.',
      'Look up the official documentation for React 19 server actions.'
    ]
  },
  {
    id: 'study_prep',
    number: 3,
    title: 'Study & Exam Prep',
    shortTitle: 'Study Prep',
    icon: BookOpen,
    color: 'text-emerald-600',
    bgColor: 'bg-emerald-50',
    borderColor: 'border-emerald-200',
    activeBg: 'bg-emerald-600 text-white',
    badge: 'Active Recall',
    description: 'Generate comprehensive chapter study sheets, exam-ready model answers, active recall flashcards, memory tricks/mnemonics, and PYQ analyses.',
    features: [
      'Illustrated study sheets in ChatGPT visual format',
      'Exam-ready 1, 2, 3, and 5-mark structured answers',
      'Interactive Active Recall Flashcard Decks',
      'High-yield 1-page formula cheat sheets & memory mnemonics'
    ],
    samplePrompts: [
      'Create a comprehensive study sheet for Plant vs Animal Cell biology.',
      'Generate 5 active recall flashcards on Newton\'s Laws of Motion.',
      'Give me an exam revision cheat-sheet for Organic Chemistry reaction mechanisms.'
    ]
  },
  {
    id: 'file_analysis',
    number: 4,
    title: 'File Analysis',
    shortTitle: 'File Analysis',
    icon: FileText,
    color: 'text-blue-600',
    bgColor: 'bg-blue-50',
    borderColor: 'border-blue-200',
    activeBg: 'bg-blue-600 text-white',
    badge: 'PDF & Vision',
    description: 'Ingest and analyze uploaded PDFs, documents, images, text files, and CSVs. Extract 7-day routine timetables directly into actionable missions.',
    features: [
      'Multi-page PDF parsing & routine timetable extraction',
      'Convert all daily schedule tasks into in-app missions',
      'Image OCR, question extraction & section summaries',
      'Dataset and document synthesis into structured notes'
    ],
    samplePrompts: [
      'Analyze this uploaded routine PDF and convert all tasks into scheduled missions.',
      'Extract key definitions, formulas, and summaries from this document.',
      'Summarize the main arguments and conclusions from this chapter.'
    ]
  },
  {
    id: 'coding',
    number: 5,
    title: 'Coding & App Development',
    shortTitle: 'Coding & Dev',
    icon: Code,
    color: 'text-indigo-600',
    bgColor: 'bg-indigo-50',
    borderColor: 'border-indigo-200',
    activeBg: 'bg-indigo-600 text-white',
    badge: 'Full-Stack Engine',
    description: 'Full-stack development assistance across React, TypeScript, Node.js/Express, Tailwind CSS, Firebase Firestore/Auth, and deployment pipelines.',
    features: [
      'Clean TypeScript & React components with Tailwind styling',
      'Software architecture, state management & REST API design',
      'Step-by-step code debugging & error trace diagnosis',
      'Firebase security rules & Cloud Run / Netlify deployment blueprints'
    ],
    samplePrompts: [
      'Write a responsive React component with Tailwind CSS and state hooks.',
      'Design Firestore security rules and schemas for role-based access.',
      'Debug this TypeScript error and explain the optimal solution.'
    ]
  },
  {
    id: 'image_gen',
    number: 6,
    title: 'Image & Visual Generation',
    shortTitle: 'Visuals & Art',
    icon: Sparkles,
    color: 'text-pink-600',
    bgColor: 'bg-pink-50',
    borderColor: 'border-pink-200',
    activeBg: 'bg-pink-600 text-white',
    badge: 'AI Visuals',
    description: 'Generate high-resolution educational illustrations, visual artwork, concept designs, and UI mockups with Imagen 3.',
    features: [
      'High-resolution Imagen 3 artistic and educational concepts',
      'Scientific subject illustrations and visual cards',
      'App UI mockups and design assets',
      'Custom visual banners and badges'
    ],
    samplePrompts: [
      'Generate a realistic scientific concept illustration for deep sea bioluminescence.',
      'Create a visual mockup for an astronomy dashboard UI.',
      'Generate an artistic visual for renewable energy and solar fields.'
    ]
  },
  {
    id: 'data_analysis',
    number: 7,
    title: 'Data Analysis',
    shortTitle: 'Data Analysis',
    icon: BarChart3,
    color: 'text-amber-600',
    bgColor: 'bg-amber-50',
    borderColor: 'border-amber-200',
    activeBg: 'bg-amber-600 text-white',
    badge: 'Metrics & Stats',
    description: 'Statistical calculations, data cleaning, trend identification, pattern recognition, Markdown data tables, and structured analytical reports.',
    features: [
      'Data cleaning, missing value handling & normalization',
      'Descriptive statistics (mean, median, variance, correlations)',
      'Trend detection, growth patterns & KPI matrices',
      'Structured analytical reports with comparative tables'
    ],
    samplePrompts: [
      'Perform descriptive statistical analysis on this dataset and report key metrics.',
      'Analyze monthly sales performance and output a comparative KPI table.',
      'Identify anomalies and trends in this user retention data.'
    ]
  },
  {
    id: 'academic',
    number: 8,
    title: 'Academic Research',
    shortTitle: 'Academic',
    icon: GraduationCap,
    color: 'text-teal-600',
    bgColor: 'bg-teal-50',
    borderColor: 'border-teal-200',
    activeBg: 'bg-teal-600 text-white',
    badge: 'Literature Synthesis',
    description: 'Synthesize academic literature, contrast competing theories, evaluate methodological strength of evidence, and cite seminal works.',
    features: [
      'State-of-the-art literature review & academic consensus',
      'Contrasting theoretical frameworks & debate synthesis',
      'Methodological evidence quality & empirical evaluation',
      'Structured citations and seminal author bibliographies'
    ],
    samplePrompts: [
      'Synthesize academic consensus and debates on dark matter candidates.',
      'Compare cognitive behavioral theory vs psychodynamic therapy outcomes.',
      'Evaluate the empirical evidence for intermittent fasting in metabolic health.'
    ]
  },
  {
    id: 'connected_tools',
    number: 9,
    title: 'Connected Tools',
    shortTitle: 'Connected Tools',
    icon: Radio,
    color: 'text-orange-600',
    bgColor: 'bg-orange-50',
    borderColor: 'border-orange-200',
    activeBg: 'bg-orange-600 text-white',
    badge: 'Native Ecosystem',
    description: 'Orchestrate files & vision analysis, Firebase Firestore databases, GitHub/Netlify workflows, AI Platform APIs, and automated system actions.',
    features: [
      'Direct system vision analysis across webcam, screen & app viewport',
      'Firebase database synchronization & state persistence',
      'Automated mission creation, notes archiving & quiz launcher',
      'Cloud deployment guidance and repository integrations'
    ],
    samplePrompts: [
      'Inspect my active missions and schedule an urgent study task.',
      'Save my current study notes to the Knowledge Archive and Memory Bank.',
      'Guide me through deploying this project to Netlify and GitHub.'
    ]
  },
  {
    id: 'automations',
    number: 10,
    title: 'Automations & Tasks',
    shortTitle: 'Automations',
    icon: Zap,
    color: 'text-rose-600',
    bgColor: 'bg-rose-50',
    borderColor: 'border-rose-200',
    activeBg: 'bg-rose-600 text-white',
    badge: 'Scheduled Alarms',
    description: 'Configure automated mission reminders, scheduled study blocks, daily intelligence feeds, and spaced-learning spaced repetition loops.',
    features: [
      'Automated mission scheduling with times and days of week',
      'Instant daily news sync & intelligence alerts refresh',
      'Spaced-repetition revision routines (Day 1, 2, 4, 7, 30)',
      'Automated error-driven revision missions for test mistakes'
    ],
    samplePrompts: [
      'Schedule a recurring morning study mission every weekday at 7:00 AM.',
      'Trigger an immediate intel and news synchronization for my saved topics.',
      'Set up a spaced-repetition revision loop for my upcoming exams.'
    ]
  },
  {
    id: 'deep_research',
    number: 11,
    title: 'Deep Research',
    shortTitle: 'Deep Research',
    icon: Search,
    color: 'text-indigo-600',
    bgColor: 'bg-indigo-50',
    borderColor: 'border-indigo-200',
    activeBg: 'bg-gradient-to-r from-indigo-600 to-sky-600 text-white',
    badge: 'Multi-Source Dossier',
    description: 'Exhaustive multi-source investigation, cross-checking evidence, evaluating reliability, and producing publication-grade research dossiers.',
    features: [
      'Multi-source deep cross-checking across diverse authoritative domains',
      'Comparative evidence matrix & quantitative metric tables',
      'Explicit uncertainty quantification & knowledge boundary analysis',
      'Complete publication-grade research dossier with executive summary'
    ],
    samplePrompts: [
      'Conduct a deep research investigation into Nuclear Fusion commercialization timelines and technical bottlenecks.',
      'Deep research dossier on global semiconductor lithography and supply chain vulnerabilities.',
      'Comprehensive comparative research report on Solid-State vs Lithium-Ion battery technologies.'
    ]
  }
];

interface FileData {
  data: string;
  mimeType: string;
  name: string;
}

interface Message {
  role: 'user' | 'model';
  text: string;
  isLiveStream?: boolean;
  file?: FileData;
  files?: FileData[];
  diagram?: any;
  imageUrl?: string;
  imageMeta?: { model?: string; title?: string; prompt?: string; style?: string };
  flashcards?: FlashcardDeckData;
  stepByStep?: StepByStepData;
  cheatsheet?: ExamCheatsheetData;
  focusTimer?: any;
  action?: string;
  actions?: string[];
  sources?: Array<{ title: string; uri: string }>;
  searchQueries?: string[];
}

export function AIOmniChat({ 
  memory, 
  isVisible = true, 
  onBack, 
  onNavigate,
  initialPrompt,
  initialMode
}: { 
  memory?: string; 
  isVisible?: boolean; 
  onBack?: () => void; 
  onNavigate?: (screen: string) => void;
  initialPrompt?: string | null;
  initialMode?: string | null;
}) {
  const { 
    userData, routine, addGeneratedMissions, addMemory, deleteMemory, memories, missions, 
    completeMission, deleteMission, startMission, updateMission, startQuiz, setQuizConfig,
    canvasData, setCanvasData, updateCanvasContent, saveCanvasToNotes, addNote,
    updateInterests, notifications, markNotificationRead, clearAllNotifications, triggerNewsSync,
    allocateStat, notes, chatMessages, addChatMessage, clearChatHistory,
    chatSessions, activeSessionId, setActiveSessionId, createChatSession, addChatMessageToSession
  } = useGame();
  const missionsRef = useRef(missions);
  const userDataRef = useRef(userData);
  const routineRef = useRef(routine);
  const notificationsRef = useRef(notifications);
  const notesRef = useRef(notes);
  const canvasDataRef = useRef(canvasData);
  const activeSessionIdRef = useRef(activeSessionId);
  useEffect(() => { activeSessionIdRef.current = activeSessionId; }, [activeSessionId]);
  
  const memoryContext = (memories || []).map(m => `[${m.type === 'system' ? 'SYSTEM LORE' : 'PLAYER MEMORY'}] ${m.title}: ${m.description}`).join('\n');
  const effectiveMemory = memory || memoryContext;
  const memoryRef = useRef(effectiveMemory);
  
  useEffect(() => { missionsRef.current = missions; }, [missions]);
  useEffect(() => { userDataRef.current = userData; }, [userData]);
  useEffect(() => { routineRef.current = routine; }, [routine]);
  useEffect(() => { memoryRef.current = memory || memoryContext; }, [memory, memoryContext]);
  useEffect(() => { notificationsRef.current = notifications; }, [notifications]);
  useEffect(() => { notesRef.current = notes; }, [notes]);
  useEffect(() => { canvasDataRef.current = canvasData; }, [canvasData]);
  const [messages, setMessages] = useState<Message[]>(() => {
    if (activeSessionId) {
      const activeSession = (chatSessions || []).find(s => s.id === activeSessionId);
      if (activeSession && activeSession.messages && activeSession.messages.length > 0) {
        return activeSession.messages.map(m => ({
          role: (m.sender === 'ai' || m.sender === 'model' || (m as any).role === 'model') ? 'model' : 'user',
          text: m.text,
          file: m.file,
            files: m.files || (m as any).files,
          imageUrl: m.imageUrl || (m as any).imageUrl,
          imageMeta: m.imageMeta || (m as any).imageMeta,
          actions: m.actions || (m as any).actions,
          diagram: m.diagramData || m.diagram,
          flashcards: m.flashcards,
          stepByStep: m.stepByStep,
          cheatsheet: m.cheatsheet,
          focusTimer: m.focusTimer,
          sources: m.sources,
          searchQueries: m.searchQueries,
          isLiveStream: false
        }));
      }
    }
    return [];
  });
  
  const [input, setInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [useSearch, setUseSearch] = useState(false);
  const [useThinkingModel, setUseThinkingModel] = useState(false);
  const [activeCapability, setActiveCapability] = useState<string>(initialMode || 'auto');
  const [isCapabilityModalOpen, setIsCapabilityModalOpen] = useState(false);
  const [capabilitySearchQuery, setCapabilitySearchQuery] = useState('');
  const [voiceOutputMode, setVoiceOutputMode] = useState<'off' | 'write-then-speak' | 'write-and-speak'>('off');

  const loadedSessionIdRef = useRef<string | null>(activeSessionId || null);

  // Sync if activeSession changes or chatSessions loads initially
  useEffect(() => {
    if (isThinking || messagesRef.current.some(m => m.isLiveStream)) {
      return; // Do not overwrite local messages while actively streaming or thinking
    }
    
    if (activeSessionId) {
      const activeSession = (chatSessions || []).find(s => s.id === activeSessionId);
      if (activeSession) {
        // Switch sessions or sync if saved session has new messages from cloud/storage
        if (loadedSessionIdRef.current !== activeSessionId) {
          setMessages((activeSession.messages || []).map(m => ({
            role: (m.sender === 'ai' || m.sender === 'model' || (m as any).role === 'model') ? 'model' : 'user',
            text: m.text,
            file: m.file,
            files: m.files || (m as any).files,
            imageUrl: m.imageUrl || (m as any).imageUrl,
            imageMeta: m.imageMeta || (m as any).imageMeta,
            actions: m.actions || (m as any).actions,
            diagram: m.diagramData || m.diagram,
            flashcards: m.flashcards,
            stepByStep: m.stepByStep,
            cheatsheet: m.cheatsheet,
            focusTimer: m.focusTimer,
            sources: m.sources,
            searchQueries: m.searchQueries,
            isLiveStream: false
          })));
          loadedSessionIdRef.current = activeSessionId;
        } else if (activeSession.messages && activeSession.messages.length > messagesRef.current.length) {
          setMessages((activeSession.messages || []).map(m => ({
            role: (m.sender === 'ai' || m.sender === 'model' || (m as any).role === 'model') ? 'model' : 'user',
            text: m.text,
            file: m.file,
            files: m.files || (m as any).files,
            imageUrl: m.imageUrl || (m as any).imageUrl,
            imageMeta: m.imageMeta || (m as any).imageMeta,
            actions: m.actions || (m as any).actions,
            diagram: m.diagramData || m.diagram,
            flashcards: m.flashcards,
            stepByStep: m.stepByStep,
            cheatsheet: m.cheatsheet,
            focusTimer: m.focusTimer,
            sources: m.sources,
            searchQueries: m.searchQueries,
            isLiveStream: false
          })));
        }
        return;
      }
    } else {
      if (!initialPrompt && messagesRef.current.length > 0) {
        setMessages([]);
        loadedSessionIdRef.current = null;
      }
    }
  }, [activeSessionId, chatSessions, isThinking, initialPrompt]);
  const messagesRef = useRef(messages);
  useEffect(() => { messagesRef.current = messages; }, [messages]);

  const initialHandledRef = useRef<string | null>(null);

  useEffect(() => {
    if (initialMode) {
      setActiveCapability(initialMode);
    }
  }, [initialMode]);

  const [isCanvasOpen, setIsCanvasOpen] = useState(() => canvasData?.isOpen ?? false);
  const [isCanvasCopied, setIsCanvasCopied] = useState(false);
  const [canvasTitle, setCanvasTitle] = useState(() => canvasData?.title || 'Untitled Note');
  const canvasTitleRef = useRef(canvasTitle);
  useEffect(() => { canvasTitleRef.current = canvasTitle; }, [canvasTitle]);

  const [canvasContent, setCanvasContent] = useState(() => canvasData?.content || '');
  const canvasContentRef = useRef(canvasContent);
  useEffect(() => { canvasContentRef.current = canvasContent; }, [canvasContent]);
  const [canvasMode, setCanvasMode] = useState<'rendered' | 'edit'>('rendered');

  // Track copied message state
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  // Synchronize with global CanvasState from GameContext safely
  useEffect(() => {
    if (canvasData) {
      if (canvasData.title) setCanvasTitle(prev => prev !== canvasData.title ? canvasData.title : prev);
      if (canvasData.content !== undefined) setCanvasContent(prev => prev !== canvasData.content ? canvasData.content : prev);
      if (canvasData.isOpen !== undefined) setIsCanvasOpen(prev => prev !== canvasData.isOpen ? canvasData.isOpen : prev);
    }
  }, [canvasData?.title, canvasData?.content, canvasData?.isOpen]);

  const [selectedFiles, setSelectedFiles] = useState<FileData[]>([]);
  
  type VoiceState = 'Idle' | 'Listening' | 'Processing' | 'Speaking';
  const [voiceState, setVoiceState] = useState<VoiceState>('Idle');
  const voiceStateRef = useRef<VoiceState>('Idle');
  const [isMicMuted, setIsMicMuted] = useState(false);
  const isMicMutedRef = useRef(false);
  const [isVisionActive, setIsVisionActive] = useState(false);
  const isVisionActiveRef = useRef(false);
  const [isLiveTextEnabled, setIsLiveTextEnabled] = useState(false);
  const isLiveTextEnabledRef = useRef(false);
  useEffect(() => { isLiveTextEnabledRef.current = isLiveTextEnabled; }, [isLiveTextEnabled]);
  const [visionMode, setVisionMode] = useState<'app' | 'camera' | 'screen'>('app');
  const visionModeRef = useRef(visionMode);
  useEffect(() => { visionModeRef.current = visionMode; }, [visionMode]);

  const [previewThumbnail, setPreviewThumbnail] = useState<string | null>(null);
  const visionIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const isConnectingRef = useRef(false);
  const silenceTimerRef = useRef<NodeJS.Timeout | null>(null);

  const [isVoiceRecording, setIsVoiceRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [liveVoiceTranscript, setLiveVoiceTranscript] = useState('');
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordingTimerRef = useRef<NodeJS.Timeout | null>(null);
  const recordingStreamRef = useRef<MediaStream | null>(null);
  const speechRecognitionRef = useRef<any>(null);
  const [isMicModalOpen, setIsMicModalOpen] = useState(false);

  const [answerColorTheme, setAnswerColorTheme] = useState<StudyColorScheme>(() => {
    return (localStorage.getItem('ai_study_color_theme') as StudyColorScheme) || 'vibrant';
  });

  const cycleAnswerColorTheme = () => {
    playSound('click');
    const themes: StudyColorScheme[] = ['vibrant', 'cyber', 'ice', 'warm'];
    const nextIdx = (themes.indexOf(answerColorTheme) + 1) % themes.length;
    const nextTheme = themes[nextIdx];
    setAnswerColorTheme(nextTheme);
    localStorage.setItem('ai_study_color_theme', nextTheme);
    addMessage('alert', `🎨 Answer Color Theme Changed: ${nextTheme.toUpperCase()}`);
  };

  const startVoiceRecording = async () => {
    playSound('click');
    let useMediaRecorder = true;

    // Immediately update UI so the user knows we are trying
    setIsVoiceRecording(true);
    setRecordingSeconds(0);
    setLiveVoiceTranscript('');
    addMessage('alert', '🎙️ Voice Recording Active: Speak your prompt...');
    if (recordingTimerRef.current) clearInterval(recordingTimerRef.current);
    recordingTimerRef.current = setInterval(() => {
      setRecordingSeconds(prev => prev + 1);
    }, 1000);

    // 1. Start Web Speech API as fallback/instant-preview regardless of MediaRecorder status
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      try {
        const rec = new SpeechRecognition();
        rec.continuous = true;
        rec.interimResults = true;
        rec.lang = 'en-US';
        let localTranscript = '';
        rec.onresult = (ev: any) => {
          let interim = '';
          for (let i = ev.resultIndex; i < ev.results.length; i++) {
            const text = ev.results[i][0].transcript;
            if (ev.results[i].isFinal) {
              localTranscript += ' ' + text;
            } else {
              interim += ' ' + text;
            }
          }
          const full = (localTranscript + ' ' + interim).trim();
          if (full) {
            setLiveVoiceTranscript(full);
            setInput(full);
          }
        };
        rec.onerror = (err: any) => { 
          console.warn("SpeechRecognition error:", err); 
          if (err.error === 'not-allowed' || err.error === 'service-not-allowed') {
            setIsVoiceRecording(false);
            if (recordingTimerRef.current) clearInterval(recordingTimerRef.current);
            setIsMicModalOpen(true);
            addMessage('warning', 'Microphone permission blocked by browser.');
          }
        };
        speechRecognitionRef.current = rec;
        rec.start();
      } catch (e) {
        console.warn("SpeechRecognition setup failed", e);
      }
    }

    // 2. Try MediaRecorder for high-quality backend transcription
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error("Microphone API not supported.");
      }
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } 
      });
      recordingStreamRef.current = stream;

      let mimeType = 'audio/webm';
      if (!MediaRecorder.isTypeSupported('audio/webm')) {
        if (MediaRecorder.isTypeSupported('audio/mp4')) mimeType = 'audio/mp4';
        else if (MediaRecorder.isTypeSupported('audio/ogg')) mimeType = 'audio/ogg';
        else mimeType = '';
      }
      const options = mimeType ? { mimeType } : undefined;
      const mediaRecorder = new MediaRecorder(stream, options);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: mediaRecorder.mimeType || 'audio/webm' });
        if (recordingStreamRef.current) {
          recordingStreamRef.current.getTracks().forEach(t => t.stop());
          recordingStreamRef.current = null;
        }
        if (audioBlob.size > 0) {
          await processRecordedAudio(audioBlob);
        }
      };

      mediaRecorder.start(200);
    } catch (err: any) {
      console.warn("MediaRecorder permission or start failed:", err);
      if (err.name === 'NotAllowedError' || err.message?.includes('Permission denied') || err.message?.includes('not supported')) {
        setIsMicModalOpen(true);
      }
      if (!SpeechRecognition) {
        // If neither engine works, abort
        setIsVoiceRecording(false);
        if (recordingTimerRef.current) clearInterval(recordingTimerRef.current);
        addMessage('warning', 'Microphone error: ' + (err.message || 'Permission denied'));
      } else {
        addMessage('alert', 'Direct Mic Blocked. Using AI Transcription Fallback.');
      }
    }
  };

  const stopVoiceRecording = () => {
    playSound('click');
    if (recordingTimerRef.current) {
      clearInterval(recordingTimerRef.current);
      recordingTimerRef.current = null;
    }
    if (speechRecognitionRef.current) {
      try { speechRecognitionRef.current.stop(); } catch (e) {}
      speechRecognitionRef.current = null;
    }

    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current = null;
    } else {
      // If MediaRecorder failed (cross-origin blocked) but Web Speech API succeeded
      if (liveVoiceTranscript.trim() || input.trim()) {
        const finalText = liveVoiceTranscript.trim() || input.trim();
        if (finalText) {
          // Send immediately using the transcribed text
          setTimeout(() => {
            sendMessageWithParam(finalText);
          }, 100);
        }
      }
    }
    
    setIsVoiceRecording(false);
  };

  const processRecordedAudio = async (blob: Blob) => {
    setIsTranscribing(true);
    addMessage('alert', '⚡ Transcribing audio with AI...');
    try {
      const reader = new FileReader();
      const base64Promise = new Promise<string>((resolve, reject) => {
        reader.onloadend = () => {
          const result = reader.result as string;
          resolve(result);
        };
        reader.onerror = reject;
      });
      reader.readAsDataURL(blob);
      const base64Data = await base64Promise;

      const res = await fetch('/api/transcribe-audio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ audio: base64Data, mimeType: blob.type })
      });

      const data = await res.json();
      const transcribedText = (data.text || '').trim();

      if (transcribedText) {
        setLiveVoiceTranscript('');
        addMessage('alert', `Voice transcribed: "${transcribedText}"`);
        await sendMessageWithParam(transcribedText);
        setInput('');
      } else {
        if (liveVoiceTranscript.trim()) {
          const fallback = liveVoiceTranscript.trim();
          setLiveVoiceTranscript('');
          await sendMessageWithParam(fallback);
          setInput('');
        } else {
          setInput('');
          addMessage('warning', 'No speech detected. Please speak closer to the mic or type your prompt.');
        }
      }
    } catch (e: any) {
      console.error("Audio transcription failed:", e);
      if (liveVoiceTranscript.trim()) {
        const fallback = liveVoiceTranscript.trim();
        setLiveVoiceTranscript('');
        await sendMessageWithParam(fallback);
        setInput('');
      } else {
        setInput('');
        addMessage('warning', 'Voice transcription failed: ' + e.message);
      }
    } finally {
      setIsTranscribing(false);
    }
  };

  const toggleVoiceRecording = () => {
    if (activeSessionId) {
      const activeSession = (chatSessions || []).find(s => s.id === activeSessionId);
      if (activeSession && activeSession.messages) {
        setMessages((activeSession.messages || []).map(m => ({
          role: (m.sender === 'ai' || m.sender === 'model' || (m as any).role === 'model') ? 'model' : 'user',
          text: m.text,
          file: m.file,
            files: m.files || (m as any).files,
          imageUrl: m.imageUrl || (m as any).imageUrl,
          imageMeta: m.imageMeta || (m as any).imageMeta,
          actions: m.actions || (m as any).actions,
          diagram: m.diagram,
          flashcards: m.flashcards,
          stepByStep: m.stepByStep,
          cheatsheet: m.cheatsheet,
          focusTimer: m.focusTimer,
          sources: m.sources,
          searchQueries: m.searchQueries,
          isLiveStream: false
        })));
        loadedSessionIdRef.current = activeSessionId;
      }
    }

    if (isVoiceRecording) {
      stopVoiceRecording();
    } else {
      startVoiceRecording();
    }
  };

  const isLiveActive = voiceState !== 'Idle';
  const isSpeaking = voiceState === 'Speaking';

  const updateVoiceState = (newState: VoiceState) => {
    setVoiceState(newState);
    voiceStateRef.current = newState;
  };
  const wsRef = useRef<WebSocket | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const inputAudioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const inputAnalyserRef = useRef<AnalyserNode | null>(null);
  const reqAnimFrameRef = useRef<number | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const workletNodeRef = useRef<ScriptProcessorNode | null>(null);
  const sourceNodeRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const activeSourcesRef = useRef<AudioBufferSourceNode[]>([]);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { addMessage } = useSystemMessages();

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    isMicMutedRef.current = isMicMuted;
  }, [isMicMuted]);

  useEffect(() => {
    isVisionActiveRef.current = isVisionActive;
  }, [isVisionActive]);

  const visionStreamRef = useRef<MediaStream | null>(null);
  const visionVideoRef = useRef<HTMLVideoElement | null>(null);
  const offscreenCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const renderAppVisualSnapshot = (): string => {
    try {
      if (!offscreenCanvasRef.current) {
        offscreenCanvasRef.current = document.createElement('canvas');
      }
      const canvas = offscreenCanvasRef.current;
      canvas.width = 640;
      canvas.height = 480;
      const ctx = canvas.getContext('2d');
      if (!ctx) return '';

      // Dark futuristic background
      ctx.fillStyle = '#0a0a10';
      ctx.fillRect(0, 0, 640, 480);

      // Subtle tech grid lines
      ctx.strokeStyle = '#1e1e2d';
      ctx.lineWidth = 1;
      for (let x = 0; x < 640; x += 40) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, 480);
        ctx.stroke();
      }
      for (let y = 0; y < 480; y += 40) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(640, y);
        ctx.stroke();
      }

      // Header banner
      ctx.fillStyle = '#1e1b4b';
      ctx.fillRect(0, 0, 640, 36);
      ctx.fillStyle = '#c084fc';
      ctx.font = 'bold 13px monospace';
      ctx.fillText('ARISE AI VISION // LIVE VIEWPORT & STATE', 16, 23);

      ctx.fillStyle = '#38bdf8';
      const rank = userDataRef.current?.rank || 'E';
      const lvl = userDataRef.current?.level || 1;
      ctx.fillText(`LVL ${lvl} [${rank}-RANK]`, 500, 23);

      let y = 60;

      // 1. Text Canvas Note (if open or has content)
      const currentContent = canvasContentRef.current;
      const currentTitle = canvasTitleRef.current;

      if (currentContent || isCanvasOpen) {
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(12, y - 14, 616, 120);
        ctx.strokeStyle = '#38bdf8';
        ctx.strokeRect(12, y - 14, 616, 120);

        ctx.fillStyle = '#38bdf8';
        ctx.font = 'bold 12px monospace';
        ctx.fillText(`[OPEN NOTE / TEXT CANVAS: "${currentTitle || 'Untitled'}"]`, 20, y + 2);
        y += 20;

        ctx.fillStyle = '#f8fafc';
        ctx.font = '11px monospace';
        const lines = (currentContent || '(Empty note page)').split('\n').slice(0, 6);
        for (const line of lines) {
          ctx.fillText(line.substring(0, 75), 24, y);
          y += 15;
        }
        y += 20;
      }

      // 2. Chat / Conversation log
      ctx.fillStyle = '#1e1e2d';
      ctx.fillRect(12, y - 14, 616, 125);
      ctx.strokeStyle = '#c084fc';
      ctx.strokeRect(12, y - 14, 616, 125);

      ctx.fillStyle = '#e879f9';
      ctx.font = 'bold 12px monospace';
      ctx.fillText('[RECENT CHAT CONVERSATION]', 20, y + 2);
      y += 20;

      const recent = (messagesRef.current || []).slice(-4);
      if (recent.length === 0) {
        ctx.fillStyle = '#94a3b8';
        ctx.font = 'italic 11px monospace';
        ctx.fillText('(No messages in conversation yet)', 24, y);
        y += 20;
      } else {
        for (const m of recent) {
          ctx.fillStyle = m.role === 'user' ? '#38bdf8' : '#e879f9';
          ctx.font = 'bold 11px monospace';
          ctx.fillText(m.role === 'user' ? 'USER:' : 'AI:', 24, y);

          ctx.fillStyle = '#e2e8f0';
          ctx.font = '11px monospace';
          const snippet = m.text.replace(/\n/g, ' ').substring(0, 68);
          ctx.fillText(snippet, 68, y);
          y += 18;
        }
      }

      y += 20;

      // 3. Active Missions
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(12, y - 14, 616, 100);
      ctx.strokeStyle = '#22d3ee';
      ctx.strokeRect(12, y - 14, 616, 100);

      ctx.fillStyle = '#22d3ee';
      ctx.font = 'bold 12px monospace';
      ctx.fillText('[ACTIVE MISSIONS & ROUTINE]', 20, y + 2);
      y += 20;

      const pending = (missionsRef.current || []).filter(m => m.status !== 'completed').slice(0, 3);
      if (pending.length === 0) {
        ctx.fillStyle = '#94a3b8';
        ctx.font = 'italic 11px monospace';
        ctx.fillText('(No pending missions)', 24, y);
      } else {
        for (const m of pending) {
          ctx.fillStyle = '#f1f5f9';
          ctx.font = '11px monospace';
          ctx.fillText(`• [${m.difficulty || 'Medium'}] ${m.title} — ${m.startTime || 'Today'}`, 24, y);
          y += 18;
        }
      }

      const dataUrl = canvas.toDataURL('image/jpeg', 0.7);
      return dataUrl.split(',')[1] || '';
    } catch (e) {
      return '';
    }
  };

  const startVision = async () => {
    setIsVisionActive(true);
    isVisionActiveRef.current = true;
    setVisionMode('app');

    if (voiceStateRef.current === 'Idle' && !wsRef.current) {
      toggleLiveAPI();
    } else {
      setTimeout(() => {
        captureAndSendFrame();
      }, 300);
    }

    addMessage('alert', 'System Vision Enabled: AI Voice can now see your screen, notes, and chat.');
  };

  const switchVisionMode = async (newMode: 'app' | 'camera' | 'screen') => {
    // Clean up current video stream
    if (visionStreamRef.current) {
      visionStreamRef.current.getTracks().forEach(t => t.stop());
      visionStreamRef.current = null;
    }
    if (visionVideoRef.current) {
      visionVideoRef.current.srcObject = null;
    }

    setVisionMode(newMode);

    if (newMode === 'camera') {
      try {
        if (!navigator.mediaDevices?.getUserMedia) {
          throw new Error('Camera not supported');
        }
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user', width: 640, height: 480 },
          audio: false
        });
        visionStreamRef.current = stream;
        if (!visionVideoRef.current) {
          const vid = document.createElement('video');
          vid.autoplay = true;
          vid.muted = true;
          vid.playsInline = true;
          visionVideoRef.current = vid;
        }
        visionVideoRef.current.srcObject = stream;
        await visionVideoRef.current.play();
        addMessage('alert', 'Switched to Webcam/Camera Vision');
        setTimeout(() => captureAndSendFrame(), 500);
      } catch (err: any) {
        addMessage('warning', 'Camera access unavailable. Reverted to App Viewport Vision.');
        setVisionMode('app');
      }
    } else if (newMode === 'screen') {
      try {
        if (!navigator.mediaDevices?.getDisplayMedia) {
          throw new Error('Screen share not supported');
        }
        const stream = await navigator.mediaDevices.getDisplayMedia({
          video: { frameRate: 1, width: 1280, height: 720 },
          audio: false
        });
        visionStreamRef.current = stream;
        if (!visionVideoRef.current) {
          const vid = document.createElement('video');
          vid.autoplay = true;
          vid.muted = true;
          vid.playsInline = true;
          visionVideoRef.current = vid;
        }
        visionVideoRef.current.srcObject = stream;
        await visionVideoRef.current.play();
        stream.getVideoTracks()[0].onended = () => {
          setVisionMode('app');
          if (visionVideoRef.current) visionVideoRef.current.srcObject = null;
        };
        addMessage('alert', 'Switched to Desktop Screen Vision');
        setTimeout(() => captureAndSendFrame(), 500);
      } catch (err: any) {
        addMessage('warning', 'Screen share cancelled. Reverted to App Viewport Vision.');
        setVisionMode('app');
      }
    } else {
      addMessage('alert', 'Switched to In-App Viewport Vision');
      setTimeout(() => captureAndSendFrame(), 300);
    }
  };

  const stopVision = () => {
    if (visionStreamRef.current) {
      visionStreamRef.current.getTracks().forEach(t => t.stop());
      visionStreamRef.current = null;
    }
    if (visionVideoRef.current) {
      visionVideoRef.current.srcObject = null;
    }
    if (visionIntervalRef.current) {
      clearInterval(visionIntervalRef.current);
      visionIntervalRef.current = null;
    }
    setIsVisionActive(false);
    isVisionActiveRef.current = false;
    setPreviewThumbnail(null);
  };

  const toggleVision = () => {
    if (isVisionActive) {
      stopVision();
      addMessage('alert', 'System Vision Disabled.');
    } else {
      startVision();
    }
  };

  const captureAndSendFrame = () => {
    if (!isVisionActiveRef.current) return;
    
    let base64Image = '';

    const currentMode = visionModeRef.current;
    if ((currentMode === 'camera' || currentMode === 'screen') && visionVideoRef.current && visionVideoRef.current.readyState >= 2 && visionVideoRef.current.videoWidth > 0) {
      try {
        const video = visionVideoRef.current;
        if (!offscreenCanvasRef.current) {
          offscreenCanvasRef.current = document.createElement('canvas');
        }
        const canvas = offscreenCanvasRef.current;
        const targetWidth = 640;
        const targetHeight = Math.round((video.videoHeight / video.videoWidth) * targetWidth) || 360;
        canvas.width = targetWidth;
        canvas.height = targetHeight;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(video, 0, 0, targetWidth, targetHeight);
          base64Image = canvas.toDataURL('image/jpeg', 0.6).split(',')[1] || '';
        }
      } catch (e) {}
    }

    if (!base64Image) {
      base64Image = renderAppVisualSnapshot();
    }

    if (base64Image) {
      setPreviewThumbnail(`data:image/jpeg;base64,${base64Image}`);
      if (wsRef.current?.readyState === WebSocket.OPEN) {
        wsRef.current.send(JSON.stringify({ video: base64Image }));
      }
    }
  };

  useEffect(() => {
    if (isVisionActive && isLiveActive) {
      // Send initial frame immediately
      captureAndSendFrame();
      if (visionIntervalRef.current) clearInterval(visionIntervalRef.current);
      visionIntervalRef.current = setInterval(captureAndSendFrame, 2000);
    } else {
      if (visionIntervalRef.current) {
        clearInterval(visionIntervalRef.current);
        visionIntervalRef.current = null;
      }
    }
    return () => {
      if (visionIntervalRef.current) {
        clearInterval(visionIntervalRef.current);
        visionIntervalRef.current = null;
      }
    };
  }, [isVisionActive, isLiveActive, visionMode]);

  useEffect(() => {
    let animId: number;

    const renderWaveform = () => {
      if (!canvasRef.current) {
        animId = requestAnimationFrame(renderWaveform);
        return;
      }

      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      const width = rect.width;
      const height = rect.height;

      if (width === 0 || height === 0) {
        animId = requestAnimationFrame(renderWaveform);
        return;
      }

      if (canvas.width !== Math.floor(width * dpr) || canvas.height !== Math.floor(height * dpr)) {
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        ctx.scale(dpr, dpr);
      }

      ctx.clearRect(0, 0, width, height);

      // Deep dark void background
      ctx.fillStyle = '#07090E';
      ctx.fillRect(0, 0, width, height);

      // Cyber reticle background grid
      ctx.strokeStyle = 'rgba(0, 217, 255, 0.08)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, height / 2);
      ctx.lineTo(width, height / 2);
      ctx.stroke();

      // Audio frequency analysis
      let activeAnalyser: AnalyserNode | null = null;
      if (isLiveActive) {
        if (isSpeaking && analyserRef.current) {
          activeAnalyser = analyserRef.current;
        } else if (!isSpeaking && !isMicMuted && inputAnalyserRef.current) {
          activeAnalyser = inputAnalyserRef.current;
        }
      }

      const time = Date.now() / 1000;
      let primaryColor = '#00D9FF';
      let secondaryColor = '#38BDF8';
      let glowColor = 'rgba(0, 217, 255, 0.5)';

      if (isSpeaking) {
        primaryColor = '#C084FC';
        secondaryColor = '#EC4899';
        glowColor = 'rgba(192, 132, 252, 0.5)';
      } else if (voiceState === 'Processing') {
        primaryColor = '#FBBF24';
        secondaryColor = '#F59E0B';
        glowColor = 'rgba(251, 191, 36, 0.5)';
      } else if (isMicMuted) {
        primaryColor = '#F59E0B';
        secondaryColor = '#D97706';
        glowColor = 'rgba(245, 158, 11, 0.3)';
      } else if (!isLiveActive) {
        primaryColor = 'rgba(0, 217, 255, 0.35)';
        secondaryColor = 'rgba(0, 217, 255, 0.15)';
        glowColor = 'transparent';
      }

      // 1. Equalizer Spectrum Bars (Symmetrical Cyber Pillars)
      const numBars = 16;
      const barSpacing = width / numBars;
      const barWidth = Math.max(2, barSpacing - 2.5);
      const dataArray = activeAnalyser ? new Uint8Array(activeAnalyser.frequencyBinCount) : null;
      if (activeAnalyser && dataArray) {
        activeAnalyser.getByteFrequencyData(dataArray);
      }

      for (let i = 0; i < numBars; i++) {
        let barHeight = 2;
        if (activeAnalyser && dataArray) {
          const step = Math.floor(dataArray.length / (numBars * 2));
          const val = dataArray[i * step] || 0;
          barHeight = Math.max(3, (val / 255) * (height * 0.72));
        } else if (isLiveActive && !isMicMuted) {
          // Living ambient quantum pulse
          const harmonic = Math.sin(time * 3.5 + i * 0.45) * 0.35 + 0.45;
          barHeight = Math.max(3, harmonic * (height * 0.55));
        } else if (isLiveActive && isMicMuted) {
          // Guard state - steady low pulse
          const harmonic = Math.sin(time * 2 + i * 0.3) * 0.15 + 0.2;
          barHeight = Math.max(2, harmonic * (height * 0.35));
        } else {
          // Standby baseline
          barHeight = 2.5;
        }

        const x = i * barSpacing + (barSpacing - barWidth) / 2;
        const y = (height - barHeight) / 2;

        const barGrad = ctx.createLinearGradient(0, y, 0, y + barHeight);
        barGrad.addColorStop(0, primaryColor);
        barGrad.addColorStop(1, secondaryColor);

        ctx.fillStyle = barGrad;
        ctx.fillRect(x, y, barWidth, barHeight);
      }

      // 2. Holographic Laser Sine Waveform Across
      ctx.beginPath();
      ctx.strokeStyle = primaryColor;
      ctx.lineWidth = isLiveActive ? 1.5 : 1;
      if (isLiveActive) {
        ctx.shadowBlur = 6;
        ctx.shadowColor = glowColor;
      }

      const waveSteps = Math.floor(width / 2);
      for (let j = 0; j <= waveSteps; j++) {
        const x = (j / waveSteps) * width;
        let amp = 0;
        if (activeAnalyser) {
          amp = (Math.sin(j * 0.25 + time * 7) * 0.6 + Math.cos(j * 0.15 - time * 4) * 0.4) * (height * 0.26);
        } else if (isLiveActive && !isMicMuted) {
          amp = Math.sin(j * 0.18 + time * 3) * (height * 0.12);
        } else if (isLiveActive && isMicMuted) {
          amp = Math.sin(j * 0.1 + time * 1.5) * (height * 0.05);
        } else {
          amp = 0;
        }
        const y = height / 2 + amp;
        if (j === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      }
      ctx.stroke();
      ctx.shadowBlur = 0;

      // 3. Precision Corner Reticle Brackets
      ctx.strokeStyle = 'rgba(0, 217, 255, 0.3)';
      ctx.lineWidth = 1;
      const bSize = 3;

      // Top-Left
      ctx.beginPath();
      ctx.moveTo(1, bSize);
      ctx.lineTo(1, 1);
      ctx.lineTo(bSize, 1);
      ctx.stroke();

      // Top-Right
      ctx.beginPath();
      ctx.moveTo(width - bSize, 1);
      ctx.lineTo(width - 1, 1);
      ctx.lineTo(width - 1, bSize);
      ctx.stroke();

      // Bottom-Left
      ctx.beginPath();
      ctx.moveTo(1, height - bSize);
      ctx.lineTo(1, height - 1);
      ctx.lineTo(bSize, height - 1);
      ctx.stroke();

      // Bottom-Right
      ctx.beginPath();
      ctx.moveTo(width - bSize, height - 1);
      ctx.lineTo(width - 1, height - 1);
      ctx.lineTo(width - 1, height - bSize);
      ctx.stroke();

      animId = requestAnimationFrame(renderWaveform);
    };

    animId = requestAnimationFrame(renderWaveform);

    return () => {
      if (animId) cancelAnimationFrame(animId);
    };
  }, [isLiveActive, isSpeaking, isMicMuted, voiceState]);

  const pcmToBase64 = (pcmData: Float32Array) => {
    const buffer = new ArrayBuffer(pcmData.length * 2);
    const view = new DataView(buffer);
    for (let i = 0; i < pcmData.length; i++) {
      let s = Math.max(-1, Math.min(1, pcmData[i]));
      s = s < 0 ? s * 0x8000 : s * 0x7FFF;
      view.setInt16(i * 2, s, true);
    }
    let binary = '';
    const bytes = new Uint8Array(buffer);
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return window.btoa(binary);
  };

  const playAudioChunk = (audioCtx: AudioContext, base64Audio: string) => {
    try {
      if (audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => {});
      }
      const binary = window.atob(base64Audio);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      
      // Gemini Live API returns 16-bit PCM, little-endian, at 24kHz
      const dataView = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
      const numSamples = binary.length / 2;
      const floatArray = new Float32Array(numSamples);
      
      for (let i = 0; i < numSamples; i++) {
        const int16 = dataView.getInt16(i * 2, true);
        floatArray[i] = int16 / 32768.0;
      }
      
      const audioBuffer = audioCtx.createBuffer(1, numSamples, 24000);
      audioBuffer.copyToChannel(floatArray, 0);

      const source = audioCtx.createBufferSource();
      source.buffer = audioBuffer;
      
      // Ensure analyser belongs to the current audioCtx
      let analyser = analyserRef.current;
      if (!analyser || (analyser as any).context !== audioCtx) {
        analyser = audioCtx.createAnalyser();
        analyser.fftSize = 256;
        analyser.connect(audioCtx.destination);
        analyserRef.current = analyser;
      }
      source.connect(analyser);
      
      const currentTime = audioCtx.currentTime;
      // Add a minimal scheduling safety margin for gapless playback
      if (nextStartTimeRef.current < currentTime) {
        nextStartTimeRef.current = currentTime + 0.005;
      }
      
      source.onended = () => {
        activeSourcesRef.current = activeSourcesRef.current.filter(s => s !== source);
        if (activeSourcesRef.current.length === 0) {
          setTimeout(() => {
            if (activeSourcesRef.current.length === 0) {
              if (voiceStateRef.current === 'Speaking') {
                updateVoiceState(wsRef.current ? 'Listening' : 'Idle');
              }
            }
          }, 150);
        }
      };
      activeSourcesRef.current.push(source);
      
      source.start(nextStartTimeRef.current);
      nextStartTimeRef.current += audioBuffer.duration;
    } catch (e) {
      console.error("Audio playback error:", e);
    }
  };

  const primeAudioAndSpeech = () => {
    try {
      let outputAudioCtx = audioContextRef.current;
      if (!outputAudioCtx || outputAudioCtx.state === 'closed') {
        const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
        if (AudioCtxClass) {
          outputAudioCtx = new AudioCtxClass({ sampleRate: 24000 });
          audioContextRef.current = outputAudioCtx;
        }
      }
      if (outputAudioCtx && outputAudioCtx.state === 'suspended') {
        outputAudioCtx.resume().catch(() => {});
      }
    } catch {}

    if ('speechSynthesis' in window) {
      try {
        window.speechSynthesis.resume();
      } catch {}
    }
  };

  const stopSpeechAndAudio = () => {
    if ('speechSynthesis' in window) {
      try { window.speechSynthesis.cancel(); } catch {}
    }
    activeSourcesRef.current.forEach(s => {
      try { s.stop(); } catch {}
    });
    activeSourcesRef.current = [];
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      try { nextStartTimeRef.current = audioContextRef.current.currentTime; } catch {}
    }
    if (voiceStateRef.current === 'Speaking') {
      updateVoiceState('Idle');
    }
  };

  const speakWithTTS = async (textToSpeak: string, interruptPrevious = true) => {
    primeAudioAndSpeech();
    if (interruptPrevious) {
      stopSpeechAndAudio();
    }
    try {
      // Clean markdown, links, code tags for smooth audio narration
      const clean = textToSpeak
        .replace(/```[\s\S]*?```/g, 'Code block omitted.')
        .replace(/`([^`]+)`/g, '$1')
        .replace(/\[([^\]]+)\]\([^\)]+\)/g, '$1')
        .replace(/[*_#~\[\]]/g, '')
        .replace(/\n+/g, ' ')
        .trim();

      if (!clean) return;
      
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: clean, voiceName: 'Zephyr' })
      });
      
      let data: any = null;
      if (res.ok) {
        try {
          data = await res.json();
        } catch {
          // ignore json parse error
        }
      }

      if (data && data.audio) {
        let outputAudioCtx = audioContextRef.current;
        if (!outputAudioCtx || outputAudioCtx.state === 'closed') {
          outputAudioCtx = new AudioContext({ sampleRate: 24000 });
          audioContextRef.current = outputAudioCtx;
        }
        if (outputAudioCtx.state === 'suspended') {
          await outputAudioCtx.resume();
        }
        if (!analyserRef.current || (analyserRef.current as any).context !== outputAudioCtx) {
          const analyser = outputAudioCtx.createAnalyser();
          analyser.fftSize = 256;
          analyser.connect(outputAudioCtx.destination);
          analyserRef.current = analyser;
        }
        updateVoiceState('Speaking');
        playAudioChunk(outputAudioCtx, data.audio);
      } else {
        // Fall back cleanly to browser SpeechSynthesis with high-quality voice selection
        if ('speechSynthesis' in window) {
          if (interruptPrevious) {
            window.speechSynthesis.cancel();
          }
          const utterance = new SpeechSynthesisUtterance(clean.substring(0, 500));
          const voices = window.speechSynthesis.getVoices();
          const preferredVoice = voices.find(v => 
            v.lang.startsWith('en') && (v.name.includes('Natural') || v.name.includes('Google') || v.name.includes('Samantha') || v.name.includes('Enhanced') || v.name.includes('Daniel'))
          ) || voices.find(v => v.lang.startsWith('en'));
          
          if (preferredVoice) {
            utterance.voice = preferredVoice;
          }
          utterance.rate = 1.05;
          utterance.pitch = 1.0;
          utterance.onstart = () => updateVoiceState('Speaking');
          utterance.onend = () => updateVoiceState('Idle');
          utterance.onerror = () => updateVoiceState('Idle');
          window.speechSynthesis.speak(utterance);
        }
      }
    } catch {
      if ('speechSynthesis' in window) {
        try {
          window.speechSynthesis.cancel();
          const cleanFallback = textToSpeak.replace(/[*_#`~\[\]]/g, '').trim().substring(0, 500);
          const utterance = new SpeechSynthesisUtterance(cleanFallback);
          utterance.onstart = () => updateVoiceState('Speaking');
          utterance.onend = () => updateVoiceState('Idle');
          utterance.onerror = () => updateVoiceState('Idle');
          window.speechSynthesis.speak(utterance);
        } catch {
          updateVoiceState('Idle');
        }
      }
    }
  };

  const cleanupAudio = () => {
    wsRef.current?.close();
    mediaStreamRef.current?.getTracks().forEach(track => track.stop());
    inputAudioContextRef.current?.close();
    audioContextRef.current?.close();
    sourceNodeRef.current?.disconnect();
    workletNodeRef.current?.disconnect();
    
    wsRef.current = null;
    mediaStreamRef.current = null;
    inputAudioContextRef.current = null;
    audioContextRef.current = null;
    analyserRef.current = null;
    inputAnalyserRef.current = null;
    sourceNodeRef.current = null;
    workletNodeRef.current = null;
    stopVision();
  };

  useEffect(() => {
    return () => {
      cleanupAudio();
    };
  }, []);

  const toggleLiveAPI = async () => {
    playSound('click');
    if (isConnectingRef.current) return;
    isConnectingRef.current = true;
    
    if (voiceState !== 'Idle' || wsRef.current) {
      // Disconnect
      cleanupAudio();
      updateVoiceState('Idle');
      isConnectingRef.current = false;
      addMessage('alert', 'System Voice disconnected.');
      return;
    }

    try {
      isConnectingRef.current = true;
      updateVoiceState('Processing');
      addMessage('alert', 'Connecting to System Voice...');
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error("Microphone API not supported. Please open the app in a new tab using a secure (HTTPS) context.");
      }

      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        } 
      });

      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${protocol}//${window.location.host}/api/live`;
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;
      mediaStreamRef.current = stream;

      const inputAudioCtx = new AudioContext({ sampleRate: 16000 });
      inputAudioContextRef.current = inputAudioCtx;
      if (inputAudioCtx.state === 'suspended') {
        await inputAudioCtx.resume();
      }
      
      const outputAudioCtx = new AudioContext({ sampleRate: 24000 });
      audioContextRef.current = outputAudioCtx;
      if (outputAudioCtx.state === 'suspended') {
        await outputAudioCtx.resume();
      }
      
      const analyser = outputAudioCtx.createAnalyser();
      analyser.fftSize = 256;
      analyser.connect(outputAudioCtx.destination);
      analyserRef.current = analyser;
      
      nextStartTimeRef.current = 0;

      const source = inputAudioCtx.createMediaStreamSource(stream);
      sourceNodeRef.current = source;
      
      const inputAnalyser = inputAudioCtx.createAnalyser();
      inputAnalyser.fftSize = 256;
      source.connect(inputAnalyser);
      inputAnalyserRef.current = inputAnalyser;
      
      const processor = inputAudioCtx.createScriptProcessor(4096, 1, 1);
      workletNodeRef.current = processor;
      
      source.connect(processor);
      processor.connect(inputAudioCtx.destination);

      processor.onaudioprocess = (e) => {
        e.outputBuffer.getChannelData(0).fill(0);
        if (ws.readyState === WebSocket.OPEN && !isMicMutedRef.current && !isConnectingRef.current) {
          const inputData = e.inputBuffer.getChannelData(0);
          
          let sumSquare = 0;
          for (let i = 0; i < inputData.length; i++) {
            sumSquare += inputData[i] * inputData[i];
          }
          const rms = Math.sqrt(sumSquare / inputData.length);
          
          // Suppress mic echo feedback loop when AI is speaking unless user intentionally speaks loudly to interrupt
          if (voiceStateRef.current === 'Speaking' && rms < 0.15) {
            return;
          }
          
          if (voiceStateRef.current === 'Listening') {
            if (rms > 0.02) {
              if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
              silenceTimerRef.current = setTimeout(() => {
                if (voiceStateRef.current === 'Listening') {
                  updateVoiceState('Processing');
                  // Let Gemini natively detect VAD, just update the UI so it feels responsive
                }
              }, 800);
            }
          }
          
          // Stream audio to Gemini so it can handle VAD and interruptions natively
          const base64 = pcmToBase64(inputData);
          ws.send(JSON.stringify({ audio: base64 }));
        }
      };

      ws.onmessage = (event) => {
        let msg: any;
        try {
          if (typeof event.data !== 'string') return;
          msg = JSON.parse(event.data);
        } catch (e) {
          console.warn("Received non-JSON websocket payload:", event.data);
          return;
        }
        
        if (msg.error) {
           if (msg.sessionExpired) {
             addMessage('alert', 'System Voice session expiring (15m limit). Reconnecting...');
             cleanupAudio();
             updateVoiceState('Idle');
             isConnectingRef.current = false;
             
             // Automatically reconnect after a brief delay
             setTimeout(() => {
               if (!isConnectingRef.current) {
                 toggleLiveAPI();
               }
             }, 500);
           } else {
             addMessage('warning', 'System Voice Error: ' + msg.error);
             cleanupAudio();
             updateVoiceState('Idle');
             isConnectingRef.current = false;
           }
           return;
        }

        if (msg.setupComplete) {
          updateVoiceState('Listening');
          isConnectingRef.current = false;
          addMessage('alert', 'System Voice connected and ready.');
          if (isVisionActiveRef.current) {
            setTimeout(() => captureAndSendFrame(), 200);
          }
          return;
        }

        if (msg.userTranscript && isLiveTextEnabledRef.current) {
          setMessages(prev => {
            const newMsgs = [...prev];
            const last = newMsgs[newMsgs.length - 1];
            if (last && last.role === 'user' && last.isLiveStream) {
              last.text = msg.userTranscript;
            } else {
              newMsgs.push({ role: 'user', text: msg.userTranscript, isLiveStream: true });
            }
            return newMsgs;
          });
        }

        if (msg.text && isLiveTextEnabledRef.current) {
          setMessages(prev => {
            const newMsgs = [...prev];
            const last = newMsgs[newMsgs.length - 1];
            if (last && last.role === 'model' && last.isLiveStream) {
              const currentText = last.text || '';
              const chunk = msg.text || '';
              if (currentText === chunk) {
                // Ignore identical full-text duplicate
                return prev;
              }
              if (chunk.startsWith(currentText) && chunk.length > currentText.length) {
                // Cumulative update from transcription API
                last.text = chunk;
              } else if (!currentText.endsWith(chunk)) {
                // Delta update (avoid duplicate appended substring)
                last.text = currentText + chunk;
              }
            } else {
              newMsgs.push({ role: 'model', text: msg.text, isLiveStream: true });
            }
            return newMsgs;
          });
        }
        if (msg.turnComplete) {
          const recentMsgs = messagesRef.current.slice(-3);
          let userMsgAdded = false;
          let aiMsgAdded = false;
          
          let currentSessionId = activeSessionIdRef.current;
          if (!currentSessionId) {
            const newSession = createChatSession(undefined, undefined, undefined, []);
            currentSessionId = newSession.id;
            setActiveSessionId(currentSessionId);
            activeSessionIdRef.current = currentSessionId;
          }

          recentMsgs.forEach((m, idx) => {
            if (m.isLiveStream) {
              if (m.role === 'user' && !userMsgAdded) {
                const chatObj = { id: Date.now() + idx, sender: 'user' as const, text: m.text };
                addChatMessage(chatObj);
                if (currentSessionId) addChatMessageToSession(currentSessionId, chatObj);
                userMsgAdded = true;
              }
              if (m.role === 'model' && !aiMsgAdded) {
                const chatObj = { id: Date.now() + idx, sender: 'ai' as const, text: m.text };
                addChatMessage(chatObj);
                if (currentSessionId) addChatMessageToSession(currentSessionId, chatObj);
                aiMsgAdded = true;
                
                if (voiceOutputMode === 'write-then-speak') {
                  speakWithTTS(m.text);
                }
              }
            }
          });
          setMessages(prev => {
            const newMsgs = [...prev];
            for (let j = newMsgs.length - 1; j >= Math.max(0, newMsgs.length - 3); j--) {
              if (newMsgs[j].isLiveStream) {
                newMsgs[j].isLiveStream = false;
              }
            }
            return newMsgs;
          });
          
          if (voiceStateRef.current === 'Processing' && activeSourcesRef.current.length === 0) {
            updateVoiceState('Listening');
          }
        }
        if (msg.audio) {
          if (voiceStateRef.current !== 'Speaking') {
            updateVoiceState('Speaking');
          }
          playAudioChunk(outputAudioCtx, msg.audio);
        }
        if (msg.interrupted) {
          nextStartTimeRef.current = outputAudioCtx.currentTime;
          activeSourcesRef.current.forEach(s => {
            try { s.stop(); } catch(e) {}
          });
          activeSourcesRef.current = [];
          if (voiceStateRef.current === 'Speaking') {
            updateVoiceState('Listening');
          }
        }
        if (msg.functionCalls) {
          const createdMissionsList: { mission: any, date: string }[] = [];
          for (const call of msg.functionCalls) {
            if (call.name === 'write_to_canvas') {
              setIsCanvasOpen(true);
              const title = call.args.title || 'Voice Written Document';
              const content = call.args.content || '';
              setCanvasContent(content);
              setCanvasTitle(title);
              updateCanvasContent(content, title);
              saveCanvasToNotes(title, content);
              addMessage('alert', `Wrote & Synced to Notes: ${title}`);

              // Display the written document directly in the terminal log
              setMessages(prev => [...prev, {
                role: 'model',
                text: `## ${title}\n\n${content}`,
                action: 'SYNCED_TO_CANVAS',
                actions: ['SYNCED_TO_CANVAS']
              }]);
            }
            if (call.name === 'clear_canvas') {
              setCanvasContent('');
              updateCanvasContent('', canvasTitle);
              addMessage('alert', `Canvas cleared`);
            }
            if (call.name === 'play_audio') {
              playAmbience(call.args.track);
              addMessage('alert', `Playing audio track: ${call.args.track}`);
            }
            if (call.name === 'configure_quiz') {
              setQuizConfig(call.args);
              addMessage('alert', `Opening Quiz Configuration...`);
            }
            if (call.name === 'start_quiz') {
              startQuiz(call.args);
              addMessage('alert', `Started Quiz: ${call.args.title}`);
            }
            if (call.name === 'update_interests') {
              updateInterests(call.args.interests || []);
              addMessage('alert', `Updated Daily News Interests: ${(call.args.interests || []).join(', ')}`);
            }
            if (call.name === 'save_note') {
              const args = call.args;
              addNote(args.title || 'System Note', args.content || '', args.diagram, 'system');
              addMessage('alert', `Saved note: ${args.title || 'System Note'}`);

              setMessages(prev => [...prev, {
                role: 'model',
                text: `## ${args.title || 'System Note'}\n\n${args.content || ''}`,
                action: 'SAVED_NOTE',
                actions: ['SAVED_NOTE']
              }]);
            }
            if (call.name === 'mark_notification_read') {
              const notifId = call.args.id;
              if (notifId === 'all') {
                notificationsRef.current.forEach(n => markNotificationRead(n.id));
                addMessage('alert', `Marked all notifications as read`);
              } else {
                markNotificationRead(notifId);
                addMessage('alert', `Marked notification as read`);
              }
            }
            if (call.name === 'clear_notifications') {
              clearAllNotifications();
              addMessage('alert', `Cleared notifications history`);
            }
            if (call.name === 'trigger_news_sync') {
              triggerNewsSync(true);
              addMessage('alert', `Synchronizing daily news & intel...`);
            }
            if (call.name === 'allocate_stat') {
              allocateStat(call.args.stat);
              addMessage('alert', `Allocated stat point to ${call.args.stat}`);
            }
            if (call.name === 'open_page') {
               if (call.args.page.toLowerCase().includes('canvas')) {
                  setIsCanvasOpen(true);
                  addMessage('alert', 'Opened Text Canvas');
               } else if (onNavigate) {
                 const p = call.args.page.toLowerCase();
                 if (p.includes('mission')) onNavigate('missions');
                 else if (p.includes('stat')) onNavigate('stats');
                 else if (p.includes('profile')) onNavigate('profile');
                 else if (p.includes('memory') || p.includes('memorize')) onNavigate('memory');
                 else if (p.includes('routine')) onNavigate('routine');
                 else if (p.includes('quiz')) onNavigate('quiz');
                 else if (p.includes('note')) onNavigate('notes');
                 else onNavigate('home');
                 addMessage('alert', `Navigating to ${call.args.page}`);
               }
            }
            if (call.name === 'start_mission') {
              const m = missionsRef.current.find(x => x.title.toLowerCase().includes(call.args.title.toLowerCase()));
              if (m) {
                startMission(m.id);
                addMessage('alert', `Started mission timer: ${m.title}`);
              }
            }
            if (call.name === 'update_mission') {
              const m = missionsRef.current.find(x => x.title.toLowerCase().includes(call.args.title.toLowerCase()));
              if (m) {
                updateMission(m.id, {
                  progress: call.args.progress,
                  timeSpent: call.args.timeSpent,
                  aiTips: call.args.aiTips
                });
                addMessage('alert', `Updated mission progress: ${m.title}`);
              }
            }
            if (call.name === 'delete_mission') {
               const m = missionsRef.current.find(x => x.title.toLowerCase().includes(call.args.title.toLowerCase()));
               if (m) {
                 deleteMission(m.id);
                 addMessage('alert', `Deleted mission: ${m.title}`);
               }
            }
            if (call.name === 'complete_mission') {
               const m = missionsRef.current.find(x => x.title.toLowerCase().includes(call.args.title.toLowerCase()));
               if (m) {
                 completeMission(m.id);
                 addMessage('alert', `Completed mission: ${m.title}`);
               }
            }
            if (call.name === 'create_mission') {
              const args = call.args;
              const rankVal = (args.rank || 'B').toUpperCase();
              const difficulty = (rankVal === 'S' || rankVal === 'A') ? 'Hard' : (rankVal === 'B' || rankVal === 'C') ? 'Medium' : 'Easy';
              
              let missionDate = new Date(new Date().getTime() - new Date().getTimezoneOffset() * 60000).toISOString().split('T')[0];
              if (args.date && /^\d{4}-\d{2}-\d{2}$/.test(args.date)) {
                missionDate = args.date;
              } else if (args.dayOfWeek && args.dayOfWeek.toLowerCase() !== 'every day') {
                const daysOfWeek = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
                const targetDayIdx = daysOfWeek.findIndex(d => d === args.dayOfWeek.toLowerCase());
                if (targetDayIdx !== -1) {
                  const today = new Date();
                  let diff = targetDayIdx - today.getDay();
                  if (diff < 0) diff += 7;
                  const targetD = new Date();
                  targetD.setDate(today.getDate() + diff);
                  missionDate = new Date(targetD.getTime() - targetD.getTimezoneOffset() * 60000).toISOString().split('T')[0];
                }
              }

              const generatedMission: any = {
                  title: args.title || 'New Mission',
                  description: args.description || '',
                  difficulty,
                  category: args.category || 'Routine',
                  exp: args.xpReward || 50,
                  gold: 25,
                  ...(args.time ? { startTime: String(args.time) } : {})
              };
              createdMissionsList.push({ mission: generatedMission, date: missionDate });
            }
            if (call.name === 'save_memory') {
              const args = call.args;
              addMemory(args.title || "Routine & Rule Memory", args.content || "", "player");
              addMessage('alert', `Saved "${args.title || 'Information'}" to Memory Bank`);
            }
            if (call.name === 'delete_memory') {
              deleteMemory(call.args.title);
              addMessage('alert', `Removed "${call.args.title}" from Memory Bank`);
            }

            if (call.name === 'generate_flashcards') {
              setMessages(prev => [...prev, {
                role: 'model',
                text: `Created Flashcard Deck for ${call.args.deckTitle || call.args.subject || 'Study'}:`,
                flashcards: call.args,
                actions: ['FLASHCARDS_GENERATED']
              }]);
              addMessage('alert', `Generated Flashcard Deck: ${call.args.deckTitle}`);
            }
            if (call.name === 'solve_step_by_step') {
              setMessages(prev => [...prev, {
                role: 'model',
                text: `Step-by-Step Solution for: ${call.args.problemStatement || 'Problem'}`,
                stepByStep: call.args,
                actions: ['STEP_BY_STEP_SOLVED']
              }]);
              addMessage('alert', `Solved Step-by-Step`);
            }
            if (call.name === 'create_exam_cheatsheet') {
              setMessages(prev => [...prev, {
                role: 'model',
                text: `Exam Cheat-Sheet for: ${call.args.topic || call.args.subject || 'Exam'}`,
                cheatsheet: call.args,
                actions: ['CHEATSHEET_CREATED']
              }]);
              addMessage('alert', `Created Exam Cheat-Sheet`);
            }
            if (call.name === 'start_focus_timer') {
              setMessages(prev => [...prev, {
                role: 'model',
                text: `Started ${call.args.durationMinutes || 25}min Focus Sprint for ${call.args.goal || 'Study'}`,
                focusTimer: call.args,
                actions: ['FOCUS_TIMER_STARTED']
              }]);
              addMessage('alert', `Focus Sprint Started (${call.args.durationMinutes || 25}m)`);
            }
            if (call.name === 'generate_image') {
              (async () => {
                try {
                  const imgRes = await fetch('/api/generate-image', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                      prompt: call.args.prompt,
                      title: call.args.title,
                      aspectRatio: call.args.aspectRatio || '1:1',
                      style: call.args.style || 'realistic',
                      subject: call.args.subject || 'General'
                    })
                  });
                  const imgData = await imgRes.json();
                  if (imgData.success && imgData.imageUrl) {
                    const imgMsg = {
                      role: 'model' as const,
                      text: `Rendered visual illustration for **${call.args.title || call.args.prompt}**:`,
                      imageUrl: imgData.imageUrl,
                      imageMeta: {
                        title: imgData.title || call.args.title || call.args.prompt,
                        model: imgData.model,
                        prompt: call.args.prompt
                      },
                      actions: ['VISUAL_ASSET_GENERATED']
                    };
                    setMessages(prev => [...prev, imgMsg]);
                    const chatObj = {
                      id: Date.now() + Math.floor(Math.random() * 1000),
                      sender: 'ai' as const,
                      text: imgMsg.text,
                      imageUrl: imgData.imageUrl,
                      imageMeta: imgMsg.imageMeta,
                      actions: imgMsg.actions
                    };
                    addChatMessage(chatObj);
                    if (activeSessionIdRef.current) {
                      addChatMessageToSession(activeSessionIdRef.current, chatObj);
                    }
                    addMessage('alert', `Generated Visual: ${call.args.title || 'Scientific Diagram'}`);
                  }
                } catch (imgErr) {
                  console.warn('generate_image tool execution failed:', imgErr);
                }
              })();
            }
          }

          if (createdMissionsList.length > 0) {
            const byDate: Record<string, any[]> = {};
            for (const item of createdMissionsList) {
              if (!byDate[item.date]) byDate[item.date] = [];
              byDate[item.date].push(item.mission);
            }
            for (const [d, mList] of Object.entries(byDate)) {
              addGeneratedMissions(mList, d);
            }
            addMessage('alert', `Created ${createdMissionsList.length} Mission(s) via Voice`);
          }
        }
      };

      ws.onopen = () => {
        ws.send(JSON.stringify({
          setup: {
            userData: userDataRef.current,
            missions: missionsRef.current,
            notifications: notificationsRef.current,
            notes: notesRef.current,
            canvasData: canvasDataRef.current,
            memory: memoryRef.current,
            routine: routineRef.current,
            localTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            currentDate: new Date().toLocaleDateString(),
            dayOfWeek: new Date().toLocaleDateString('en-US', { weekday: 'long' }),
            voiceOutputMode: voiceOutputMode
          }
        }));
      };

      ws.onclose = (event) => {
        cleanupAudio();
        updateVoiceState('Idle');
        isConnectingRef.current = false;
        if (!event.wasClean && event.code !== 1000) {
          console.warn("WebSocket closed unexpectedly with code:", event.code);
        }
      };
      
      ws.onerror = (e) => {
        console.warn("WebSocket connection error:", e);
        cleanupAudio();
        updateVoiceState('Idle');
        isConnectingRef.current = false;
      };
      
    } catch (e: any) {
      console.warn("Voice init error:", e);
      cleanupAudio();
      updateVoiceState('Idle');
      isConnectingRef.current = false;
      if (e.name === 'NotAllowedError' || e.message?.includes('Permission denied') || e.message?.includes('Microphone API not supported')) {
        setIsMicModalOpen(true);
        addMessage('warning', 'Live Audio blocked. Falling back to Transcription Engine...');
        // Automatically fall back to the dual-engine voice transcription
        setTimeout(() => startVoiceRecording(), 500);
      } else {
        addMessage('warning', 'Failed to initialize System Voice: ' + (e.message || 'Unknown error'));
      }
    }
  };

  const processUploadedFile = (file: File) => {
    let mimeType = file.type;
    if (!mimeType || mimeType === 'application/octet-stream') {
      const name = file.name.toLowerCase();
      if (name.endsWith('.pdf')) mimeType = 'application/pdf';
      else if (name.endsWith('.png')) mimeType = 'image/png';
      else if (name.endsWith('.jpg') || name.endsWith('.jpeg')) mimeType = 'image/jpeg';
      else if (name.endsWith('.webp')) mimeType = 'image/webp';
      else if (name.endsWith('.txt')) mimeType = 'text/plain';
      else mimeType = 'image/jpeg';
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setSelectedFiles(prev => [...prev, {
        data: reader.result as string,
        mimeType,
        name: file.name
      }]);
      addMessage('alert', `File loaded: ${file.name}`);
    };
    reader.readAsDataURL(file);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      Array.from(files).forEach((file: File) => processUploadedFile(file));
    }
    e.target.value = '';
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    const items = e.clipboardData?.items;
    if (items) {
      for (let i = 0; i < items.length; i++) {
        if (items[i].type.indexOf('image') !== -1) {
          const file = items[i].getAsFile();
          if (file) {
            processUploadedFile(file);
            e.preventDefault();
            break;
          }
        }
      }
    }
  };


  const sendMessageWithParam = async (textOverride?: string) => {
    const rawTxt = textOverride || input;
    const txt = rawTxt.trim();
    if (!txt && selectedFiles.length === 0) return;
    if (isThinking) return;
    
    let currentSessionId = activeSessionIdRef.current;
    if (!currentSessionId) {
      const newSession = createChatSession(undefined, undefined, undefined, []);
      currentSessionId = newSession.id;
      setActiveSessionId(currentSessionId);
      activeSessionIdRef.current = currentSessionId;
      loadedSessionIdRef.current = currentSessionId;
    }

    const displayText = txt || (selectedFiles.length > 0 ? `Analyze ${selectedFiles.length > 1 ? 'these attached files' : selectedFiles[0].mimeType.startsWith('image/') ? 'this attached image' : 'this attached document'}` : '');
    const userMessage: Message = { role: 'user', text: displayText, files: selectedFiles.length > 0 ? selectedFiles : undefined };
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    
    const userChatObj = {
      id: Date.now(),
      sender: 'user' as const,
      text: userMessage.text,
      files: userMessage.files
    };
    addChatMessage(userChatObj);
    if (currentSessionId) {
      addChatMessageToSession(currentSessionId, userChatObj);
    }

    if (!textOverride || textOverride === input.trim() || textOverride === input) setInput('');
    setSelectedFiles([]);
    setIsThinking(true);

    if (isLiveActive && wsRef.current?.readyState === WebSocket.OPEN && (!userMessage.files || userMessage.files.length === 0)) {
      wsRef.current.send(JSON.stringify({ text: displayText }));
      setIsThinking(false);
      return;
    }

    try {
      const history = messages.map(m => ({ 
        role: m.role, 
        text: m.text,
        files: m.files,
        file: m.file 
      }));

      const requestPayload = {
        message: userMessage.text,
        history,
        useThinking: useThinkingModel,
        useSearch: useSearch || activeCapability === 'web_research' || activeCapability === 'deep_research',
        mode: activeCapability !== 'auto' ? activeCapability : undefined,
        filesData: userMessage.files,
        fileData: userMessage.file,
        memory: memoryRef.current,
        userData: userDataRef.current ? {
          level: userDataRef.current.level,
          rank: userDataRef.current.rank,
          stats: userDataRef.current.stats
        } : undefined,
        missions: missionsRef.current,
        notifications: notificationsRef.current,
        notes: notesRef.current,
        canvasData: canvasDataRef.current,
        routine: routineRef.current ? routineRef.current.timeline : [],
        localTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', timeZoneName: 'short' }),
        currentDate: new Date().toLocaleDateString(),
        dayOfWeek: new Date().toLocaleDateString('en-US', { weekday: 'long' })
      };

      // Add streaming placeholder model message so response begins rendering instantly
      setMessages(prev => [...prev, { role: 'model', text: '', isLiveStream: true }]);

      let streamedText = '';
      let functionCallsData: any[] = [];
      let searchSourcesData: any[] = [];
      let searchQueriesData: any[] = [];
      let streamSucceeded = false;
      let lastSpokenIndex = 0;

      try {
        const streamResponse = await fetch('/api/chat-stream', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(requestPayload)
        });

        if (streamResponse.ok && streamResponse.body) {
          const reader = streamResponse.body.getReader();
          const decoder = new TextDecoder();
          let buffer = '';

          while (true) {
            const { value, done } = await reader.read();
            if (done) break;
            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split('\n');
            buffer = lines.pop() || '';
            for (const line of lines) {
              const trimmed = line.trim();
              if (!trimmed || !trimmed.startsWith('data: ')) continue;
              const jsonStr = trimmed.slice(6);
              try {
                const parsed = JSON.parse(jsonStr);
                if (parsed.type === 'delta' && parsed.text) {
                  streamedText += parsed.text;
                  setMessages(prev => {
                    const copy = [...prev];
                    const last = copy[copy.length - 1];
                    if (last && last.role === 'model' && last.isLiveStream) {
                      last.text = streamedText;
                    }
                    return copy;
                  });

                  if (voiceOutputMode === 'write-and-speak') {
                    const newText = streamedText.substring(lastSpokenIndex);
                    const match = newText.match(/([.?!:\n])(\s|$)/);
                    if (match && match.index !== undefined) {
                      const sentenceLength = match.index + 1;
                      const sentence = newText.substring(0, sentenceLength);
                      if (sentence.trim().length > 0) {
                        speakWithTTS(sentence, false);
                      }
                      lastSpokenIndex += sentenceLength;
                    }
                  }
                } else if (parsed.type === 'done') {
                  functionCallsData = parsed.functionCalls || [];
                  searchSourcesData = parsed.sources || [];
                  searchQueriesData = parsed.searchQueries || [];
                  streamSucceeded = true;
                } else if (parsed.type === 'error') {
                  throw new Error(parsed.error);
                }
              } catch (pe) {
                // ignore chunk parse issues
              }
            }
          }
          if (streamedText || functionCallsData.length > 0) {
            streamSucceeded = true;
          }
        }
      } catch (streamErr) {
        console.warn("Stream failed, falling back to buffered chat API:", streamErr);
      }

      // Fallback to standard /api/chat if streaming was unavailable or empty
      let data: any = null;
      if (!streamSucceeded) {
        const response = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(requestPayload)
        });
        
        const contentType = response.headers.get('content-type');
        if (!contentType || !contentType.includes('application/json')) {
          const text = await response.text();
          throw new Error(`Server returned unexpected response (${response.status}): ${text.substring(0, 100)}`);
        }
        
        data = await response.json();
        if (data.error) throw new Error(data.error);
        streamedText = data.text || '';
        functionCallsData = data.functionCalls || [];
        searchSourcesData = data.sources || [];
        searchQueriesData = data.searchQueries || [];
      }

      const createdMissionsList: { mission: any, date: string }[] = [];
      const actionsExecuted: string[] = [];

      if (functionCallsData && functionCallsData.length > 0) {
        for (const call of functionCallsData) {
          if (call.name === 'write_to_canvas') {
            setIsCanvasOpen(true);
            const title = call.args.title || 'Voice Written Document';
            const content = call.args.content || '';
            setCanvasContent(content);
            setCanvasTitle(title);
            updateCanvasContent(content, title);
            saveCanvasToNotes(title, content);
            actionsExecuted.push('SYNCED_TO_CANVAS');
            addMessage('alert', `Wrote & Synced to Notes: ${title}`);
          }
          if (call.name === 'clear_canvas') {
            setCanvasContent('');
            actionsExecuted.push('CANVAS_CLEARED');
            addMessage('alert', `Canvas cleared`);
          }
          if (call.name === 'generate_pdf') {
            const pTitle = call.args.title || 'Generated PDF Document';
            const pContent = call.args.content || '';
            actionsExecuted.push('PDF_GENERATED');
            addMessage('alert', `PDF Document Generated: ${pTitle}`);
            if (streamedText && !streamedText.includes('```pdf')) {
              streamedText += `\n\n\`\`\`pdf-document\n# ${pTitle}\n${pContent}\n\`\`\`\n`;
            } else if (!streamedText) {
              streamedText = `\n\n\`\`\`pdf-document\n# ${pTitle}\n${pContent}\n\`\`\`\n`;
            }
          }
          if (call.name === 'play_audio') {
            playAmbience(call.args.track);
            actionsExecuted.push(`AUDIO: ${call.args.track}`);
            addMessage('alert', `Playing audio track: ${call.args.track}`);
          }
          if (call.name === 'configure_quiz') {
            setQuizConfig(call.args);
            actionsExecuted.push('QUIZ_CONFIGURED');
            addMessage('alert', `Opening Quiz Configuration...`);
          }
          if (call.name === 'start_quiz') {
            startQuiz(call.args);
            actionsExecuted.push(`QUIZ: ${call.args.title}`);
            addMessage('alert', `Started Quiz: ${call.args.title}`);
          }
          if (call.name === 'open_page') {
             if (call.args.page.toLowerCase().includes('canvas')) {
                setIsCanvasOpen(true);
                actionsExecuted.push('OPENED_CANVAS');
                addMessage('alert', 'Opened Text Canvas');
             }
            if (onNavigate) {
              const p = call.args.page.toLowerCase();
              if (p.includes('mission')) onNavigate('missions');
              else if (p.includes('stat')) onNavigate('stats');
              else if (p.includes('profile')) onNavigate('profile');
              else if (p.includes('memory') || p.includes('memorize')) onNavigate('memory');
              else if (p.includes('routine')) onNavigate('routine');
              else if (p.includes('quiz') || p.includes('practice') || p.includes('mcq')) onNavigate('quiz_hub');
              else if (p.includes('mistake') || p.includes('error')) onNavigate('mistakes');
              else if (p.includes('radar') || p.includes('mastery')) onNavigate('mastery');
              else onNavigate('home');
              actionsExecuted.push(`NAV: ${call.args.page}`);
              addMessage('alert', `Navigating to ${call.args.page}`);
            }
          }
          if (call.name === 'delete_mission') {
            const m = missionsRef.current.find(x => x.title.toLowerCase().includes(call.args.title.toLowerCase()));
            if (m) {
              deleteMission(m.id);
              actionsExecuted.push(`DELETED: ${m.title}`);
              addMessage('alert', `Deleted mission: ${m.title}`);
            } else {
              addMessage('warning', `Mission not found: ${call.args.title}`);
            }
          }
          if (call.name === 'complete_mission') {
            const m = missionsRef.current.find(x => x.title.toLowerCase().includes(call.args.title.toLowerCase()));
            if (m) {
              completeMission(m.id);
              actionsExecuted.push(`COMPLETED: ${m.title}`);
              addMessage('alert', `Completed mission: ${m.title}`);
            } else {
              addMessage('warning', `Mission not found: ${call.args.title}`);
            }
          }
          if (call.name === 'create_mission') {
            const args = call.args;
            const rankVal = (args.rank || 'B').toUpperCase();
            const difficulty = (rankVal === 'S' || rankVal === 'A') ? 'Hard' : (rankVal === 'B' || rankVal === 'C') ? 'Medium' : 'Easy';
            
            let missionDate = new Date(new Date().getTime() - new Date().getTimezoneOffset() * 60000).toISOString().split('T')[0];
            if (args.date && /^\d{4}-\d{2}-\d{2}$/.test(args.date)) {
              missionDate = args.date;
            } else if (args.dayOfWeek && args.dayOfWeek.toLowerCase() !== 'every day') {
              const daysOfWeek = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
              const targetDayIdx = daysOfWeek.findIndex(d => d === args.dayOfWeek.toLowerCase());
              if (targetDayIdx !== -1) {
                const today = new Date();
                let diff = targetDayIdx - today.getDay();
                if (diff < 0) diff += 7;
                const targetD = new Date();
                targetD.setDate(today.getDate() + diff);
                missionDate = new Date(targetD.getTime() - targetD.getTimezoneOffset() * 60000).toISOString().split('T')[0];
              }
            }

            const generatedMission: any = {
                title: args.title || 'New Mission',
                description: args.description || '',
                difficulty,
                category: args.category || 'Routine',
                exp: args.xpReward || 50,
                gold: 25,
                ...(args.time ? { startTime: String(args.time) } : {})
            };
            createdMissionsList.push({ mission: generatedMission, date: missionDate });
          }
          if (call.name === 'save_memory') {
            const args = call.args;
            addMemory(args.title || "Routine & Rule Memory", args.content || "", "player");
            actionsExecuted.push(`MEMORIZED: ${args.title || 'Info'}`);
            addMessage('alert', `Saved "${args.title || 'Information'}" to Memory Bank`);
          }
          if (call.name === 'delete_memory') {
            deleteMemory(call.args.title);
            actionsExecuted.push(`FORGOTTEN: ${call.args.title}`);
            addMessage('alert', `Removed "${call.args.title}" from Memory Bank`);
          }
          if (call.name === 'save_note') {
            const args = call.args;
            addNote(args.title || 'System Note', args.content || '', args.diagram, 'system');
            actionsExecuted.push(`SAVED_NOTE: ${args.title || 'Note'}`);
            addMessage('alert', `Saved note to library: ${args.title || 'System Note'}`);
          }
          if (call.name === 'update_interests') {
            updateInterests(call.args.interests || []);
            actionsExecuted.push(`INTERESTS_UPDATED`);
            addMessage('alert', `Updated Daily News Interests: ${(call.args.interests || []).join(', ')}`);
          }
          if (call.name === 'mark_notification_read') {
            const notifId = call.args.id;
            if (notifId === 'all') {
              notificationsRef.current.forEach(n => markNotificationRead(n.id));
              addMessage('alert', `Marked all notifications as read`);
            } else {
              markNotificationRead(notifId);
              addMessage('alert', `Marked notification as read`);
            }
          }
          if (call.name === 'clear_notifications') {
            clearAllNotifications();
            addMessage('alert', `Cleared notifications history`);
          }
          if (call.name === 'trigger_news_sync') {
            triggerNewsSync(true);
            addMessage('alert', `Synchronizing daily news & intel...`);
          }
          if (call.name === 'allocate_stat') {
            allocateStat(call.args.stat);
            actionsExecuted.push(`STAT: ${call.args.stat}`);
            addMessage('alert', `Allocated stat point to ${call.args.stat}`);
          }
          if (call.name === 'start_mission') {
            const m = missionsRef.current.find(x => x.title.toLowerCase().includes(call.args.title.toLowerCase()));
            if (m) {
              startMission(m.id);
              actionsExecuted.push(`TIMER: ${m.title}`);
              addMessage('alert', `Started mission timer: ${m.title}`);
            }
          }
          if (call.name === 'update_mission') {
            const m = missionsRef.current.find(x => x.title.toLowerCase().includes(call.args.title.toLowerCase()));
            if (m) {
              updateMission(m.id, {
                progress: call.args.progress,
                timeSpent: call.args.timeSpent,
                aiTips: call.args.aiTips
              });
              addMessage('alert', `Updated mission progress: ${m.title}`);
            }
          }
          if (call.name === 'generate_image') {
            try {
              const imgRes = await fetch('/api/generate-image', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  prompt: call.args.prompt,
                  title: call.args.title,
                  aspectRatio: call.args.aspectRatio || '1:1',
                  style: call.args.style || 'realistic',
                  subject: call.args.subject || 'General'
                })
              });
              const imgData = await imgRes.json();
              if (imgData.success && imgData.imageUrl) {
                const imgMsg = {
                  role: 'model' as const,
                  text: `Rendered visual illustration for **${call.args.title || call.args.prompt}**:`,
                  imageUrl: imgData.imageUrl,
                  imageMeta: {
                    title: imgData.title || call.args.title || call.args.prompt,
                    model: imgData.model,
                    prompt: call.args.prompt
                  },
                  actions: ['VISUAL_ASSET_GENERATED']
                };
                setMessages(prev => [...prev, imgMsg]);
                const chatObj = {
                  id: Date.now() + Math.floor(Math.random() * 1000),
                  sender: 'ai' as const,
                  text: imgMsg.text,
                  imageUrl: imgData.imageUrl,
                  imageMeta: imgMsg.imageMeta,
                  actions: imgMsg.actions
                };
                addChatMessage(chatObj);
                if (activeSessionIdRef.current) {
                  addChatMessageToSession(activeSessionIdRef.current, chatObj);
                }
                actionsExecuted.push(`GENERATED_IMAGE: ${call.args.title || 'Visual'}`);
                addMessage('alert', `Generated Visual: ${call.args.title || 'Scientific Diagram'}`);
              }
            } catch (imgErr) {
              console.warn('generate_image tool execution failed in non-streaming:', imgErr);
            }
          }
          if (call.name === 'generate_pdf') {
            try {
              const title = call.args.title || 'Generated_Document';
              const content = call.args.content || '';
              
              // We create a temporary hidden container to render the content and export it using jsPDF / html2canvas via exportNotebookElementToPDF
              const tempContainer = document.createElement('div');
              tempContainer.style.position = 'absolute';
              tempContainer.style.left = '-9999px';
              tempContainer.style.top = '-9999px';
              tempContainer.style.width = '800px';
              tempContainer.style.padding = '40px';
              tempContainer.style.backgroundColor = '#ffffff';
              tempContainer.style.color = '#000000';
              tempContainer.style.fontFamily = 'sans-serif';
              tempContainer.setAttribute('data-notebook-export', 'true');
              
              // Use simple HTML rendering for the markdown-like content
              const renderedHtml = content
                .replace(/## (.*)/g, '<h2 style="margin-bottom:12px;font-size:24px;font-weight:bold;">$1</h2>')
                .replace(/# (.*)/g, '<h1 style="margin-bottom:16px;font-size:32px;font-weight:bold;">$1</h1>')
                .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                .replace(/\n/g, '<br/>');
                
              tempContainer.innerHTML = `
                <div style="margin-bottom: 24px; text-align: center; border-bottom: 2px solid #eee; padding-bottom: 16px;">
                  <h1 style="font-size: 28px; font-weight: bold; margin: 0;">${title}</h1>
                </div>
                <div style="font-size: 16px; line-height: 1.6;">${renderedHtml}</div>
              `;
              
              document.body.appendChild(tempContainer);
              
              // Dynamically import the export utility
              const { exportNotebookElementToPDF } = await import('../utils/pdfExport');
              
              addMessage('alert', `Generating PDF: ${title}...`);
              
              await exportNotebookElementToPDF(tempContainer, {
                filename: title.replace(/[^a-zA-Z0-9_-]/g, '_'),
                theme: 'auto'
              });
              
              document.body.removeChild(tempContainer);
              
              actionsExecuted.push(`GENERATED_PDF: ${title}`);
              addMessage('alert', `PDF Downloaded: ${title}`);
              
              const pdfMsg = {
                role: 'model' as const,
                text: `I have generated and downloaded the PDF document: **${title}**`,
                actions: ['PDF_DOWNLOADED']
              };
              setMessages(prev => [...prev, pdfMsg]);
              const chatObj = {
                id: Date.now() + Math.floor(Math.random() * 1000),
                sender: 'ai' as const,
                text: pdfMsg.text,
                actions: pdfMsg.actions
              };
              addChatMessage(chatObj);
              if (activeSessionIdRef.current) {
                addChatMessageToSession(activeSessionIdRef.current, chatObj);
              }
              
            } catch (err) {
              console.error('PDF generation error:', err);
              addMessage('warning', 'Failed to generate PDF document');
            }
          }
        }
      }

      if (createdMissionsList.length > 0) {
        const byDate: Record<string, any[]> = {};
        for (const item of createdMissionsList) {
          if (!byDate[item.date]) byDate[item.date] = [];
          byDate[item.date].push(item.mission);
        }
        for (const [d, mList] of Object.entries(byDate)) {
          addGeneratedMissions(mList, d);
        }
        actionsExecuted.push(`CREATED_MISSIONS: ${createdMissionsList.length}`);
        addMessage('alert', `Created ${createdMissionsList.length} Mission(s)`);
      }

      let flashcardsData = undefined;
      let stepByStepData = undefined;
      let cheatsheetData = undefined;
      let focusTimerData = undefined;

      if (functionCallsData && functionCallsData.length > 0) {
        const flashcardCall = functionCallsData.find((c: any) => c.name === 'generate_flashcards');
        if (flashcardCall) {
          flashcardsData = flashcardCall.args;
          actionsExecuted.push(`FLASHCARDS: ${flashcardCall.args.deckTitle || 'DECK'}`);
        }

        const stepCall = functionCallsData.find((c: any) => c.name === 'solve_step_by_step');
        if (stepCall) {
          stepByStepData = stepCall.args;
          actionsExecuted.push('SOLVER: STEP_BY_STEP');
        }

        const cheatCall = functionCallsData.find((c: any) => c.name === 'create_exam_cheatsheet');
        if (cheatCall) {
          cheatsheetData = cheatCall.args;
          actionsExecuted.push(`CHEATSHEET: ${cheatCall.args.topic || 'REVISION'}`);
        }

        const timerCall = functionCallsData.find((c: any) => c.name === 'start_focus_timer');
        if (timerCall) {
          focusTimerData = timerCall.args;
          actionsExecuted.push(`FOCUS_SPRINT: ${timerCall.args.durationMinutes || 25}m`);
        }
      }

      let finalModelText = streamedText;
      if (!finalModelText) {
        const writeCall = functionCallsData?.find((c: any) => c.name === 'write_to_canvas' || c.name === 'save_note');
        if (writeCall) {
          finalModelText = `## ${writeCall.args.title || 'Written Document'}\n\n${writeCall.args.content || ''}`;
        } else if (createdMissionsList.length > 0) {
          finalModelText = `I have processed your document and added ${createdMissionsList.length} mission(s) to your schedule:\n` +
            createdMissionsList.map(m => `• **${m.mission.title}**${m.mission.startTime ? ` (${m.mission.startTime})` : ''}: ${m.mission.description || 'Routine activity'}`).join('\n');
        } else if (flashcardsData) {
          finalModelText = `## 🗂️ ${flashcardsData.deckTitle || 'Flashcards Deck'}\n\nGenerated **${flashcardsData.cards?.length || 0} active-recall cards** for ${flashcardsData.subject || 'study'}.`;
        } else if (stepByStepData) {
          finalModelText = `## 🧮 Step-by-Step Solution\n\n**Problem:** ${stepByStepData.problemStatement}\n**Final Answer:** \`${stepByStepData.finalAnswer}\``;
        } else if (cheatsheetData) {
          finalModelText = `## 📋 High-Yield Exam Cheat-Sheet: ${cheatsheetData.topic}\n\nSubject: **${cheatsheetData.subject}** | Target Exam: **${cheatsheetData.targetExam || 'General'}**`;
        } else if (functionCallsData && functionCallsData.length > 0) {
          finalModelText = `Executed system actions: ${functionCallsData.map((c: any) => c.name).join(', ')}`;
        }
      }

      finalModelText = sanitizeAIText(finalModelText || '');

      const aiMsg: Message = { 
        role: 'model', 
        text: finalModelText, 
        actions: actionsExecuted,
        isLiveStream: false,
        flashcards: flashcardsData,
        stepByStep: stepByStepData,
        cheatsheet: cheatsheetData,
        focusTimer: focusTimerData,
        sources: searchSourcesData || [],
        searchQueries: searchQueriesData || []
      };
      const aiChatObj = {
        id: Date.now(),
        sender: 'ai' as const,
        text: finalModelText,
        flashcards: flashcardsData,
        stepByStep: stepByStepData,
        cheatsheet: cheatsheetData,
        focusTimer: focusTimerData,
        actions: actionsExecuted
      };
      addChatMessage(aiChatObj);
      if (currentSessionId) {
        addChatMessageToSession(currentSessionId, aiChatObj);
      }
      setMessages(prev => {
        const copy = [...prev];
        if (copy.length > 0 && copy[copy.length - 1].role === 'model' && copy[copy.length - 1].isLiveStream) {
          copy[copy.length - 1] = aiMsg;
          return copy;
        } else {
          return [...copy, aiMsg];
        }
      });
      if (finalModelText) {
        if (voiceOutputMode === 'write-then-speak') {
          speakWithTTS(finalModelText);
        } else if (voiceOutputMode === 'write-and-speak' && streamSucceeded) {
          const remaining = finalModelText.substring(lastSpokenIndex);
          if (remaining.trim().length > 0) {
            speakWithTTS(remaining, false);
          }
        }
      }

    } catch (e: any) {
      addMessage('warning', 'System response failed: ' + e.message);
      setMessages(prev => {
        const copy = prev.filter(m => !m.isLiveStream || m.text);
        return [...copy, { role: 'model', text: `⚠️ System failed to process request: ${e.message}` }];
      });
    } finally {
      setIsThinking(false);
    }
  };

  // Auto-send initial prompt if provided via navigation
  useEffect(() => {
    if (initialPrompt && initialPrompt !== initialHandledRef.current) {
      initialHandledRef.current = initialPrompt;
      const timer = setTimeout(() => {
        sendMessageWithParam(initialPrompt);
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [initialPrompt]);

  const currentCapMeta = AI_CAPABILITIES.find(c => c.id === activeCapability);

  const memoizedMessages = useMemo(() => {
    return messages.map((msg, i) => (
      <motion.div 
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        key={i} 
        className="flex justify-start w-full group"
      >
        <div className="w-full text-left">
          <div className="flex flex-col gap-1 w-full">
            <span className={`shrink-0 font-bold uppercase text-xs font-mono ${msg.role === 'user' ? 'text-[#00D9FF]' : 'text-[#A78BFA]'}`}>
              [{msg.role === 'user' ? 'OPERATIVE // DIRECTIVE' : 'AI OMNI TUTOR // RESPONSE'}]
            </span>
            <div className="text-[#F1F5F9] font-sans leading-relaxed text-sm overflow-hidden">
              {msg.role === 'user' ? (
                <div className="whitespace-pre-wrap text-[#D7E2EE] font-mono bg-[#0E151E] p-3 rounded-xs border border-[rgba(0,217,255,0.25)] shadow-[0_0_15px_rgba(0,0,0,0.5)]">{msg.text}</div>
              ) : (
                <div className="font-sans">
                  {msg.isLiveStream ? (
                    <div className="flex items-center">
                      <StudySheetRenderer content={msg.text} theme="dark" colorScheme={answerColorTheme} />
                      <span className="inline-block w-2 h-4 bg-[#00D9FF] animate-pulse ml-1 align-middle" />
                    </div>
                  ) : (
                    <StudySheetRenderer content={msg.text} theme="dark" colorScheme={answerColorTheme} />
                  )}
                </div>
              )}
              
              {msg.files && msg.files.length > 0 && (
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  {msg.files.map((file, idx) => (
                    <div key={idx} className="inline-flex items-center gap-2 p-2 rounded-xs bg-[#0E151E] border border-[rgba(0,217,255,0.25)] shadow-[0_0_10px_rgba(0,217,255,0.05)] max-w-[200px]">
                      {file.mimeType.startsWith('image/') ? (
                          <img src={file.data} alt="Upload" className="w-8 h-8 object-cover rounded-xs" />
                      ) : (
                          <FileText className="w-6 h-6 text-[#00D9FF] shrink-0" />
                      )}
                      <div className="truncate text-xs text-[#D7E2EE] font-mono">{file.name}</div>
                    </div>
                  ))}
                </div>
              )}
              {msg.file && (!msg.files || msg.files.length === 0) && (
                <div className="mt-2 inline-flex items-center gap-2 p-2 rounded-xs bg-[#0E151E] border border-[rgba(0,217,255,0.25)] shadow-[0_0_10px_rgba(0,217,255,0.05)] max-w-[200px]">
                   {msg.file.mimeType.startsWith('image/') ? (
                      <img src={msg.file.data} alt="Upload" className="w-8 h-8 object-cover rounded-xs" />
                   ) : (
                      <FileText className="w-6 h-6 text-[#00D9FF] shrink-0" />
                   )}
                   <div className="truncate text-xs text-[#D7E2EE] font-mono">{msg.file.name}</div>
                </div>
              )}
            </div>

            {/* Model message action toolbar */}
            {msg.role === 'model' && msg.text && (
              <div className="mt-2 pt-2 border-t border-[rgba(0,217,255,0.18)] flex flex-wrap items-center gap-1.5 opacity-80 group-hover:opacity-100 transition-opacity font-mono">
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(msg.text);
                    setCopiedIndex(i);
                    playSound('complete');
                    addMessage('alert', 'Copied text to clipboard');
                    setTimeout(() => setCopiedIndex(null), 2000);
                  }}
                  className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 bg-[#0E151E] hover:bg-[#07090E] text-[#8292A6] hover:text-[#00D9FF] rounded-xs border border-[rgba(0,217,255,0.2)] transition-colors uppercase"
                  title="Copy text"
                >
                  {copiedIndex === i ? (
                    <>
                      <Check className="w-2.5 h-2.5 text-emerald-400" />
                      <span className="text-emerald-400 font-bold">COPIED</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-2.5 h-2.5" />
                      <span>COPY</span>
                    </>
                  )}
                </button>

                <button
                  onClick={() => {
                    setIsCanvasOpen(true);
                    setCanvasContent(msg.text);
                    setCanvasTitle('Voice Generated Document');
                    updateCanvasContent(msg.text, 'Voice Generated Document');
                    saveCanvasToNotes('Voice Generated Document', msg.text);
                    playSound('complete');
                    addMessage('alert', 'Loaded in Text Canvas');
                  }}
                  className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 bg-[#0E151E] hover:bg-[#07090E] text-[#00D9FF] rounded-xs border border-[rgba(0,217,255,0.25)] transition-colors uppercase"
                  title="Open this written text in the Text Canvas"
                >
                  <Edit3 className="w-2.5 h-2.5" />
                  <span>OPEN IN CANVAS</span>
                </button>

                <button
                  onClick={async () => {
                    playSound('complete');
                    await addNote(
                      'Voice Generated Study Note',
                      msg.text,
                      msg.diagram ? JSON.stringify(msg.diagram) : undefined,
                      'system'
                    );
                    addMessage('alert', 'Saved note to Knowledge Archive');
                  }}
                  className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 bg-[#0E151E] hover:bg-[#07090E] text-[#00D9FF] rounded-xs border border-[rgba(0,217,255,0.25)] transition-colors uppercase"
                  title="Save this note to Notes Library"
                >
                  <Save className="w-2.5 h-2.5" />
                  <span>SAVE TO NOTES</span>
                </button>

                <button
                  onClick={() => speakWithTTS(msg.text)}
                  className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 bg-[#0E151E] hover:bg-[#07090E] text-[#8292A6] hover:text-[#00D9FF] rounded-xs border border-[rgba(0,217,255,0.2)] transition-colors uppercase"
                  title="Read aloud"
                >
                  <Volume2 className="w-2.5 h-2.5" />
                  <span>SPEAK</span>
                </button>
              </div>
            )}

        {msg.sources && msg.sources.length > 0 && (
          <div className="mt-2 pt-2 border-t border-[rgba(0,217,255,0.18)] space-y-1.5 font-mono">
            <div className="text-[10px] font-bold tracking-wider text-[#00D9FF] uppercase">
              {`> EXTERNAL_DATA_LINKED (${msg.sources.length})`}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {msg.sources.map((src, sIdx) => (
                <a
                  key={sIdx}
                  href={src.uri}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#0E151E] hover:bg-[#07090E] border border-[rgba(0,217,255,0.25)] hover:border-[rgba(0,217,255,0.5)] text-[#00D9FF] text-[10px] transition-all max-w-full truncate rounded-xs shadow-[0_0_8px_rgba(0,217,255,0.05)]"
                  title={src.uri}
                >
                  <span className="truncate max-w-[200px]">{src.title}</span>
                  <ExternalLink className="w-2.5 h-2.5 opacity-70" />
                </a>
              ))}
            </div>
          </div>
        )}
        
        {msg.text?.startsWith('⚠️ System failed') && (
          <button
            onClick={() => {
              const userMsgs = messages.slice(0, i).filter(m => m.role === 'user');
              const lastUserMsg = userMsgs[userMsgs.length - 1];
              if (lastUserMsg?.text) {
                sendMessageWithParam(lastUserMsg.text);
              }
            }}
            className="mt-2 inline-flex items-center gap-1.5 px-2 py-1 bg-orange-500/10 text-orange-400 border border-orange-500/30 text-xs hover:bg-orange-500/20 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> RETRY_PROC
          </button>
        )}
        
        {/* Flashcard Deck */}
        {msg.flashcards && (
          <div className="mt-4 border-t border-indigo-200 pt-3 font-sans">
            <FlashcardDeck 
              data={msg.flashcards} 
              onSaveToMemory={(title, content) => {
                addMemory(title, content, 'player');
                addMessage('alert', `Saved Flashcard summary to Memory Bank`);
              }} 
            />
          </div>
        )}

        {/* Step-by-Step Solver */}
        {msg.stepByStep && (
          <div className="mt-4 border-t border-sky-200 pt-3 font-sans">
            <StepByStepSolver data={msg.stepByStep} />
          </div>
        )}

        {/* Exam Cheatsheet */}
        {msg.cheatsheet && (
          <div className="mt-4 border-t border-amber-200 pt-3 font-sans">
            <ExamCheatsheet data={msg.cheatsheet} />
          </div>
        )}

        {/* Focus Timer */}
        {msg.focusTimer && (
          <div className="mt-4 border-t border-emerald-200 pt-3 font-sans">
            <FocusSprintTimer 
              durationMinutes={msg.focusTimer.durationMinutes} 
              goal={msg.focusTimer.goal} 
              subject={msg.focusTimer.subject} 
            />
          </div>
        )}

        {/* Diagram Renderer */}
        {msg.diagram && (
          <div className="mt-4 w-full font-sans">
            <ChatDiagramRenderer data={msg.diagram} />
          </div>
        )}
        
        {/* Physics Simulation Controller */}
        {msg.diagram && typeof msg.diagram.type === 'string' && msg.diagram.type === 'interactive_physics_controller' && (
           <div className="mt-4 w-full font-sans">
              <InteractivePhysicsSimulationController type={msg.diagram.metadata?.simType || 'optics_lens'} />
           </div>
        )}

        {/* Visual Asset / Diagram Illustration */}
        {msg.imageUrl && (
          <div className="mt-4 w-full rounded-sm bg-[#0B1018] border border-[rgba(0,217,255,0.2)] overflow-hidden p-3 font-mono shadow-[0_0_20px_rgba(0,217,255,0.05)]">
            <div className="flex items-center justify-between pb-2 border-b border-[rgba(0,217,255,0.15)] px-1">
              <div className="flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5 text-[#00D9FF]" />
                <span className="text-xs font-bold text-[#D7E2EE] uppercase tracking-wider">
                  {msg.imageMeta?.title || 'Academic Visual Asset'}
                </span>
              </div>
              {msg.imageMeta?.model && (
                <span className="text-[10px] px-2 py-0.5 rounded-xs bg-[#0E151E] border border-[rgba(0,217,255,0.25)] text-[#00D9FF] font-bold uppercase">
                  {msg.imageMeta.model}
                </span>
              )}
            </div>
            <div className="mt-2.5 relative rounded-sm overflow-hidden bg-[#07090E] border border-[rgba(0,217,255,0.25)] p-1 flex items-center justify-center">
              <img 
                src={msg.imageUrl} 
                alt={msg.imageMeta?.title || 'Visual illustration'} 
                className="max-h-80 w-auto object-contain rounded-xs"
              />
            </div>
            <div className="mt-2.5 flex items-center justify-end gap-2 px-1">
              <button
                type="button"
                onClick={() => {
                  addNote(msg.imageMeta?.title || 'Visual Asset', msg.text || 'Educational visual asset', msg.imageUrl, 'system');
                  addMessage('alert', 'Saved Visual Asset to Notes');
                }}
                className="px-2.5 py-1 text-xs font-bold rounded-xs bg-[#0E151E] hover:bg-[#07090E] text-[#00D9FF] border border-[rgba(0,217,255,0.25)] flex items-center gap-1 transition-colors uppercase"
              >
                <Save className="w-3.5 h-3.5" />
                <span>SAVE TO NOTES</span>
              </button>
              <a
                href={msg.imageUrl}
                download={`academic-visual-${Date.now()}.${msg.imageUrl.startsWith('data:image/svg') ? 'svg' : 'png'}`}
                className="px-2.5 py-1 text-xs font-bold rounded-xs bg-[#0E151E] hover:bg-[#07090E] text-[#8292A6] hover:text-[#00D9FF] border border-[rgba(0,217,255,0.2)] flex items-center gap-1 transition-colors uppercase"
              >
                <Download className="w-3.5 h-3.5" />
                <span>DOWNLOAD</span>
              </a>
            </div>
          </div>
        )}

        {/* Actions Executed */}
        {msg.actions && msg.actions.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2 font-mono">
            {msg.actions.map((act, idx) => (
              <div key={idx} className="inline-flex items-center gap-1.5 px-2 py-1 bg-[#0E151E] border border-[rgba(0,217,255,0.25)] text-[#00D9FF] rounded-xs text-[10px] uppercase font-bold tracking-wider shadow-[0_0_8px_rgba(0,217,255,0.05)]">
                <CheckCircle2 className="w-3 h-3 text-[#00D9FF]" />
                {act}
              </div>
            ))}
          </div>
        )}
          </div>
        </div>
      </motion.div>
    ));
  }, [messages, copiedIndex]);

  return (
    <>
      <div className={isVisible ? "flex flex-col lg:flex-row h-full w-full bg-[#07090E] text-[#D7E2EE] font-mono overflow-hidden" : "hidden"}>
        <div className={`flex-1 flex flex-col overflow-hidden relative ${isCanvasOpen ? 'hidden lg:flex lg:w-1/2 xl:w-5/12 border-r border-[rgba(0,217,255,0.18)]' : 'flex w-full'}`}>
          
          {/* 1. Compact Top Header & Controls */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-[rgba(0,217,255,0.18)] bg-[#0B1018]/95 backdrop-blur-xl shrink-0 relative z-20">
            {/* Left: Title & Status */}
            <div className="flex items-center gap-2">
              {onBack && (
                <button onClick={onBack} className="p-1.5 hover:bg-[#0E151E] rounded-sm transition-colors text-[#8292A6] hover:text-[#00D9FF] shrink-0">
                  <ChevronLeft className="w-5 h-5" />
                </button>
              )}
              <div className="flex flex-col hidden sm:flex">
                <span className="font-mono uppercase tracking-widest text-xs font-bold text-[#D7E2EE]">Omni Terminal</span>
                <span className={`text-[9px] font-mono uppercase tracking-wider ${isLiveActive ? 'text-[#00D9FF]' : 'text-[#8292A6]'}`}>
                  {isLiveActive ? (isSpeaking ? 'TRANSMITTING' : (isMicMuted ? 'MUTED' : 'LISTENING')) : 'STANDBY'}
                </span>
              </div>
            </div>

            {/* Center: Futuristic Quantum Audio Matrix HUD */}
            <div 
              onClick={() => {
                if (isLiveActive) {
                  playSound('click');
                  setIsMicMuted(!isMicMuted);
                } else {
                  playSound('click');
                  toggleLiveAPI();
                }
              }}
              className={`flex items-center gap-1.5 sm:gap-2 px-2 py-1 rounded-xs bg-[#07090E] border transition-all cursor-pointer select-none group shadow-xs shrink-0 ${
                isLiveActive 
                  ? (isSpeaking ? 'border-[rgba(168,85,247,0.4)] shadow-[0_0_12px_rgba(168,85,247,0.15)]' : (isMicMuted ? 'border-amber-500/40 shadow-[0_0_12px_rgba(245,158,11,0.1)]' : 'border-[#00D9FF]/40 shadow-[0_0_12px_rgba(0,217,255,0.15)]'))
                  : 'border-[rgba(0,217,255,0.18)] hover:border-[rgba(0,217,255,0.35)]'
              }`}
              title={isLiveActive ? (isMicMuted ? "Mic Muted - Tap to Unmute" : "Live Audio Active - Tap to Mute") : "Tap to activate Live AI Audio"}
            >
              <div className="relative w-18 sm:w-28 h-6 sm:h-7 flex items-center justify-center overflow-hidden">
                <canvas ref={canvasRef} className="w-full h-full block" />
              </div>
              <div className="hidden md:flex flex-col text-[8px] font-mono leading-tight border-l border-[rgba(0,217,255,0.15)] pl-1.5">
                <span className="text-[#00D9FF] font-bold tracking-wider flex items-center gap-1">
                  <Activity className="w-2.5 h-2.5" />
                  <span>CORE // RX</span>
                </span>
                <span className={isLiveActive ? (isSpeaking ? 'text-[#C084FC]' : (isMicMuted ? 'text-amber-400 font-bold' : 'text-[#38BDF8]')) : 'text-[#536174]'}>
                  {isLiveActive ? (isSpeaking ? 'TRANSMITTING' : (isMicMuted ? 'MUTED' : 'LISTENING')) : 'STANDBY'}
                </span>
              </div>
            </div>

            {/* Right: Compact Action Array */}
            <div className="flex items-center gap-1 bg-[#0E151E] rounded-sm p-1 border border-[rgba(0,217,255,0.25)] shadow-sm shrink-0">
              {/* Chat History */}
              <button 
                onClick={() => { playSound('navigate'); onNavigate?.('chat_history'); }} 
                className="w-7 h-7 rounded-xs flex items-center justify-center text-[#8292A6] hover:text-[#00D9FF] hover:bg-[#0B1018] transition-colors"
                title="Chat History"
              >
                <Clock className="w-4 h-4" />
              </button>

              <div className="w-[1px] h-4 bg-[rgba(0,217,255,0.2)] mx-0.5"></div>

              {/* Notes / Canvas Toggle */}
              <button 
                onClick={() => {
                  const nextState = !isCanvasOpen;
                  setIsCanvasOpen(nextState);
                  setCanvasData(prev => ({ ...prev, isOpen: nextState }));
                }} 
                className={`w-7 h-7 rounded-xs flex items-center justify-center transition-all ${
                  isCanvasOpen 
                    ? 'bg-[#00D9FF] text-[#07090E] shadow-[0_0_8px_rgba(0,217,255,0.4)]' 
                    : 'text-[#8292A6] hover:text-[#00D9FF] hover:bg-[#0B1018]'
                }`}
                title={isCanvasOpen ? "Close Canvas View" : "Knowledge Canvas"}
              >
                <FileText className="w-4 h-4" />
              </button>

              {/* Vision Toggle */}
              <button
                onClick={() => { playSound('click'); toggleVision(); }}
                className={`w-7 h-7 rounded-xs flex justify-center items-center transition-all ${
                  isVisionActive 
                    ? 'bg-[#00D9FF] text-[#07090E] shadow-[0_0_8px_rgba(0,217,255,0.4)] animate-pulse' 
                    : 'text-[#8292A6] hover:bg-[#0B1018] hover:text-[#00D9FF]'
                }`}
                title="Toggle Vision"
              >
                {isVisionActive ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
              </button>

              {/* Live Text Toggle */}
              <button
                onClick={() => { playSound('click'); setIsLiveTextEnabled(!isLiveTextEnabled); }}
                className={`w-7 h-7 rounded-xs flex justify-center items-center transition-all ${
                  isLiveTextEnabled 
                    ? 'bg-[#00D9FF] text-[#07090E] shadow-[0_0_8px_rgba(0,217,255,0.4)]' 
                    : 'text-[#8292A6] hover:bg-[#0B1018] hover:text-[#00D9FF]'
                }`}
                title={isLiveTextEnabled ? "Hide Live Text" : "Show Live Text"}
              >
                <MessageSquareText className="w-4 h-4" />
              </button>

              {/* Color Scheme Switcher Button */}
              <button
                onClick={cycleAnswerColorTheme}
                className="px-2 py-1 h-7 rounded-xs flex items-center gap-1.5 bg-[#0E151E] hover:bg-[#07090E] border border-[rgba(0,217,255,0.3)] text-[#00D9FF] text-[10px] font-mono font-bold uppercase transition-all shrink-0 cursor-pointer"
                title={`Answer Color Theme: ${answerColorTheme.toUpperCase()} (Click to switch colors)`}
              >
                <Palette className="w-3.5 h-3.5 text-[#FBBF24]" />
                <span className="hidden sm:inline">COLOR:</span>
                <span className="text-[#00D9FF]">{answerColorTheme.toUpperCase()}</span>
              </button>

              {/* Mic Toggle */}
              <button
                onClick={() => { playSound('click'); setIsMicMuted(!isMicMuted); }}
                disabled={!isLiveActive}
                className={`w-7 h-7 rounded-xs flex justify-center items-center transition-all ${isLiveActive ? (isMicMuted ? 'bg-rose-950 text-rose-400 border border-rose-500/50' : 'text-[#8292A6] hover:bg-[#0B1018] hover:text-[#00D9FF]') : 'opacity-30 text-[#536174] cursor-not-allowed'}`}
                title="Mute Mic"
              >
                {isMicMuted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>

              {/* Main AI Toggle */}
              <button
                onClick={toggleLiveAPI}
                className={`w-8 h-8 rounded-xs flex justify-center items-center transition-all duration-300 ${
                  isLiveActive 
                    ? 'bg-[#00D9FF] text-[#07090E] shadow-[0_0_12px_rgba(0,217,255,0.4)]' 
                    : 'bg-[#0B1018] border border-[rgba(0,217,255,0.2)] text-[#8292A6] hover:border-[rgba(0,217,255,0.4)] hover:text-[#00D9FF]'
                }`}
                title="Start/Stop AI"
              >
                {isLiveActive ? <Bot className="w-4 h-4" /> : <MicOff className="w-4 h-4 text-[#536174]" />}
              </button>
            </div>
          </div>

          {/* 11 AI Capabilities Selector Row */}
          <div className="px-3 py-2 bg-[#0B1018] border-b border-[rgba(0,217,255,0.18)] flex items-center gap-1.5 overflow-x-auto hide-scrollbar shrink-0 z-10">
            <button
              onClick={() => {
                playSound('click');
                setIsCapabilityModalOpen(true);
              }}
              className="shrink-0 flex items-center gap-1.5 px-2.5 py-1 rounded-xs bg-[#0E151E] text-[#00D9FF] border border-[rgba(0,217,255,0.3)] text-[10px] font-bold tracking-wider uppercase hover:border-[#00D9FF] transition-all"
              title="Explore and configure all 11 AI Capabilities"
            >
              <SlidersHorizontal className="w-3 h-3 text-[#00D9FF]" />
              <span>11 ENGINES</span>
            </button>

            <div className="w-[1px] h-3.5 bg-[rgba(0,217,255,0.2)] shrink-0 mx-0.5" />

            <button
              onClick={() => {
                playSound('click');
                setActiveCapability('auto');
              }}
              className={`shrink-0 flex items-center gap-1 px-2.5 py-1 rounded-xs text-[10px] font-bold uppercase transition-all ${
                activeCapability === 'auto'
                  ? 'bg-[#00D9FF] text-[#07090E] shadow-[0_0_8px_rgba(0,217,255,0.3)]'
                  : 'bg-[#0E151E] text-[#8292A6] border border-[rgba(0,217,255,0.15)] hover:text-[#D7E2EE]'
              }`}
              title="Auto-detect capability from your prompt"
            >
              <Sparkles className="w-3 h-3" />
              <span>AUTO</span>
            </button>

            {AI_CAPABILITIES.map((cap) => {
              const Icon = cap.icon;
              const isActive = activeCapability === cap.id;
              return (
                <button
                  key={cap.id}
                  onClick={() => {
                    playSound('click');
                    setActiveCapability(isActive ? 'auto' : cap.id);
                  }}
                  className={`shrink-0 flex items-center gap-1.5 px-2.5 py-1 rounded-xs text-[10px] font-bold uppercase transition-all ${
                    isActive 
                      ? 'bg-[#0E151E] text-[#00D9FF] border border-[#00D9FF] shadow-[0_0_8px_rgba(0,217,255,0.2)]' 
                      : 'bg-[#07090E] text-[#8292A6] border border-[rgba(0,217,255,0.12)] hover:border-[rgba(0,217,255,0.3)] hover:text-[#D7E2EE]'
                  }`}
                  title={`${cap.title}: ${cap.description}`}
                >
                  <Icon className="w-3 h-3" />
                  <span>{cap.number}. {cap.shortTitle}</span>
                </button>
              );
            })}
          </div>

          {/* Active Specialized Mode Banner */}
          {currentCapMeta && activeCapability !== 'auto' && (
            <div className="px-3.5 py-1.5 bg-[#07090E] border-b border-[rgba(0,217,255,0.18)] flex items-center justify-between gap-2 text-xs shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <span className="px-2 py-0.5 rounded-xs text-[9px] font-bold uppercase bg-[#0E151E] text-[#00D9FF] border border-[rgba(0,217,255,0.3)]">
                  {currentCapMeta.number}. {currentCapMeta.badge}
                </span>
                <span className="text-[#8292A6] truncate font-medium hidden sm:inline text-[11px] font-sans">
                  {currentCapMeta.description}
                </span>
              </div>
              <button
                onClick={() => {
                  playSound('click');
                  setActiveCapability('auto');
                }}
                className="text-[10px] font-bold text-[#00D9FF] hover:underline shrink-0"
              >
                [ RESET AUTO ]
              </button>
            </div>
          )}
          
          {/* 2. Terminal Log & Vision PiP */}
          <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4 font-mono bg-transparent relative z-10">
            
            {/* Floating Vision PiP Panel */}
            <AnimatePresence>
              {isVisionActive && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9, y: -20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9, y: -20 }}
                  className="absolute top-4 right-4 w-40 sm:w-64 bg-[#0B1018] border border-[rgba(0,217,255,0.35)] rounded-sm shadow-[0_0_25px_rgba(0,217,255,0.12)] p-2 z-30 font-mono"
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-1.5">
                      <div className="w-1.5 h-1.5 rounded-full bg-[#00D9FF] shadow-[0_0_6px_#00D9FF] animate-pulse" />
                      <span className="text-[9px] font-bold tracking-widest text-[#00D9FF] uppercase">OPTIC FEED</span>
                    </div>
                    <div className="flex gap-1">
                      {['app', 'camera', 'screen'].map((mode) => (
                        <button
                          key={mode}
                          onClick={() => switchVisionMode(mode as any)}
                          className={`p-1 rounded-xs flex items-center justify-center transition-colors ${
                            visionMode === mode ? 'bg-[#00D9FF] text-[#07090E]' : 'text-[#8292A6] hover:text-[#00D9FF] hover:bg-[#0E151E]'
                          }`}
                          title={`Switch to ${mode}`}
                        >
                          {mode === 'app' && <Smartphone className="w-3 h-3" />}
                          {mode === 'camera' && <Camera className="w-3 h-3" />}
                          {mode === 'screen' && <Monitor className="w-3 h-3" />}
                        </button>
                      ))}
                    </div>
                  </div>
                  
                  {previewThumbnail ? (
                    <div className="w-full aspect-video rounded-sm bg-[#07090E] border border-[rgba(0,217,255,0.3)] overflow-hidden relative group">
                      <img src={previewThumbnail} alt="Vision" className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-[#00D9FF]/10 mix-blend-overlay"></div>
                      <div className="absolute left-0 right-0 h-[1px] bg-[#00D9FF] opacity-70 animate-scan" />
                      <div className="absolute top-1 left-1 w-1.5 h-1.5 border-t border-l border-[#00D9FF]" />
                      <div className="absolute top-1 right-1 w-1.5 h-1.5 border-t border-r border-[#00D9FF]" />
                      <div className="absolute bottom-1 left-1 w-1.5 h-1.5 border-b border-l border-[#00D9FF]" />
                      <div className="absolute bottom-1 right-1 w-1.5 h-1.5 border-b border-r border-[#00D9FF]" />
                      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/70 backdrop-blur-xs">
                         <span className="text-[9px] text-[#00D9FF] animate-pulse uppercase font-bold tracking-widest">{visionMode} ACTIVE</span>
                      </div>
                    </div>
                  ) : (
                    <div className="w-full aspect-video rounded-sm bg-[#07090E] border border-[rgba(0,217,255,0.18)] flex items-center justify-center text-[10px] text-[#536174]">
                      INITIALIZING...
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Terminal Log */}
            {messages.length === 0 && (
              <div className="flex flex-col items-center justify-center h-full text-sky-600 opacity-70 uppercase tracking-widest text-center px-4 space-y-2">
                <p>{`> SYSTEM_CORE_ONLINE`}</p>
                <p>{`> AWAITING_INPUT...`}</p>
                <p className="text-[10px] mt-4 opacity-70">Speak or Type: "Write notes on photosynthesis" / "Explain Newton's Laws"</p>
              </div>
            )}

            {/* Live Speech Recognition indicator */}
            {isVoiceRecording && (
              <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} className="flex justify-start w-full text-left font-mono">
                <div className="flex flex-col gap-1 w-full">
                  <span className="shrink-0 font-bold uppercase text-xs text-sky-600 flex items-center gap-1.5">
                    <Mic className="w-3.5 h-3.5 animate-pulse text-red-500" />
                    [VOICE_RECORDING]
                  </span>
                  <div className="w-full bg-sky-50 border border-sky-200 p-2.5 rounded-lg text-xs text-sky-700 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
                    <span className="italic">{liveVoiceTranscript || 'Listening to your voice command...'}</span>
                  </div>
                </div>
              </motion.div>
            )}

            {messages.map((msg, i) => (
            <motion.div 
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              key={i} 
              className="flex justify-start w-full group"
            >
              <div className="w-full text-left">
                <div className="flex flex-col gap-1 w-full">
                  <span className={`shrink-0 font-bold uppercase text-xs ${msg.role === 'user' ? 'text-[#00D9FF]' : 'text-[#00B8D9]'}`}>
                    [{msg.role === 'user' ? 'OPERATIVE // DIRECTIVE' : 'COMMAND_AI // SYNAPSE'}]
                  </span>
                  
                  <div className="w-full space-y-2 min-w-0">
                    {msg.files && msg.files.length > 0 && (
                      <div className="flex flex-col gap-2">
                        {msg.files.map((file, idx) => (
                          file.mimeType.startsWith('image/') ? (
                            <img key={idx} src={file.data} alt="Upload" className="max-w-xs h-auto rounded-xs border border-[rgba(0,217,255,0.3)]" />
                          ) : (
                            <div key={idx} className="text-xs bg-[#0E151E] p-1.5 inline-block border border-[rgba(0,217,255,0.25)] text-[#00D9FF] font-mono">
                              {`[ATTACHED_TELEMETRY: ${file.name}]`}
                            </div>
                          )
                        ))}
                      </div>
                    )}
                    {msg.file && (!msg.files || msg.files.length === 0) && (
                      msg.file.mimeType.startsWith('image/') ? (
                        <img src={msg.file.data} alt="Upload" className="max-w-xs h-auto rounded-xs border border-[rgba(0,217,255,0.3)]" />
                      ) : (
                        <div className="text-xs bg-[#0E151E] p-1.5 inline-block border border-[rgba(0,217,255,0.25)] text-[#00D9FF] font-mono">
                          {`[ATTACHED_TELEMETRY: ${msg.file.name}]`}
                        </div>
                      )
                    )}

                    {/* Action Badges */}
                    {msg.actions && msg.actions.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mb-1">
                        {msg.actions.map((act, actIdx) => (
                          <span key={actIdx} className="text-[9px] uppercase font-mono px-2 py-0.5 rounded-xs bg-[#0E151E] border border-[rgba(0,217,255,0.3)] text-[#00D9FF] font-bold">
                            [{act}]
                          </span>
                        ))}
                      </div>
                    )}
                    
                    {msg.role === 'user' ? (
                      <div className="text-xs sm:text-sm text-[#D7E2EE] font-mono leading-relaxed bg-[#0E151E] p-3 rounded-xs border border-[rgba(0,217,255,0.25)] shadow-[0_0_15px_rgba(0,0,0,0.5)]">
                        {msg.text}
                      </div>
                    ) : (
                      <div className="text-xs sm:text-sm leading-relaxed text-[#F1F5F9] font-sans">
                        {msg.role === 'model' && i === messages.length - 1 && isSpeaking ? (
                          <div>
                            <StudySheetRenderer content={msg.text} theme="dark" colorScheme={answerColorTheme} />
                            <span className="inline-block w-2 h-4 bg-[#00D9FF] animate-pulse ml-1 align-middle" />
                          </div>
                        ) : (
                          <StudySheetRenderer content={msg.text} theme="dark" colorScheme={answerColorTheme} />
                        )}
                      </div>
                    )}

                    {/* Model message action toolbar */}
                    {msg.role === 'model' && msg.text && (
                      <div className="mt-2 pt-2 border-t border-[rgba(0,217,255,0.15)] flex flex-wrap items-center gap-1.5 opacity-80 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={cycleAnswerColorTheme}
                          className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 bg-[#0E151E] hover:bg-[#07090E] text-[#FBBF24] hover:text-[#00D9FF] rounded-xs border border-[rgba(0,217,255,0.25)] transition-colors uppercase font-mono cursor-pointer"
                          title="Switch color palette"
                        >
                          <Palette className="w-2.5 h-2.5 text-[#FBBF24]" />
                          <span>COLOR: {answerColorTheme.toUpperCase()}</span>
                        </button>
                        <button
                          onClick={() => {
                            navigator.clipboard.writeText(msg.text);
                            setCopiedIndex(i);
                            playSound('complete');
                            addMessage('alert', 'Copied text to clipboard');
                            setTimeout(() => setCopiedIndex(null), 2000);
                          }}
                          className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 bg-[#0E151E] hover:bg-[#07090E] text-[#8292A6] hover:text-[#00D9FF] rounded-xs border border-[rgba(0,217,255,0.2)] transition-colors uppercase font-mono"
                          title="Copy text"
                        >
                          {copiedIndex === i ? (
                            <>
                              <Check className="w-2.5 h-2.5 text-emerald-400" />
                              <span className="text-emerald-400 font-bold">COPIED</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-2.5 h-2.5" />
                              <span>COPY</span>
                            </>
                          )}
                        </button>

                        <button
                          onClick={() => {
                            setIsCanvasOpen(true);
                            setCanvasContent(msg.text);
                            setCanvasTitle('Voice Generated Document');
                            updateCanvasContent(msg.text, 'Voice Generated Document');
                            saveCanvasToNotes('Voice Generated Document', msg.text);
                            playSound('complete');
                            addMessage('alert', 'Loaded in Text Canvas');
                          }}
                          className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 bg-[#0E151E] hover:bg-[#07090E] text-[#00D9FF] rounded-xs border border-[rgba(0,217,255,0.25)] transition-colors uppercase font-mono"
                          title="Open this written text in the Text Canvas"
                        >
                          <Edit3 className="w-2.5 h-2.5" />
                          <span>OPEN IN CANVAS</span>
                        </button>

                        <button
                          onClick={async () => {
                            playSound('complete');
                            await addNote(
                              'Voice Generated Study Note',
                              msg.text,
                              msg.diagram ? JSON.stringify(msg.diagram) : undefined,
                              'system'
                            );
                            addMessage('alert', 'Saved note to Knowledge Archive');
                          }}
                          className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 bg-[#0E151E] hover:bg-[#07090E] text-[#00D9FF] rounded-xs border border-[rgba(0,217,255,0.25)] transition-colors uppercase font-mono"
                          title="Save this text into Notes"
                        >
                          <Save className="w-2.5 h-2.5" />
                          <span>SAVE TO NOTES</span>
                        </button>

                        <button
                          onClick={() => speakWithTTS(msg.text)}
                          className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 bg-[#0E151E] hover:bg-[#07090E] text-[#8292A6] hover:text-[#00D9FF] rounded-xs border border-[rgba(0,217,255,0.18)] hover:border-[rgba(0,217,255,0.45)] transition-colors uppercase font-mono"
                          title="Read aloud"
                        >
                          <Volume2 className="w-2.5 h-2.5" />
                          <span>SPEAK</span>
                        </button>
                      </div>
                    )}

                {msg.sources && msg.sources.length > 0 && (
                  <div className="mt-2 pt-2 border-t border-[rgba(0,217,255,0.18)] space-y-1.5 font-mono">
                    <div className="text-[10px] font-bold tracking-wider text-[#00D9FF] uppercase">
                      {`> EXTERNAL_DATA_LINKED (${msg.sources.length})`}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {msg.sources.map((src, sIdx) => (
                        <a
                          key={sIdx}
                          href={src.uri}
                          target="_blank"
                          rel="noreferrer noopener"
                          className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#0E151E] hover:bg-[#07090E] border border-[rgba(0,217,255,0.25)] hover:border-[rgba(0,217,255,0.5)] text-[#00D9FF] text-[10px] transition-all max-w-full truncate rounded-xs shadow-[0_0_8px_rgba(0,217,255,0.05)]"
                          title={src.uri}
                        >
                          <span className="truncate max-w-[200px]">{src.title}</span>
                          <ExternalLink className="w-2.5 h-2.5 opacity-70" />
                        </a>
                      ))}
                    </div>
                  </div>
                )}
                
                {msg.text?.startsWith('⚠️ System failed') && (
                  <button
                    onClick={() => {
                      const userMsgs = messages.slice(0, i).filter(m => m.role === 'user');
                      const lastUserMsg = userMsgs[userMsgs.length - 1];
                      if (lastUserMsg?.text) {
                        sendMessageWithParam(lastUserMsg.text);
                      }
                    }}
                    className="mt-2 inline-flex items-center gap-1.5 px-2 py-1 bg-orange-500/10 text-orange-400 border border-orange-500/30 text-xs hover:bg-orange-500/20 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> RETRY_PROC
                  </button>
                )}
                
                {/* Flashcard Deck */}
                {msg.flashcards && (
                  <div className="mt-4 border-t border-indigo-200 pt-3 font-sans">
                    <FlashcardDeck 
                      data={msg.flashcards} 
                      onSaveToMemory={(title, content) => {
                        addMemory(title, content, 'player');
                        addMessage('alert', `Saved Flashcard summary to Memory Bank`);
                      }} 
                    />
                  </div>
                )}

                {/* Step-by-Step Solver */}
                {msg.stepByStep && (
                  <div className="mt-4 border-t border-sky-200 pt-3 font-sans">
                    <StepByStepSolver data={msg.stepByStep} />
                  </div>
                )}

                {/* Exam Cheatsheet */}
                {msg.cheatsheet && (
                  <div className="mt-4 border-t border-amber-200 pt-3 font-sans">
                    <ExamCheatsheet data={msg.cheatsheet} />
                  </div>
                )}

                {/* Focus Sprint Timer */}
                {msg.focusTimer && (
                  <div className="mt-4 border-t border-rose-200 pt-3 font-sans">
                    <FocusSprintTimer 
                      durationMinutes={msg.focusTimer.durationMinutes} 
                      goal={msg.focusTimer.goal} 
                      subject={msg.focusTimer.subject}
                      onComplete={() => {
                        allocateStat('focus');
                        addMessage('alert', '+1 Focus SP awarded for completing sprint!');
                      }}
                    />
                  </div>
                )}

                {/* Diagram Renderer */}
                {msg.diagram && (
                  <div className="mt-4 w-full font-sans">
                    <ChatDiagramRenderer data={msg.diagram} />
                  </div>
                )}
                
                {/* Physics Simulation Controller */}
                {msg.diagram && typeof msg.diagram.type === 'string' && msg.diagram.type === 'interactive_physics_controller' && (
                  <div className="mt-4 w-full font-sans">
                    <InteractivePhysicsSimulationController type={msg.diagram.metadata?.simType || 'optics_lens'} />
                  </div>
                )}

                {/* Visual Asset / Diagram Illustration */}
                {(msg.imageUrl || (msg.actions?.includes('VISUAL_ASSET_GENERATED') || msg.text?.includes('Rendered visual illustration for'))) && (
                  <VisualAssetCard
                    msg={msg}
                    onSaveToNotes={(title, text, img) => {
                      playSound('complete');
                      addNote(title, text, img, 'system');
                      addMessage('alert', 'Saved illustration to Knowledge Archive notes');
                    }}
                    onOpenCanvas={(title, text, img) => {
                      setIsCanvasOpen(true);
                      setCanvasTitle(title);
                      setCanvasContent(`## ${title}\n\n![${title}](${img})\n\n${text}`);
                      updateCanvasContent(`## ${title}\n\n![${title}](${img})\n\n${text}`, title);
                      playSound('complete');
                      addMessage('alert', 'Opened illustration in Text Canvas');
                    }}
                    onImageGenerated={(newUrl, newMeta) => {
                      setMessages(prev => prev.map((m, mIdx) => mIdx === i ? { ...m, imageUrl: newUrl, imageMeta: newMeta } : m));
                      const updatedChatObj = {
                        id: Date.now() + Math.floor(Math.random() * 1000),
                        sender: 'ai' as const,
                        text: msg.text,
                        imageUrl: newUrl,
                        imageMeta: newMeta,
                        actions: msg.actions
                      };
                      addChatMessage(updatedChatObj);
                      if (activeSessionIdRef.current) {
                        addChatMessageToSession(activeSessionIdRef.current, updatedChatObj);
                      }
                    }}
                  />
                )}


                  </div>
                </div>
              </div>
            </motion.div>
          ))}
          {isThinking && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start w-full text-left font-mono">
              <div className="flex flex-col gap-1 w-full">
                <span className="shrink-0 font-bold uppercase text-xs text-indigo-600">
                  [SYSTEM_PROC]
                </span>
                <div className="w-full text-indigo-600 text-sm animate-pulse">
                  PROCESSING_DATA...
                </div>
              </div>
            </motion.div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* 7. Bottom Input Area */}
        <div className="p-3 border-t border-[rgba(0,217,255,0.18)] bg-[#0B1018] space-y-2.5 shrink-0 relative z-20">
          <div className="flex items-center gap-2 overflow-x-auto hide-scrollbar">
             <button 
               onClick={() => setUseThinkingModel(!useThinkingModel)}
               className={`shrink-0 flex items-center gap-1.5 text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-xs transition-colors font-mono font-semibold ${useThinkingModel ? 'bg-[#0E151E] text-[#00D9FF] border border-[#00D9FF] shadow-[0_0_8px_rgba(0,217,255,0.2)]' : 'bg-[#07090E] text-[#8292A6] border border-[rgba(0,217,255,0.15)] hover:border-[rgba(0,217,255,0.3)] hover:text-[#D7E2EE]'}`}
               title="High Thinking Mode (Pro model)"
             >
               <BrainCircuit className="w-3 h-3 text-[#00D9FF]" /> [ THINKING ]
             </button>
             <button 
               onClick={() => setUseSearch(!useSearch)}
               className={`shrink-0 flex items-center gap-1.5 text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-xs transition-colors font-mono font-semibold ${useSearch ? 'bg-[#0E151E] text-[#00D9FF] border border-[#00D9FF] shadow-[0_0_8px_rgba(0,217,255,0.2)]' : 'bg-[#07090E] text-[#8292A6] border border-[rgba(0,217,255,0.15)] hover:border-[rgba(0,217,255,0.3)] hover:text-[#D7E2EE]'}`}
               title="Search Grounding"
             >
               <Search className="w-3 h-3 text-[#00D9FF]" /> [ GROUNDING ]
             </button>
             
             {selectedFiles.length > 0 && selectedFiles.map((file, idx) => (
               <div key={idx} className="shrink-0 flex items-center gap-2 bg-[#0E151E] text-[#D7E2EE] px-2.5 py-1 rounded-xs border border-[rgba(0,217,255,0.25)] text-xs font-mono">
                 {file.mimeType.startsWith('image/') ? (
                   <img src={file.data} alt="Preview" className="w-4 h-4 rounded-xs object-cover border border-[rgba(0,217,255,0.3)]" />
                 ) : (
                   <FileText className="w-3.5 h-3.5 text-[#00D9FF]" />
                  )}
                  <span className="truncate max-w-[100px] font-mono text-[10px]">{file.name}</span>
                  <button onClick={() => setSelectedFiles(prev => prev.filter((_, i) => i !== idx))} className="hover:text-rose-400 text-[#8292A6] transition-colors ml-1" title="Remove attached file"><X className="w-3 h-3" /></button>
                </div>
              ))}
              {isVoiceRecording && (
                <div className="flex items-center gap-2 bg-rose-950/60 border border-rose-500/50 text-rose-300 px-2.5 py-1 rounded-xs text-xs font-mono animate-pulse">
                  <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
                  <Radio className="w-3.5 h-3.5" />
                  <span>TRANSMITTING: 00:{recordingSeconds < 10 ? '0' : ''}{recordingSeconds}</span>
                  <button 
                    onClick={stopVoiceRecording}
                    className="ml-1.5 px-2 py-0.5 bg-rose-600 hover:bg-rose-500 text-white text-[10px] font-bold rounded-xs transition-colors uppercase"
                  >
                    HALT
                  </button>
                </div>
              )}
              {isTranscribing && (
                <div className="flex items-center gap-2 bg-[#0E151E] border border-[rgba(0,217,255,0.4)] text-[#00D9FF] px-2.5 py-1 rounded-xs text-xs font-mono animate-pulse">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>DECODING AUDIO STREAM...</span>
                </div>
              )}
            </div>
          
            <div className="flex items-center gap-2 bg-[#0B1018] border border-[rgba(0,217,255,0.25)] rounded-sm p-1.5 shadow-[0_0_20px_rgba(0,0,0,0.8)]">
              <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                multiple
                accept="image/*,application/pdf,text/plain,.csv"
                onChange={handleFileUpload}
              />
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="p-2 bg-[#0E151E] hover:bg-[#07090E] text-[#8292A6] hover:text-[#00D9FF] rounded-sm transition-colors border border-[rgba(0,217,255,0.2)] shrink-0"
                title="Attach Image or Document"
              >
                <UploadCloud className="w-4 h-4" />
              </button>
              
              <input 
                type="text" 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onPaste={handlePaste}
                onKeyDown={(e) => e.key === 'Enter' && sendMessageWithParam()}
                placeholder={isVoiceRecording ? "LISTENING TO VOCAL TRANSMISSION..." : selectedFiles.length > 0 ? `QUERY REGARDING ATTACHED FILE...` : "TRANSMIT COMMAND OR DIRECTIVE..."}
                className="flex-1 min-w-0 bg-transparent px-2 text-xs text-[#D7E2EE] placeholder-[#536174] focus:outline-none font-mono"
              />

              <button 
                type="button"
                onClick={toggleVoiceRecording}
                disabled={isThinking || isTranscribing}
                title={isVoiceRecording ? "Stop Recording (Click to Process)" : "Voice Input (Speak to AI)"}
                className={`p-2 rounded-sm transition-all border shrink-0 ${
                  isVoiceRecording 
                    ? 'bg-rose-600 text-white border-rose-500 animate-pulse shadow-md' 
                    : isTranscribing 
                    ? 'bg-[#0E151E] text-[#00D9FF] border-[rgba(0,217,255,0.4)]' 
                    : 'bg-[#0E151E] hover:bg-[#07090E] text-[#8292A6] hover:text-[#00D9FF] border-[rgba(0,217,255,0.2)]'
                }`}
              >
                {isVoiceRecording ? (
                  <Square className="w-4 h-4 text-white fill-white" />
                ) : isTranscribing ? (
                  <Loader2 className="w-4 h-4 animate-spin text-[#00D9FF]" />
                ) : (
                  <Mic className="w-4 h-4 text-[#00D9FF]" />
                )}
              </button>
              
              <button 
                onClick={() => sendMessageWithParam()}
                disabled={(!input.trim() && selectedFiles.length === 0) || isThinking || isVoiceRecording || isTranscribing}
                className="p-2 bg-[#00D9FF] hover:bg-[#00B8D9] disabled:opacity-40 text-[#07090E] rounded-sm transition-all shadow-[0_0_12px_rgba(0,217,255,0.3)] shrink-0 font-bold"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

      {isCanvasOpen && (
        <div className="flex-1 flex flex-col bg-[#07090E] overflow-hidden relative border-l border-[rgba(0,217,255,0.18)] w-full lg:w-1/2 xl:w-7/12 h-full font-mono text-[#D7E2EE]">
          <div className="flex justify-between items-center p-3 sm:p-4 border-b border-[rgba(0,217,255,0.18)] bg-[#0B1018] flex-wrap gap-2 relative z-20">
            <div className="flex items-center gap-2 min-w-0">
               <button 
                 onClick={() => {
                   setIsCanvasOpen(false);
                   setCanvasData(prev => ({ ...prev, isOpen: false }));
                 }} 
                 className="p-1 hover:bg-[#0E151E] rounded-xs transition-colors text-[#8292A6] hover:text-[#00D9FF]" 
                 title="Close Canvas"
               >
                 <ChevronLeft className="w-5 h-5" />
               </button>
               <FileText className="w-4 h-4 text-[#00D9FF] shrink-0" />
               <input 
                 value={canvasTitle}
                 onChange={(e) => {
                   setCanvasTitle(e.target.value);
                   updateCanvasContent(canvasContent, e.target.value);
                 }}
                 placeholder="Untitled Note..."
                 className="font-bold text-xs sm:text-sm bg-transparent border-none focus:outline-none focus:ring-0 text-[#D7E2EE] font-mono uppercase truncate max-w-[160px] sm:max-w-[220px]"
               />
               <span className="hidden sm:inline-flex items-center gap-1 px-1.5 py-0.5 rounded-xs bg-[#0E151E] border border-emerald-500/30 text-emerald-400 text-[9px] font-mono">
                 <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                 SYNCED
               </span>
            </div>
            <div className="flex items-center gap-1.5 sm:gap-2 text-[#8292A6]">
               {/* Toggle Study Sheet Rendered View vs Edit Raw Markdown */}
               <div className="flex items-center bg-[#0E151E] rounded-xs p-0.5 border border-[rgba(0,217,255,0.2)]">
                 <button
                   onClick={() => setCanvasMode('rendered')}
                   className={`px-2 py-1 rounded-xs text-xs font-mono flex items-center gap-1 transition-all ${
                     canvasMode === 'rendered'
                       ? 'bg-[#00D9FF] text-[#07090E] font-bold shadow-[0_0_8px_rgba(0,217,255,0.3)]'
                       : 'text-[#8292A6] hover:text-[#D7E2EE]'
                   }`}
                   title="View as formatted illustrated study sheet"
                 >
                   <BookOpen className="w-3.5 h-3.5" />
                   <span className="hidden sm:inline">STUDY VIEW</span>
                 </button>
                 <button
                   onClick={() => setCanvasMode('edit')}
                   className={`px-2 py-1 rounded-xs text-xs font-mono flex items-center gap-1 transition-all ${
                     canvasMode === 'edit'
                       ? 'bg-[#00D9FF] text-[#07090E] font-bold shadow-[0_0_8px_rgba(0,217,255,0.3)]'
                       : 'text-[#8292A6] hover:text-[#D7E2EE]'
                   }`}
                   title="Edit raw markdown/text"
                 >
                   <Edit3 className="w-3.5 h-3.5" />
                   <span className="hidden sm:inline">EDIT</span>
                 </button>
               </div>

               {onNavigate && (
                 <button 
                   onClick={() => onNavigate('notes')}
                   className="p-1.5 hover:bg-[#0E151E] text-[#8292A6] hover:text-[#00D9FF] rounded-xs flex items-center gap-1 text-xs font-mono transition-colors"
                   title="Open Notes Page"
                 >
                   <FileText className="w-3.5 h-3.5 text-[#00D9FF]" />
                   <span className="hidden md:inline">NOTES</span>
                 </button>
               )}
               <button onClick={() => {
                 navigator.clipboard.writeText(canvasContent);
                 setIsCanvasCopied(true);
                 playSound('complete');
                 addMessage('alert', 'Copied canvas text to clipboard');
                 setTimeout(() => setIsCanvasCopied(false), 2000);
               }} className="p-1.5 hover:bg-[#0E151E] rounded-xs text-[#8292A6] hover:text-[#00D9FF] transition-colors" title="Copy text">
                 {isCanvasCopied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
               </button>
               <button onClick={async () => {
                 const { exportMarkdownToPDF } = await import('../utils/pdfExport');
                 addMessage('alert', `Generating PDF for ${canvasTitle}...`);
                 await exportMarkdownToPDF(canvasContent, canvasTitle);
               }} className="p-1.5 hover:bg-[#0E151E] rounded-xs text-[#8292A6] hover:text-[#00D9FF] transition-colors" title="Export PDF file">
                 <Download className="w-4 h-4" />
               </button>
               <button onClick={() => {
                  setCanvasContent('');
                  updateCanvasContent('', canvasTitle);
                  addMessage('alert', 'Canvas cleared');
               }} className="p-1.5 hover:bg-rose-950/40 hover:text-rose-400 rounded-xs text-[#8292A6] transition-colors" title="Clear Canvas">
                 <Trash2 className="w-4 h-4" />
               </button>
               <button onClick={async () => {
                 playSound('complete');
                 await saveCanvasToNotes(canvasTitle, canvasContent);
                 addMessage('alert', `Saved & Synced to Notes: ${canvasTitle}`);
               }} className="p-1.5 bg-[#0E151E] hover:bg-[#00D9FF] text-[#00D9FF] hover:text-[#07090E] border border-[rgba(0,217,255,0.3)] rounded-xs flex items-center gap-1 text-xs px-2.5 font-bold transition-colors cursor-pointer" title="Save to Notes Archive">
                 <Save className="w-4 h-4" /> <span className="hidden sm:inline">SAVE</span>
               </button>
            </div>
          </div>
          
          <div className="flex-1 p-4 sm:p-6 md:p-8 overflow-y-auto bg-transparent relative">
            {canvasMode === 'rendered' && canvasContent ? (
              <div className="w-full max-w-4xl mx-auto space-y-4">
                <StudySheetRenderer content={canvasContent} theme="dark" colorScheme={answerColorTheme} />
              </div>
            ) : (
              <textarea
                value={canvasContent}
                onChange={(e) => {
                  setCanvasContent(e.target.value);
                  updateCanvasContent(e.target.value, canvasTitle);
                }}
                placeholder="The page is blank. Ask the AI to write study notes, or type directly here to sync with your Note Archive..."
                className="w-full h-full resize-none bg-transparent border-none focus:outline-none focus:ring-0 text-[#D7E2EE] text-sm sm:text-base leading-relaxed font-mono placeholder:text-[#536174]"
              />
            )}
          </div>
        </div>
      )}
      </div>

      {!isVisible && isLiveActive && (
        <div 
           className="fixed bottom-24 right-4 z-[100] flex items-center gap-3 p-2.5 rounded-sm bg-[#0B1018] border border-[rgba(0,217,255,0.35)] shadow-[0_0_20px_rgba(0,217,255,0.15)] cursor-pointer hover:border-[rgba(0,217,255,0.6)] hover:bg-[#0E151E] transition-all font-mono"
           onClick={() => onNavigate && onNavigate('chat')}
        >
           <div className={`w-8 h-8 rounded-sm flex justify-center items-center ${voiceState === 'Speaking' ? 'bg-[#0E151E] text-[#00D9FF] border border-[rgba(0,217,255,0.4)] animate-pulse' : 'bg-[#0E151E] text-[#00B8D9] border border-[rgba(0,217,255,0.2)] animate-pulse'}`}>
             <Mic className="w-4 h-4" />
           </div>
           <div className="pr-2">
             <div className="text-[11px] font-bold tracking-widest uppercase text-[#D7E2EE]">AI CORE</div>
             <div className="text-[10px] text-[#00D9FF] font-bold uppercase">{voiceState}</div>
           </div>
        </div>
      )}
      {/* 11 Capabilities Hub Modal */}
      <AnimatePresence>
        {isCapabilityModalOpen && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-3 sm:p-5 bg-[#07090E]/80 backdrop-blur-sm animate-fade-in font-mono">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="bg-[#0B1018] w-full max-w-4xl max-h-[90vh] rounded-sm shadow-[0_0_50px_rgba(0,0,0,0.9)] border border-[rgba(0,217,255,0.3)] flex flex-col overflow-hidden text-[#D7E2EE] font-mono"
            >
              {/* Modal Header */}
              <div className="p-4 sm:p-5 border-b border-[rgba(0,217,255,0.18)] bg-[#0E151E] text-[#D7E2EE] flex items-center justify-between shrink-0">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-sm bg-[#07090E] border border-[rgba(0,217,255,0.3)] flex items-center justify-center text-[#00D9FF] shrink-0">
                    <SlidersHorizontal className="w-5 h-5 text-[#00D9FF]" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm sm:text-base font-bold text-[#D7E2EE] tracking-wider uppercase">11 CORE AI ENGINES & DIRECTIVES</h3>
                      <span className="px-2 py-0.5 rounded-xs text-[9px] font-bold bg-[#07090E] text-[#00D9FF] border border-[rgba(0,217,255,0.3)] uppercase">
                        11 ENGINES ONLINE
                      </span>
                    </div>
                    <p className="text-xs text-[#8292A6] mt-0.5 font-sans">
                      Select an operating directive to focus AI reasoning algorithms and tool pipelines.
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setIsCapabilityModalOpen(false)}
                  className="w-8 h-8 rounded-xs bg-[#07090E] border border-[rgba(0,217,255,0.2)] hover:border-[rgba(0,217,255,0.4)] text-[#8292A6] hover:text-[#00D9FF] flex items-center justify-center transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Filter Search Bar */}
              <div className="p-3 sm:p-4 border-b border-[rgba(0,217,255,0.18)] bg-[#0B1018] flex items-center gap-2 shrink-0 font-mono">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#536174]" />
                  <input
                    type="text"
                    value={capabilitySearchQuery}
                    onChange={(e) => setCapabilitySearchQuery(e.target.value)}
                    placeholder="Search capabilities (e.g. reasoning, research, study, coding, data, PDF, automation)..."
                    className="w-full pl-9 pr-3 py-2 bg-[#07090E] border border-[rgba(0,217,255,0.2)] rounded-xs text-xs sm:text-sm text-[#D7E2EE] placeholder:text-[#536174] focus:outline-none focus:border-[#00D9FF]"
                  />
                </div>
                <button
                  onClick={() => {
                    setActiveCapability('auto');
                    setIsCapabilityModalOpen(false);
                    playSound('click');
                  }}
                  className={`px-3 py-2 rounded-xs text-xs font-bold transition-all shrink-0 uppercase tracking-wider ${
                    activeCapability === 'auto'
                      ? 'bg-[#00D9FF] text-[#07090E] shadow-[0_0_10px_rgba(0,217,255,0.3)]'
                      : 'bg-[#0E151E] border border-[rgba(0,217,255,0.2)] text-[#8292A6] hover:text-[#00D9FF] hover:border-[rgba(0,217,255,0.4)]'
                  }`}
                >
                  AUTO SELECT
                </button>
              </div>

              {/* Capabilities Grid */}
              <div className="flex-1 p-4 sm:p-5 overflow-y-auto space-y-3.5 hide-scrollbar bg-[#07090E] font-mono">
                {AI_CAPABILITIES
                  .filter(cap => {
                    if (!capabilitySearchQuery.trim()) return true;
                    const q = capabilitySearchQuery.toLowerCase();
                    return cap.title.toLowerCase().includes(q) ||
                           cap.description.toLowerCase().includes(q) ||
                           cap.features.some(f => f.toLowerCase().includes(q)) ||
                           cap.samplePrompts.some(p => p.toLowerCase().includes(q));
                  })
                  .map((cap) => {
                    const Icon = cap.icon;
                    const isSelected = activeCapability === cap.id;
                    return (
                      <div
                        key={cap.id}
                        className={`p-4 rounded-xs border transition-all ${
                          isSelected
                            ? 'bg-[#0E151E] border-[rgba(0,217,255,0.45)] shadow-[0_0_20px_rgba(0,217,255,0.1)]'
                            : 'bg-[#0B1018] hover:bg-[#0E151E] border-[rgba(0,217,255,0.15)] hover:border-[rgba(0,217,255,0.3)]'
                        }`}
                      >
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                          {/* Left: Icon & Description */}
                          <div className="flex items-start gap-3 min-w-0">
                            <div className="w-10 h-10 rounded-xs bg-[#07090E] text-[#00D9FF] border border-[rgba(0,217,255,0.3)] flex items-center justify-center shrink-0 mt-0.5 shadow-[0_0_10px_rgba(0,217,255,0.1)]">
                              <Icon className="w-5 h-5" />
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-xs font-bold text-[#536174]">#{cap.number}</span>
                                <h4 className="text-sm font-bold text-[#D7E2EE] uppercase tracking-wide">{cap.title}</h4>
                                <span className="px-2 py-0.5 rounded-xs text-[10px] font-bold bg-[#07090E] text-[#00D9FF] border border-[rgba(0,217,255,0.25)]">
                                  {cap.badge}
                                </span>
                                {isSelected && (
                                  <span className="px-2 py-0.5 rounded-xs bg-[rgba(0,217,255,0.15)] text-[#00D9FF] border border-[rgba(0,217,255,0.4)] text-[10px] font-bold flex items-center gap-1">
                                    <CheckCircle2 className="w-3 h-3" /> ACTIVE
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-[#8292A6] font-sans mt-1 leading-relaxed">
                                {cap.description}
                              </p>

                              {/* Features Checklist */}
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 mt-2.5">
                                {cap.features.map((feat, fIdx) => (
                                  <div key={fIdx} className="flex items-center gap-1.5 text-[11px] text-[#8292A6] font-mono">
                                    <Check className="w-3 h-3 text-[#00D9FF] shrink-0" />
                                    <span>{feat}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>

                          {/* Right: Activate Button */}
                          <div className="shrink-0 flex items-center sm:flex-col gap-2">
                            <button
                              onClick={() => {
                                playSound('click');
                                setActiveCapability(isSelected ? 'auto' : cap.id);
                                setIsCapabilityModalOpen(false);
                              }}
                              className={`px-3.5 py-1.5 rounded-xs text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 ${
                                isSelected
                                  ? 'bg-[#00D9FF] text-[#07090E] shadow-[0_0_12px_rgba(0,217,255,0.3)]'
                                  : 'bg-[#0E151E] border border-[rgba(0,217,255,0.3)] hover:border-[rgba(0,217,255,0.5)] text-[#00D9FF]'
                              }`}
                            >
                              <span>{isSelected ? 'ACTIVE' : 'SELECT'}</span>
                              <ChevronRight className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        {/* Starter Prompts */}
                        <div className="mt-3 pt-3 border-t border-[rgba(0,217,255,0.12)] space-y-1.5">
                          <span className="text-[10px] font-bold text-[#536174] uppercase tracking-wider block">
                            COMMAND DIRECTIVES:
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {cap.samplePrompts.map((promptText, pIdx) => (
                              <button
                                key={pIdx}
                                onClick={() => {
                                  playSound('click');
                                  setActiveCapability(cap.id);
                                  setIsCapabilityModalOpen(false);
                                  sendMessageWithParam(promptText);
                                }}
                                className="text-left text-[11px] px-2.5 py-1 rounded-xs bg-[#07090E] hover:bg-[#0E151E] text-[#8292A6] hover:text-[#00D9FF] border border-[rgba(0,217,255,0.15)] hover:border-[rgba(0,217,255,0.35)] transition-all font-mono"
                              >
                                &gt; "{promptText}"
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    );
                  })}
              </div>

              {/* Modal Footer */}
              <div className="p-3 sm:p-4 border-t border-[rgba(0,217,255,0.18)] bg-[#0B1018] flex items-center justify-between text-xs text-[#8292A6] font-mono shrink-0">
                <span className="text-[11px]">ALL 11 ENGINES ONLINE WITH CHATGPT-STYLE STUDY SHEETS</span>
                <button
                  onClick={() => setIsCapabilityModalOpen(false)}
                  className="px-4 py-1.5 rounded-xs bg-[#0E151E] hover:bg-[#07090E] border border-[rgba(0,217,255,0.25)] text-[#D7E2EE] hover:text-[#00D9FF] font-bold uppercase tracking-wider transition-colors"
                >
                  CLOSE
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Microphone Permission Modal */}
      <AnimatePresence>
        {isMicModalOpen && (
          <div className="fixed inset-0 z-50 bg-[#07090E]/80 backdrop-blur-sm flex justify-center items-center p-4 animate-in fade-in font-mono text-[#D7E2EE]">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[#0B1018] rounded-sm max-w-md w-full p-5 sm:p-6 shadow-[0_0_30px_rgba(0,217,255,0.1)] border border-[rgba(0,217,255,0.25)] space-y-4"
            >
              <div className="flex items-center space-x-3 text-[#00D9FF]">
                <div className="p-2.5 bg-[#0E151E] border border-[rgba(0,217,255,0.25)] rounded-sm">
                  <MicOff className="w-5 h-5 text-[#00D9FF]" />
                </div>
                <div>
                  <h3 className="font-bold text-[#D7E2EE] text-sm uppercase tracking-wider">AUDIO SENSOR OFFLINE</h3>
                  <p className="text-[11px] text-[#8292A6]">Hardware / browser permission required</p>
                </div>
              </div>

              <p className="text-xs text-[#8292A6] leading-relaxed font-sans">
                The terminal detected that microphone capture was blocked by browser or container security policies:
              </p>

              <div className="bg-[#07090E] p-3 rounded-sm border border-[rgba(0,217,255,0.18)] text-xs text-[#8292A6] space-y-2">
                <div className="flex items-start space-x-2">
                  <span className="font-bold text-[#00D9FF]">1.</span>
                  <span>Click the <strong>Lock / Permissions icon</strong> in your browser address bar.</span>
                </div>
                <div className="flex items-start space-x-2">
                  <span className="font-bold text-[#00D9FF]">2.</span>
                  <span>Toggle <strong>Microphone</strong> permission to <strong>Allow</strong>.</span>
                </div>
                <div className="flex items-start space-x-2">
                  <span className="font-bold text-[#00D9FF]">3.</span>
                  <span>Reload this terminal console to re-engage dual-engine voice transcription.</span>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  onClick={() => setIsMicModalOpen(false)}
                  className="w-full py-2 px-4 bg-[#00D9FF] hover:bg-[#00B8D9] text-[#07090E] rounded-sm font-bold text-xs uppercase tracking-wider transition-all shadow-[0_0_15px_rgba(0,217,255,0.25)]"
                >
                  ACKNOWLEDGE
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
