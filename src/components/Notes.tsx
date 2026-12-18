import React, { useState, useMemo, useRef, useEffect } from 'react';
import { 
  ChevronLeft, FileText, Plus, Search, Trash2, Edit3, 
  Check, Copy, Clock, Image as ImageIcon, X, Save, Sparkles, ExternalLink, RefreshCw,
  BookOpen, Code, Mic, MicOff, Wand2, MapPin, Globe, Loader2, Play, Download, Atom,
  Volume2, VolumeX, Printer, BookMarked, Tag, Layers, HelpCircle, Maximize2, Minimize2, Upload, Palette
} from 'lucide-react';
import { useGame, Note } from '../context/GameContext';
import { motion, AnimatePresence } from 'motion/react';
import { playSound } from '../utils/audio';
import { StudySheetRenderer } from './StudySheetRenderer';
import { exportNotebookElementToPDF } from '../utils/pdfExport';

export type PaperTheme = 'ruled' | 'graph' | 'sage' | 'dark';

export const PAPER_THEMES: { id: PaperTheme; label: string; icon: string; bgClass: string; desc: string }[] = [
  { id: 'ruled', label: 'Ruled Paper', icon: '📝', bgClass: 'notebook-ruled-paper', desc: 'Classic lined school paper with red margin' },
  { id: 'graph', label: 'Graph / Quad', icon: '📐', bgClass: 'notebook-graph-paper', desc: 'Engineering & Math grid sheet' },
  { id: 'sage', label: 'Eye-Care Sage', icon: '🌿', bgClass: 'notebook-sage-paper', desc: 'Relaxing pastel paper for long study' },
  { id: 'dark', label: 'Midnight Journal', icon: '🌙', bgClass: 'notebook-dark-paper', desc: 'Night study journal with crisp ink' },
];

export const SUBJECT_TABS = [
  { id: 'all', label: 'All Pages (সব পাতা)', icon: '📑', badgeColor: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30' },
  { id: 'physics', label: 'Physical Science (ভৌত বিজ্ঞান)', icon: '⚛️', badgeColor: 'bg-blue-500/20 text-blue-300 border-blue-500/30' },
  { id: 'math', label: 'Mathematics (গণিত)', icon: '📐', badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' },
  { id: 'bio', label: 'Life Science (জীবন বিজ্ঞান)', icon: '🧬', badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/30' },
  { id: 'general', label: 'General & Notes', icon: '📝', badgeColor: 'bg-purple-500/20 text-purple-300 border-purple-500/30' },
  { id: 'canvas', label: 'Canvas Drafts', icon: '✨', badgeColor: 'bg-fuchsia-500/20 text-fuchsia-300 border-fuchsia-500/30' },
];

export function inferSubject(note: Note): string {
  if (note.source === 'canvas') return 'canvas';
  const text = (note.title + ' ' + note.content).toLowerCase();
  if (
    text.includes('শব্দ') || text.includes('তরঙ্গ') || text.includes('sound') || text.includes('wave') || 
    text.includes('প্রতিসরণ') || text.includes('আলো') || text.includes('light') || text.includes('লেন্স') || 
    text.includes('গতি') || text.includes('force') || text.includes('ohm') || text.includes('তড়িৎ') || 
    text.includes('electric') || text.includes('পদার্থ') || text.includes('ধাতু') || text.includes('acid')
  ) {
    return 'physics';
  }
  if (
    text.includes('গণিত') || text.includes('math') || text.includes('সমীকরণ') || text.includes('বীজগণিত') || 
    text.includes('জ্যামিতি') || text.includes('ত্রিকোণমিতি') || text.includes('ত্রিভুজ') || text.includes('formula') || 
    text.includes('উপপাদ্য') || text.includes('matrix')
  ) {
    return 'math';
  }
  if (
    text.includes('কোষ') || text.includes('cell') || text.includes('উদ্ভিদ') || text.includes('প্রাণী') || 
    text.includes('ডিএনএ') || text.includes('dna') || text.includes('হরমোন') || text.includes('বায়োলজি') || 
    text.includes('জীবন')
  ) {
    return 'bio';
  }
  return 'general';
}

export function Notes({ onBack, onNavigate }: { onBack: () => void, onNavigate?: (screen: string) => void }) {
  const { notes: NOTES, addNote, updateNote, deleteNote, openNoteInCanvas, startQuiz } = useGame();
  
  // Student Notebook Customization
  const [paperTheme, setPaperTheme] = useState<PaperTheme>(() => {
    return (localStorage.getItem('student_notebook_theme') as PaperTheme) || 'ruled';
  });
  const [fontSize, setFontSize] = useState<'small' | 'normal' | 'large'>('normal');
  const [selectedSubject, setSelectedSubject] = useState<string>('all');
  const [isSpeaking, setIsSpeaking] = useState(false);

  const handleSetPaperTheme = (theme: PaperTheme) => {
    playSound('click');
    setPaperTheme(theme);
    localStorage.setItem('student_notebook_theme', theme);
  };

  const [searchQuery, setSearchQuery] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newDiagram, setNewDiagram] = useState<string | undefined>(undefined);

  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');
  const [editDiagram, setEditDiagram] = useState<string | undefined>(undefined);

  const [viewingNote, setViewingNote] = useState<Note | null>(null);
  const [noteViewMode, setNoteViewMode] = useState<'rendered' | 'raw'>('rendered');

  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Stylized PDF Export state & ref
  const notebookPageRef = useRef<HTMLDivElement>(null);
  const [isExportingPDF, setIsExportingPDF] = useState(false);
  const [exportStatusText, setExportStatusText] = useState<string | null>(null);

  // Audio Transcription state
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [recordingTarget, setRecordingTarget] = useState<'new_content' | 'new_title' | 'edit_content' | 'edit_title' | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const speechRecognitionRef = useRef<any>(null);

  // AI Assistant Drawer state for Note View
  const [showAIAssistant, setShowAIAssistant] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiOutput, setAiOutput] = useState('');
  const [aiActionType, setAiActionType] = useState<string | null>(null);

  // AI Image & Scientific Diagram Studio state
  const [showImageGenerator, setShowImageGenerator] = useState(false);
  const [imagePrompt, setImagePrompt] = useState('');
  const [imageStyle, setImageStyle] = useState<'scientific_diagram' | 'textbook' | 'blueprint' | 'realistic' | 'chalkboard'>('scientific_diagram');
  const [imageAspectRatio, setImageAspectRatio] = useState<'1:1' | '16:9' | '4:3' | '9:16'>('1:1');
  const [imageTheme, setImageTheme] = useState<'notebook' | 'light' | 'dark'>('notebook');
  const [imageMeta, setImageMeta] = useState<{ model?: string, title?: string, type?: string } | null>(null);
  const [uploadedBaseImage, setUploadedBaseImage] = useState<string | null>(null);
  const [isZoomedImage, setIsZoomedImage] = useState(false);
  const [copiedImageAlert, setCopiedImageAlert] = useState(false);
  const [generatingImage, setGeneratingImage] = useState(false);
  const [generatedImageUrl, setGeneratedImageUrl] = useState<string | null>(null);
  const [imageTarget, setImageTarget] = useState<'new' | 'edit' | 'view'>('view');

  // Google Maps Places Search state
  const [showPlacesModal, setShowPlacesModal] = useState(false);
  const [placesQuery, setPlacesQuery] = useState('');
  const [placesLocation, setPlacesLocation] = useState('');
  const [placesResults, setPlacesResults] = useState<{ text: string, metadata?: any } | null>(null);
  const [searchingPlaces, setSearchingPlaces] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  // Start audio recording
  const startRecording = async (target: 'new_content' | 'new_title' | 'edit_content' | 'edit_title') => {
    setIsRecording(true);
    setRecordingTarget(target);
    playSound('click');

    // 1. Try Web Speech API for instant dictation preview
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
            if (target === 'new_title') setNewTitle(prev => prev ? `${prev} ${text.trim()}` : text.trim());
            else if (target === 'new_content') setNewContent(prev => prev ? `${prev}\n${text.trim()}` : text.trim());
            else if (target === 'edit_title') setEditTitle(prev => prev ? `${prev} ${text.trim()}` : text.trim());
            else if (target === 'edit_content') setEditContent(prev => prev ? `${prev}\n${text.trim()}` : text.trim());
          }
        };
        rec.onerror = (err: any) => {
          console.warn("SpeechRecognition error:", err);
          if (err.error === 'not-allowed' || err.error === 'service-not-allowed') {
            setIsRecording(false);
            setModalError("Microphone access blocked. Please allow microphone permission in browser settings or click 'Open in New Tab'.");
            setTimeout(() => setModalError(null), 6000);
          }
        };
        speechRecognitionRef.current = rec;
        rec.start();
      } catch (e) {
        console.warn("SpeechRecognition setup failed:", e);
      }
    }

    // 2. Try MediaRecorder for high quality AI transcription
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioChunksRef.current = [];
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          audioChunksRef.current.push(e.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        await handleTranscribeBlob(audioBlob, target);
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start(200);
    } catch (err) {
      console.warn("Microphone access error:", err);
      if (!SpeechRecognition) {
        setIsRecording(false);
        setModalError("Microphone access is required for voice transcription. Please grant microphone permissions.");
        setTimeout(() => setModalError(null), 5000);
      }
    }
  };

  const stopRecording = () => {
    if (speechRecognitionRef.current) {
      try { speechRecognitionRef.current.stop(); } catch (e) {}
      speechRecognitionRef.current = null;
    }

    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current = null;
    }
    setIsRecording(false);
    playSound('click');
  };

  const handleTranscribeBlob = async (blob: Blob, target: 'new_content' | 'new_title' | 'edit_content' | 'edit_title') => {
    setIsTranscribing(true);
    try {
      const reader = new FileReader();
      const base64Promise = new Promise<string>((resolve, reject) => {
        reader.onloadend = () => resolve(reader.result as string);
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
      const text = (data.text || '').trim();

      if (text) {
        if (target === 'new_title') setNewTitle(prev => prev ? `${prev} ${text}` : text);
        else if (target === 'new_content') setNewContent(prev => prev ? `${prev}\n${text}` : text);
        else if (target === 'edit_title') setEditTitle(prev => prev ? `${prev} ${text}` : text);
        else if (target === 'edit_content') setEditContent(prev => prev ? `${prev}\n${text}` : text);
        playSound('complete');
      }
    } catch (err) {
      console.error("Transcription error:", err);
    } finally {
      setIsTranscribing(false);
      setRecordingTarget(null);
    }
  };

  // AI Note Enhancements (ChatGPT style summarizer, expander, fact check with Search Grounding)
  const runAIEnhancement = async (action: 'summarize' | 'study_sheet' | 'fact_check' | 'generate_quiz' | 'simplify') => {
    if (!viewingNote) return;
    setAiLoading(true);
    setAiActionType(action);
    setShowAIAssistant(true);
    setAiOutput('');
    playSound('click');

    let prompt = '';
    let useSearch = false;

    if (action === 'summarize') {
      prompt = `Provide a high-yield executive summary and core bullet points for this note titled "${viewingNote.title}":\n\n${viewingNote.content}`;
    } else if (action === 'study_sheet') {
      prompt = `Format and upgrade this note titled "${viewingNote.title}" into the user's signature illustrated academic study sheet format with header, star section markers (✳️), core definitions, key characteristics (numbered), formula/speed box, structured markdown comparison table, and concluding takeaway:\n\n${viewingNote.content}`;
    } else if (action === 'fact_check') {
      useSearch = true;
      prompt = `Search the latest verified scientific and academic sources to fact-check and cite key facts, discoveries, or current updates related to this note topic: "${viewingNote.title}". Note content: ${viewingNote.content.substring(0, 500)}`;
    } else if (action === 'simplify') {
      prompt = `Explain the core concepts in this note titled "${viewingNote.title}" in very simple, intuitive language with memorable everyday analogies as if teaching a beginner:\n\n${viewingNote.content}`;
    } else if (action === 'generate_quiz') {
      prompt = `Generate 5 active recall multiple choice questions based on this note titled "${viewingNote.title}".`;
    }

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: prompt,
          useSearch,
          useThinking: true
        })
      });
      const data = await res.json();
      const output = data.reply || data.text || 'No response generated.';
      setAiOutput(output);
      playSound('complete');
    } catch (e: any) {
      setAiOutput(`Failed to run AI action: ${e.message || 'Network error'}`);
    } finally {
      setAiLoading(false);
    }
  };

  // Generate Image / Concept Illustration
  const handleGenerateImage = async (overridePrompt?: string) => {
    const promptToUse = (overridePrompt || imagePrompt).trim();
    if (!promptToUse) return;
    if (overridePrompt) setImagePrompt(overridePrompt);

    setGeneratingImage(true);
    setGeneratedImageUrl(null);
    setImageMeta(null);
    setModalError(null);
    playSound('click');

    try {
      const res = await fetch('/api/generate-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: promptToUse,
          aspectRatio: imageAspectRatio,
          style: imageStyle,
          theme: imageTheme,
          imageBase64: uploadedBaseImage || undefined
        })
      });
      const data = await res.json();
      if (data.success && data.imageUrl) {
        setGeneratedImageUrl(data.imageUrl);
        setImageMeta({ model: data.model, title: data.title, type: data.type });
        playSound('complete');
      } else {
        setModalError(data.error || 'Failed to generate visual asset. Please refine prompt and try again.');
      }
    } catch (e: any) {
      setModalError(`Error generating visual: ${e.message}`);
    } finally {
      setGeneratingImage(false);
    }
  };

  const handleDownloadImage = () => {
    if (!generatedImageUrl) return;
    const isSvg = generatedImageUrl.startsWith('data:image/svg');
    const a = document.createElement('a');
    a.href = generatedImageUrl;
    a.download = `academic-diagram-${Date.now()}.${isSvg ? 'svg' : 'png'}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    playSound('click');
  };

  const handleCopyImage = async () => {
    if (!generatedImageUrl) return;
    try {
      if (generatedImageUrl.startsWith('data:image/svg')) {
        const svgCode = decodeURIComponent(generatedImageUrl.replace('data:image/svg+xml;utf8,', ''));
        await navigator.clipboard.writeText(svgCode);
      } else {
        await navigator.clipboard.writeText(generatedImageUrl);
      }
      setCopiedImageAlert(true);
      playSound('click');
      setTimeout(() => setCopiedImageAlert(false), 2000);
    } catch (e) {
      console.warn("Clipboard copy error:", e);
    }
  };

  const handleAttachImage = () => {
    if (!generatedImageUrl) return;
    if (imageTarget === 'new') {
      setNewDiagram(generatedImageUrl);
    } else if (imageTarget === 'edit' && editingNote) {
      setEditDiagram(generatedImageUrl);
    } else if (imageTarget === 'view' && viewingNote) {
      updateNote(viewingNote.id, { diagram: generatedImageUrl });
      setViewingNote({ ...viewingNote, diagram: generatedImageUrl });
    }
    setShowImageGenerator(false);
    playSound('complete');
  };

  // Search Places / Study Centers (Google Maps Grounding)
  const handleSearchPlaces = async () => {
    if (!placesQuery.trim()) return;
    setSearchingPlaces(true);
    setPlacesResults(null);
    setModalError(null);
    playSound('click');

    try {
      const res = await fetch('/api/places-search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: placesQuery.trim(),
          location: placesLocation.trim() || undefined
        })
      });
      const data = await res.json();
      if (data.success) {
        setPlacesResults({ text: data.text, metadata: data.groundingMetadata });
        playSound('complete');
      } else {
        setModalError(data.error || 'Places search failed. Please try a different query.');
      }
    } catch (e: any) {
      setModalError(`Places search error: ${e.message}`);
    } finally {
      setSearchingPlaces(false);
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newTitle.trim() && newContent.trim()) {
      playSound('complete');
      await addNote(newTitle.trim(), newContent.trim(), newDiagram, 'manual');
      setNewTitle('');
      setNewContent('');
      setNewDiagram(undefined);
      setIsAdding(false);
    }
  };

  const handleStartEdit = (note: Note) => {
    playSound('click');
    setEditingNote(note);
    setEditTitle(note.title);
    setEditContent(note.content);
    setEditDiagram(note.diagram);
    setViewingNote(null);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingNote && editTitle.trim() && editContent.trim()) {
      playSound('complete');
      await updateNote(editingNote.id, {
        title: editTitle.trim(),
        content: editContent.trim(),
        diagram: editDiagram
      });
      setEditingNote(null);
    }
  };

  const handleDelete = async (id: string) => {
    playSound('click');
    await deleteNote(id);
    setDeletingId(null);
    if (viewingNote?.id === id) setViewingNote(null);
    if (editingNote?.id === id) setEditingNote(null);
  };

  const handleCopy = (note: Note) => {
    playSound('click');
    navigator.clipboard.writeText(`${note.title}\n\n${note.content}`);
    setCopiedId(note.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleOpenInCanvas = (note: Note) => {
    playSound('click');
    openNoteInCanvas(note);
    if (onNavigate) {
      onNavigate('voice');
    }
  };

  const parsedDiagram = useMemo(() => {
    if (!viewingNote?.diagram) return null;
    try {
      const data = JSON.parse(viewingNote.diagram);
      if (data && Array.isArray(data.nodes) && Array.isArray(data.edges)) {
        return data;
      }
    } catch (e) {}
    return null;
  }, [viewingNote]);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const handleSpeakNote = (text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }
    const clean = text
      .replace(/\[interactive_[^\]]*\]/gi, '')
      .replace(/\[circuit:[^\]]*\]/gi, '')
      .replace(/\[flowchart:[^\]]*\]/gi, '')
      .replace(/[#*`_~\[\]\(\)\$]/g, '')
      .replace(/✳️|📦|☁️|✨|⚡|•/g, '')
      .slice(0, 1600);
    const utterance = new SpeechSynthesisUtterance(clean);
    utterance.rate = 0.95;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const handleQuizOnNote = async (note: Note) => {
    playSound('click');
    try {
      await startQuiz(note.title, 5);
      if (onNavigate) {
        onNavigate('quiz_hub');
      }
    } catch (err) {
      console.error("Quiz start error:", err);
      if (onNavigate) {
        onNavigate('quiz_hub');
      }
    }
  };

  const handlePrintNote = () => {
    playSound('click');
    window.print();
  };

  const handleExportPDF = async (noteToExport?: Note) => {
    playSound('click');
    const targetNote = noteToExport || viewingNote;
    if (!targetNote) return;

    // If exporting from list card while not currently viewing it, view it first to mount ref
    if (!viewingNote && noteToExport) {
      setViewingNote(noteToExport);
      setIsExportingPDF(true);
      setExportStatusText('Loading notebook page...');
      setTimeout(async () => {
        await triggerElementExport(noteToExport);
      }, 350);
      return;
    }

    await triggerElementExport(targetNote);
  };

  const triggerElementExport = async (note: Note) => {
    if (!notebookPageRef.current) {
      console.warn("Notebook element ref not mounted for PDF export");
      setIsExportingPDF(false);
      setExportStatusText(null);
      return;
    }

    setIsExportingPDF(true);
    setExportStatusText('Rendering notebook textures...');

    try {
      await exportNotebookElementToPDF(notebookPageRef.current, {
        filename: `${note.title}_Notebook_Sheet`,
        theme: paperTheme,
        onProgress: (stage) => setExportStatusText(stage),
      });
      playSound('success');
    } catch (err) {
      console.error('Failed to export stylized notebook PDF:', err);
    } finally {
      setIsExportingPDF(false);
      setExportStatusText(null);
    }
  };

  const filteredNotes = useMemo(() => {
    return NOTES.filter(n => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch = !q || n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q);
      if (!matchesSearch) return false;
      if (selectedSubject === 'all') return true;
      return inferSubject(n) === selectedSubject;
    });
  }, [NOTES, searchQuery, selectedSubject]);

  return (
    <div className="h-full flex flex-col p-4 space-y-4 relative overflow-hidden bg-[#07090E] text-[#D7E2EE] font-mono">
      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {deletingId && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          >
            <div className="bg-[#0B1018] rounded-sm p-5 border border-rose-500/40 max-w-xs w-full space-y-3 text-center shadow-[0_0_30px_rgba(244,63,94,0.15)]">
              <div className="w-10 h-10 rounded-sm bg-rose-950/40 text-rose-400 flex items-center justify-center mx-auto border border-rose-500/30">
                <Trash2 className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-[#D7E2EE] uppercase tracking-wider">
                DELETE NOTE?
              </h3>
              <p className="text-xs text-[#8292A6] font-sans">
                Are you sure you want to delete this notebook page from system storage?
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
                  [ DELETE ]
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {/* Edit Note Modal with Voice Dictation & Image Attachment */}
        {editingNote && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 flex items-center justify-center bg-[#07090E]/80 backdrop-blur-sm p-4 font-mono"
          >
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[#0B1018] rounded-sm p-5 border border-[rgba(0,217,255,0.25)] max-w-lg w-full space-y-4 max-h-[90vh] overflow-y-auto shadow-[0_0_30px_rgba(0,217,255,0.08)] text-[#D7E2EE]"
            >
              <div className="flex justify-between items-center pb-2 border-b border-[rgba(0,217,255,0.18)]">
                <div className="flex items-center gap-2">
                  <Edit3 className="w-4 h-4 text-[#00D9FF]" />
                  <h3 className="text-sm font-bold text-[#D7E2EE] uppercase tracking-wider">
                    EDIT NOTE DIRECTIVE
                  </h3>
                </div>
                <button
                  onClick={() => setEditingNote(null)}
                  className="w-7 h-7 rounded-xs bg-[#0E151E] border border-[rgba(0,217,255,0.2)] flex items-center justify-center text-[#8292A6] hover:text-[#00D9FF] hover:border-[rgba(0,217,255,0.45)] transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSaveEdit} className="space-y-3.5">
                <div className="relative">
                  <input 
                    type="text" 
                    required
                    value={editTitle}
                    onChange={e => setEditTitle(e.target.value)}
                    className="w-full bg-[#07090E] border border-[rgba(0,217,255,0.2)] rounded-xs px-3 py-2 pr-10 text-xs text-[#D7E2EE] focus:outline-none focus:border-[#00D9FF]"
                    placeholder="Note Title"
                  />
                  <button
                    type="button"
                    onClick={() => isRecording && recordingTarget === 'edit_title' ? stopRecording() : startRecording('edit_title')}
                    className={`absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-xs transition-all ${
                      isRecording && recordingTarget === 'edit_title' ? 'bg-red-500 text-white animate-pulse' : 'text-[#8292A6] hover:text-[#00D9FF]'
                    }`}
                    title="Dictate Title by Voice"
                  >
                    <Mic className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="relative">
                  <textarea 
                    required
                    rows={8}
                    value={editContent}
                    onChange={e => setEditContent(e.target.value)}
                    className="w-full bg-[#07090E] border border-[rgba(0,217,255,0.2)] rounded-xs px-3 py-2 pb-8 text-xs text-[#D7E2EE] focus:outline-none focus:border-[#00D9FF] resize-none leading-relaxed"
                    placeholder="Note Content"
                  />
                  <div className="absolute right-2 bottom-2 flex items-center gap-1.5 bg-[#0E151E] px-2 py-1 rounded-xs border border-[rgba(0,217,255,0.2)] shadow-xs">
                    <button
                      type="button"
                      onClick={() => isRecording && recordingTarget === 'edit_content' ? stopRecording() : startRecording('edit_content')}
                      className={`flex items-center gap-1 px-2 py-0.5 rounded-xs text-[10px] uppercase font-bold transition-all ${
                        isRecording && recordingTarget === 'edit_content' ? 'bg-red-500 text-white animate-pulse' : 'bg-[#07090E] text-[#8292A6] hover:text-[#00D9FF]'
                      }`}
                      title="Dictate Note Content via Voice"
                    >
                      <Mic className="w-3 h-3" />
                      <span>{isRecording && recordingTarget === 'edit_content' ? 'Stop' : 'Voice'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setImageTarget('edit');
                        setImagePrompt(editTitle || 'Science diagram');
                        setShowImageGenerator(true);
                      }}
                      className="flex items-center gap-1 px-2 py-0.5 rounded-xs bg-[#07090E] text-[#00D9FF] hover:border-[rgba(0,217,255,0.45)] text-[10px] font-bold uppercase border border-[rgba(0,217,255,0.2)]"
                      title="Create AI Diagram / Illustration"
                    >
                      <ImageIcon className="w-3 h-3" />
                      <span>AI Art</span>
                    </button>
                  </div>
                </div>

                {editDiagram && (
                  <div className="p-2 rounded-xs bg-[#07090E] border border-[rgba(0,217,255,0.2)] relative">
                    <img src={editDiagram} alt="Attached Diagram" className="w-full max-h-32 object-contain rounded-xs" />
                    <button
                      type="button"
                      onClick={() => setEditDiagram(undefined)}
                      className="absolute top-3 right-3 p-1 rounded-xs bg-[#0E151E] text-rose-400 hover:bg-rose-500 hover:text-white border border-[rgba(0,217,255,0.2)] transition-colors shadow"
                      title="Remove Diagram"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                <div className="flex gap-3 pt-2">
                  <button 
                    type="button"
                    onClick={() => setEditingNote(null)} 
                    className="flex-1 py-2.5 rounded-xs border border-[rgba(0,217,255,0.2)] bg-[#0E151E] text-[#8292A6] text-xs font-bold uppercase tracking-wider hover:text-[#D7E2EE] hover:border-[rgba(0,217,255,0.45)] transition-colors"
                  >
                    CANCEL
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 py-2.5 rounded-xs bg-[#00D9FF] text-[#07090E] text-xs font-bold uppercase tracking-wider hover:bg-[#00B8D9] transition-all shadow-[0_0_15px_rgba(0,217,255,0.3)]"
                  >
                    SAVE CHANGES
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}

        {/* AI Image / Diagram Studio Modal */}
        {showImageGenerator && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#07090E]/80 backdrop-blur-sm p-3 sm:p-6 overflow-y-auto font-mono text-[#D7E2EE]"
          >
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 10 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 10 }}
              className="bg-[#0B1018] rounded-sm p-5 sm:p-6 border border-[rgba(0,217,255,0.25)] max-w-2xl w-full space-y-4 shadow-[0_0_30px_rgba(0,217,255,0.1)] my-auto"
            >
              {/* Modal Header */}
              <div className="flex justify-between items-center pb-3 border-b border-[rgba(0,217,255,0.18)]">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xs bg-[#0E151E] border border-[rgba(0,217,255,0.3)] flex items-center justify-center text-[#00D9FF] shadow-[0_0_10px_rgba(0,217,255,0.1)]">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[#D7E2EE] uppercase tracking-wider flex items-center gap-2">
                      AI SCHEMATIC & VISUAL STUDIO
                      <span className="text-[9px] px-2 py-0.5 rounded-xs bg-[#0E151E] text-[#00D9FF] font-bold border border-[rgba(0,217,255,0.25)]">
                        IMAGEN 3 + VECTOR CORE
                      </span>
                    </h3>
                    <p className="text-[11px] text-[#8292A6]">
                      Render textbook schematics, optics ray diagrams, molecular pathways, or circuit topologies
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowImageGenerator(false)}
                  className="w-7 h-7 rounded-xs bg-[#0E151E] border border-[rgba(0,217,255,0.2)] flex items-center justify-center text-[#8292A6] hover:text-[#00D9FF] hover:border-[rgba(0,217,255,0.45)] transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Error Message */}
              {modalError && (
                <div className="p-3 rounded-xs bg-rose-950/30 border border-rose-500/40 text-rose-300 text-xs flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <span className="font-bold uppercase">[SYS_ALERT]:</span>
                    <span>{modalError}</span>
                  </div>
                  <button onClick={() => setModalError(null)} className="text-rose-400 font-bold ml-2 hover:text-rose-200">✕</button>
                </div>
              )}

              {/* Quick Academic Presets */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px] font-bold text-[#8292A6] uppercase">
                  <span className="flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5 text-[#00D9FF]" />
                    TECHNICAL PRESETS:
                  </span>
                  <span className="text-[10px] text-[#536174]">Click to load directive</span>
                </div>
                <div className="flex flex-wrap gap-1.5 max-h-20 overflow-y-auto pr-1 hide-scrollbar">
                  {[
                    { label: "🔊 Sound Wave", prompt: "Longitudinal sound wave showing compression and rarefaction with wavelength λ and vibrating tuning fork labeled" },
                    { label: "🔬 Convex Lens Rays", prompt: "Convex lens ray diagram showing principal axis, optical center, focal points F and 2F, and formation of real inverted image" },
                    { label: "🧬 DNA Double Helix", prompt: "DNA double helix diagram with sugar-phosphate backbone and labeled adenine, thymine, guanine, cytosine base pairs" },
                    { label: "⚛️ Bohr Atomic Model", prompt: "Bohr atomic model showing nucleus with protons and neutrons, surrounded by K, L, M electron shells" },
                    { label: "🦠 Animal Cell", prompt: "Animal cell diagram with labeled nucleus, mitochondria, endoplasmic reticulum, ribosomes, and cell membrane" },
                    { label: "🧲 Magnetic Field", prompt: "Bar magnet magnetic field lines showing North and South poles with directional field vectors" },
                    { label: "⚡ Ohm's Circuit", prompt: "Electric circuit diagram with battery source, resistor R, switch, ammeter in series, and voltmeter in parallel" },
                    { label: "📐 Projectile Motion", prompt: "Parabolic trajectory of projectile motion with initial velocity vector v0, launch angle θ, max height H, and horizontal range R" }
                  ].map((p, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleGenerateImage(p.prompt)}
                      className="px-2.5 py-1 rounded-xs text-[11px] font-mono bg-[#0E151E] hover:bg-[#07090E] text-[#8292A6] hover:text-[#00D9FF] border border-[rgba(0,217,255,0.18)] hover:border-[rgba(0,217,255,0.45)] transition-all text-left flex items-center gap-1"
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Prompt Textarea */}
              <div className="space-y-1.5">
                <div className="relative">
                  <textarea
                    rows={3}
                    value={imagePrompt}
                    onChange={e => setImagePrompt(e.target.value)}
                    placeholder="Describe scientific illustration or schematic (e.g. Reflection and refraction of light ray at boundary with normal line)..."
                    className="w-full bg-[#07090E] border border-[rgba(0,217,255,0.2)] rounded-xs p-3 pr-10 text-xs text-[#D7E2EE] focus:outline-none focus:border-[#00D9FF] resize-none transition-all placeholder:text-[#536174]"
                  />
                  {recordingTarget === 'new_content' ? (
                    <button
                      type="button"
                      onClick={stopRecording}
                      className="absolute right-3 top-3 w-6 h-6 rounded-xs bg-rose-500 text-white flex items-center justify-center animate-pulse"
                      title="Stop voice dictation"
                    >
                      <MicOff className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => startRecording('new_content')}
                      className="absolute right-3 top-3 w-6 h-6 rounded-xs text-[#536174] hover:text-[#00D9FF] hover:bg-[#0E151E] flex items-center justify-center transition-colors"
                      title="Speak prompt"
                    >
                      <Mic className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Controls Row: Aspect Ratio, Style & Canvas Theme */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {/* Aspect Ratio */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-[#536174]">
                    Aspect Ratio
                  </label>
                  <div className="grid grid-cols-4 gap-1">
                    {(['1:1', '16:9', '4:3', '9:16'] as const).map(ar => (
                      <button
                        key={ar}
                        type="button"
                        onClick={() => setImageAspectRatio(ar)}
                        className={`py-1 rounded-xs text-[10px] font-bold uppercase border transition-all ${
                          imageAspectRatio === ar 
                            ? 'bg-[#00D9FF] text-[#07090E] border-[#00D9FF] shadow-[0_0_8px_rgba(0,217,255,0.3)]' 
                            : 'bg-[#0E151E] text-[#8292A6] border-[rgba(0,217,255,0.18)] hover:border-[rgba(0,217,255,0.4)] hover:text-[#D7E2EE]'
                        }`}
                      >
                        {ar}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Visual Style */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-[#536174]">
                    Diagram Style
                  </label>
                  <select
                    value={imageStyle}
                    onChange={e => setImageStyle(e.target.value as any)}
                    className="w-full py-1.5 px-2.5 rounded-xs bg-[#0E151E] border border-[rgba(0,217,255,0.2)] text-xs text-[#D7E2EE] font-bold uppercase focus:outline-none focus:border-[#00D9FF]"
                  >
                    <option value="scientific_diagram">Academic Schematic (Vectors & Labels)</option>
                    <option value="textbook">Color Textbook Illustration</option>
                    <option value="blueprint">Engineering Blueprint</option>
                    <option value="realistic">Realistic 3D Render</option>
                    <option value="chalkboard">Classroom Chalkboard</option>
                  </select>
                </div>

                {/* Canvas Theme */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-[#536174]">
                    Canvas Theme
                  </label>
                  <div className="grid grid-cols-3 gap-1">
                    {[
                      { id: 'dark', label: 'Command' },
                      { id: 'notebook', label: 'Matrix' },
                      { id: 'light', label: 'Inverted' }
                    ].map(t => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setImageTheme(t.id as any)}
                        className={`py-1 rounded-xs text-[10px] font-bold uppercase border transition-all ${
                          imageTheme === t.id 
                            ? 'bg-[#00D9FF] text-[#07090E] border-[#00D9FF]' 
                            : 'bg-[#0E151E] text-[#8292A6] border-[rgba(0,217,255,0.18)] hover:border-[rgba(0,217,255,0.4)]'
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Generate Button */}
              <button
                onClick={() => handleGenerateImage()}
                disabled={generatingImage || !imagePrompt.trim()}
                className="w-full py-2.5 rounded-xs bg-[#00D9FF] hover:bg-[#00B8D9] text-[#07090E] text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 disabled:opacity-50 transition-all shadow-[0_0_15px_rgba(0,217,255,0.3)]"
              >
                {generatingImage ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>RENDERING VISUAL ASSET (SYNTHESIZING VECTORS)...</span>
                  </>
                ) : (
                  <>
                    <Wand2 className="w-4 h-4" />
                    <span>GENERATE SCHEMATIC ASSET</span>
                  </>
                )}
              </button>

              {/* Generated Result Preview Card */}
              {generatedImageUrl && (
                <div className="space-y-3 pt-3 border-t border-[rgba(0,217,255,0.18)]">
                  <div className="relative group bg-[#07090E] rounded-xs border border-[rgba(0,217,255,0.25)] overflow-hidden p-2 flex flex-col items-center justify-center shadow-[0_0_20px_rgba(0,217,255,0.05)]">
                    <img 
                      src={generatedImageUrl} 
                      alt="Generated Preview" 
                      className="max-h-60 w-auto object-contain rounded-xs cursor-pointer"
                      onClick={() => setIsZoomedImage(true)}
                    />

                    {/* Metadata Header Badge */}
                    <div className="absolute top-3 left-3 flex items-center gap-1.5">
                      <span className="px-2 py-0.5 rounded-xs bg-[#0E151E] text-[#00D9FF] text-[9px] font-bold border border-[rgba(0,217,255,0.25)] uppercase">
                        {imageMeta?.model ? `Engine: ${imageMeta.model}` : 'Visual Asset'}
                      </span>
                      {imageMeta?.title && (
                        <span className="px-2 py-0.5 rounded-xs bg-[#0B1018] text-[#D7E2EE] text-[9px] font-bold border border-[rgba(0,217,255,0.2)] max-w-[200px] truncate uppercase">
                          {imageMeta.title}
                        </span>
                      )}
                    </div>

                    {/* Quick overlay buttons */}
                    <div className="absolute top-3 right-3 flex items-center gap-1.5 opacity-90 group-hover:opacity-100 transition-opacity">
                      <button
                        type="button"
                        onClick={() => setIsZoomedImage(true)}
                        className="p-1.5 rounded-xs bg-[#0E151E] text-[#00D9FF] hover:border-[rgba(0,217,255,0.5)] border border-[rgba(0,217,255,0.2)] transition-colors"
                        title="Zoom Fullscreen"
                      >
                        <Maximize2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Actions Bar */}
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={handleAttachImage}
                      className="flex-1 py-2 rounded-xs bg-[#00D9FF] text-[#07090E] text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 hover:bg-[#00B8D9] shadow-[0_0_12px_rgba(0,217,255,0.3)] transition-colors"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>ATTACH TO DIRECTIVE</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleDownloadImage}
                      className="px-3 py-2 rounded-xs bg-[#0E151E] hover:bg-[#07090E] text-[#8292A6] hover:text-[#00D9FF] text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 border border-[rgba(0,217,255,0.2)] transition-colors"
                      title="Download image file"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>SAVE FILE</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleCopyImage}
                      className="px-3 py-2 rounded-xs bg-[#0E151E] hover:bg-[#07090E] text-[#8292A6] hover:text-[#00D9FF] text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 border border-[rgba(0,217,255,0.2)] transition-colors"
                      title="Copy image or SVG markup"
                    >
                      {copiedImageAlert ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                          <span className="text-emerald-400">COPIED</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>COPY</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </motion.div>

            {/* Fullscreen Image Zoom Overlay */}
            {isZoomedImage && generatedImageUrl && (
              <div 
                className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
                onClick={() => setIsZoomedImage(false)}
              >
                <div className="relative max-w-4xl w-full max-h-[90vh] flex flex-col items-center justify-center">
                  <img 
                    src={generatedImageUrl} 
                    alt="Zoomed Diagram" 
                    className="max-h-[85vh] max-w-full object-contain rounded-2xl shadow-2xl border border-white/20" 
                  />
                  <div className="mt-3 flex items-center gap-3">
                    <button
                      onClick={handleDownloadImage}
                      className="px-4 py-1.5 rounded-xl bg-white text-slate-900 text-xs font-bold flex items-center gap-2 hover:bg-slate-100"
                    >
                      <Download className="w-4 h-4" />
                      Download High-Res
                    </button>
                    <button
                      onClick={() => setIsZoomedImage(false)}
                      className="px-4 py-1.5 rounded-xl bg-slate-800 text-white text-xs font-bold hover:bg-slate-700"
                    >
                      Close
                    </button>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        )}

        {/* Google Maps Study Spots Modal */}
        {showPlacesModal && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 flex items-center justify-center bg-[#07090E]/80 backdrop-blur-sm p-4 font-mono text-[#D7E2EE]"
          >
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[#0B1018] rounded-sm p-5 border border-[rgba(0,217,255,0.25)] max-w-lg w-full space-y-4 max-h-[85vh] overflow-y-auto shadow-[0_0_30px_rgba(0,217,255,0.1)]"
            >
              <div className="flex justify-between items-center pb-2 border-b border-[rgba(0,217,255,0.18)]">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-[#00D9FF]" />
                  <h3 className="text-sm font-bold text-[#D7E2EE] uppercase tracking-wider">
                    MAPS TELEMETRY & LOCATIONS
                  </h3>
                </div>
                <button
                  onClick={() => setShowPlacesModal(false)}
                  className="w-7 h-7 rounded-xs bg-[#0E151E] border border-[rgba(0,217,255,0.2)] flex items-center justify-center text-[#8292A6] hover:text-[#00D9FF] hover:border-[rgba(0,217,255,0.45)] transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3">
                <p className="text-[11px] text-[#8292A6]">
                  Locate research facilities, regional libraries, planetariums, or quiet workstations via Google Maps Platform grounding:
                </p>
                {modalError && (
                  <div className="p-2.5 rounded-xs bg-rose-950/30 border border-rose-500/40 text-rose-300 text-xs flex justify-between items-center">
                    <span>{modalError}</span>
                    <button onClick={() => setModalError(null)} className="text-rose-400 font-bold ml-2">✕</button>
                  </div>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={placesQuery}
                    onChange={e => setPlacesQuery(e.target.value)}
                    placeholder="Search e.g. Science Library"
                    className="w-full bg-[#07090E] border border-[rgba(0,217,255,0.2)] rounded-xs px-3 py-2 text-xs text-[#D7E2EE] focus:outline-none focus:border-[#00D9FF]"
                  />
                  <input
                    type="text"
                    value={placesLocation}
                    onChange={e => setPlacesLocation(e.target.value)}
                    placeholder="Sector / City"
                    className="w-full bg-[#07090E] border border-[rgba(0,217,255,0.2)] rounded-xs px-3 py-2 text-xs text-[#D7E2EE] focus:outline-none focus:border-[#00D9FF]"
                  />
                </div>

                <button
                  onClick={handleSearchPlaces}
                  disabled={searchingPlaces || !placesQuery.trim()}
                  className="w-full py-2.5 rounded-xs bg-[#00D9FF] hover:bg-[#00B8D9] text-[#07090E] text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 disabled:opacity-50 shadow-[0_0_15px_rgba(0,217,255,0.3)] transition-all"
                >
                  {searchingPlaces ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>QUERYING MAPS TELEMETRY...</span>
                    </>
                  ) : (
                    <>
                      <MapPin className="w-4 h-4" />
                      <span>EXECUTE GEO-SEARCH</span>
                    </>
                  )}
                </button>

                {placesResults && (
                  <div className="mt-3 p-3.5 bg-[#07090E] rounded-xs border border-[rgba(0,217,255,0.2)] text-xs text-[#D7E2EE] whitespace-pre-wrap leading-relaxed max-h-60 overflow-y-auto">
                    {placesResults.text}
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header Bar: Command Center Knowledge Console */}
      <div className="flex flex-wrap items-center justify-between gap-3 shrink-0 pb-3 border-b border-[rgba(0,217,255,0.18)]">
        <div className="flex items-center gap-3">
          <button 
            onClick={onBack} 
            className="w-9 h-9 rounded-sm bg-[#0E151E] hover:bg-[#07090E] flex justify-center items-center transition-colors border border-[rgba(0,217,255,0.2)] text-[#8292A6] hover:text-[#00D9FF]"
            title="Go Back"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#00D9FF] animate-pulse" />
              <p className="text-[9px] font-bold tracking-widest text-[#00D9FF] uppercase">KNOWLEDGE ARCHIVE</p>
              <span className="px-1.5 py-0.2 rounded-xs bg-[#0E151E] text-[#00D9FF] border border-[rgba(0,217,255,0.25)] text-[9px] font-mono font-bold">
                {NOTES.length} NODES
              </span>
            </div>
            <h1 className="text-sm sm:text-base font-bold tracking-wider text-[#D7E2EE] uppercase">
              OPERATIVE NOTES & SCHEMATICS
            </h1>
          </div>
        </div>

        {/* Paper Theme & Action Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Paper Theme Quick Selector */}
          <div className="flex items-center bg-[#0B1018] rounded-sm p-1 border border-[rgba(0,217,255,0.18)] gap-1">
            <span className="text-[9px] font-bold text-[#8292A6] px-1.5 hidden sm:inline uppercase">
              THEME:
            </span>
            {PAPER_THEMES.map(t => (
              <button
                key={t.id}
                onClick={() => handleSetPaperTheme(t.id)}
                className={`flex items-center gap-1 px-2 py-1 rounded-xs text-xs font-mono transition-all ${
                  paperTheme === t.id 
                    ? 'bg-[#0E151E] text-[#00D9FF] border border-[#00D9FF] font-bold shadow-[0_0_8px_rgba(0,217,255,0.2)]' 
                    : 'text-[#8292A6] hover:text-[#D7E2EE]'
                }`}
                title={`${t.label}: ${t.desc}`}
              >
                <span>{t.icon}</span>
                <span className="hidden md:inline text-[10px] uppercase">{t.label.split(' ')[0]}</span>
              </button>
            ))}
          </div>

          <button
            onClick={() => {
              setPlacesQuery('Public study library');
              setShowPlacesModal(true);
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-[#0E151E] border border-emerald-500/30 text-emerald-400 text-xs font-bold tracking-wider hover:bg-emerald-950/40 transition-all uppercase"
            title="Find Study Libraries via Google Maps"
          >
            <MapPin className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">LIBRARY</span>
          </button>

          {onNavigate && (
            <button 
              onClick={() => onNavigate('canvas')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-[#0E151E] border border-[rgba(0,217,255,0.3)] text-[#00D9FF] text-xs font-bold tracking-wider hover:bg-[#00D9FF] hover:text-[#07090E] transition-all cursor-pointer uppercase"
              title="Open AI Text Canvas"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">CANVAS</span>
            </button>
          )}

          <button 
            onClick={() => {
              playSound('click');
              setIsAdding(prev => !prev);
            }}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-sm bg-[#00D9FF] hover:bg-[#00B8D9] text-[#07090E] text-xs font-bold tracking-wider uppercase shadow-[0_0_12px_rgba(0,217,255,0.3)] transition-all active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>NEW NOTE</span>
          </button>
        </div>
      </div>

      {/* Subject Divider Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto hide-scrollbar shrink-0 py-1">
        {SUBJECT_TABS.map(tab => {
          const count = tab.id === 'all' 
            ? NOTES.length 
            : NOTES.filter(n => inferSubject(n) === tab.id).length;
          const isSelected = selectedSubject === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => {
                playSound('click');
                setSelectedSubject(tab.id);
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-sm text-xs font-mono font-semibold transition-all whitespace-nowrap shrink-0 border ${
                isSelected 
                  ? 'bg-[#0E151E] text-[#00D9FF] border-[#00D9FF] shadow-[0_0_10px_rgba(0,217,255,0.15)]' 
                  : 'bg-[#0B1018] text-[#8292A6] hover:text-[#D7E2EE] border-[rgba(0,217,255,0.12)] hover:border-[rgba(0,217,255,0.3)]'
              }`}
            >
              <span>{tab.icon}</span>
              <span className="uppercase text-[11px]">{tab.label.split('(')[0].trim()}</span>
              <span className={`px-1.5 py-0.2 rounded-xs text-[9px] font-mono ${
                isSelected ? 'bg-[#00D9FF] text-[#07090E] font-bold' : 'bg-[#07090E] text-[#8292A6]'
              }`}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Search Bar */}
      <div className="flex items-center gap-2 shrink-0">
        <div className="relative flex-1">
          <Search className="w-3.5 h-3.5 text-[#536174] absolute left-3 top-1/2 -translate-y-1/2" />
          <input 
            type="text"
            placeholder="Search notes, formulas, topics, and schematics..."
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
      </div>

      {/* Add New Note Expandable Form */}
      <AnimatePresence>
        {isAdding && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="rounded-sm p-4 border border-[rgba(0,217,255,0.25)] bg-[#0B1018] shadow-[0_0_20px_rgba(0,217,255,0.06)] flex flex-col gap-3 overflow-hidden shrink-0 font-mono text-[#D7E2EE]"
          >
            <div className="flex justify-between items-center pb-2 border-b border-[rgba(0,217,255,0.18)]">
              <span className="text-[11px] font-bold tracking-widest text-[#00D9FF] uppercase flex items-center gap-1.5">
                📝 NEW ARCHIVE ENTRY / নতুন পাতা
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setImageTarget('new');
                    setImagePrompt(newTitle || 'Academic science diagram');
                    setShowImageGenerator(true);
                  }}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-xs bg-[#0E151E] text-[#00D9FF] border border-[rgba(0,217,255,0.25)] text-[10px] font-bold uppercase hover:bg-[#07090E]"
                >
                  <ImageIcon className="w-3 h-3" />
                  <span>AI Image</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsAdding(false)}
                  className="w-6 h-6 rounded-xs bg-[#0E151E] border border-[rgba(0,217,255,0.2)] flex items-center justify-center text-[#8292A6] hover:text-[#00D9FF]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="space-y-3">
              <div className="relative">
                <input 
                  type="text" 
                  placeholder="টপিক বা শিরোনাম (e.g. শব্দ ও তরঙ্গ / নিউটনের গতিসূত্র)..." 
                  value={newTitle}
                  onChange={e => setNewTitle(e.target.value)}
                  className="w-full bg-[#07090E] border border-[rgba(0,217,255,0.2)] rounded-xs px-3 py-2 pr-10 text-xs text-[#D7E2EE] placeholder:text-[#536174] focus:outline-none focus:border-[#00D9FF]"
                />
                <button
                  type="button"
                  onClick={() => isRecording && recordingTarget === 'new_title' ? stopRecording() : startRecording('new_title')}
                  className={`absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-xs transition-all ${
                    isRecording && recordingTarget === 'new_title' ? 'bg-red-500 text-white animate-pulse' : 'text-[#8292A6] hover:text-[#00D9FF]'
                  }`}
                  title="Dictate Title via Voice"
                >
                  <Mic className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="relative">
                <textarea 
                  placeholder="খাতার লেখার বিষয়বস্তু (Write or dictate your study notes, definitions, formulas)..." 
                  rows={4}
                  value={newContent}
                  onChange={e => setNewContent(e.target.value)}
                  className="w-full bg-[#07090E] border border-[rgba(0,217,255,0.2)] rounded-xs px-3 py-2 pb-8 text-xs text-[#D7E2EE] placeholder:text-[#536174] focus:outline-none focus:border-[#00D9FF] resize-none leading-relaxed"
                />
                <button
                  type="button"
                  onClick={() => isRecording && recordingTarget === 'new_content' ? stopRecording() : startRecording('new_content')}
                  className={`absolute right-2.5 bottom-2.5 flex items-center gap-1 px-2.5 py-1 rounded-xs text-[10px] font-bold uppercase transition-all ${
                    isRecording && recordingTarget === 'new_content' ? 'bg-red-500 text-white animate-pulse' : 'bg-[#0E151E] text-[#8292A6] hover:text-[#00D9FF] border border-[rgba(0,217,255,0.2)]'
                  }`}
                  title="Voice Dictate Note Content"
                >
                  <Mic className="w-3 h-3" />
                  <span>{isRecording && recordingTarget === 'new_content' ? 'Stop Voice' : 'Voice Dictate'}</span>
                </button>
              </div>

              {newDiagram && (
                <div className="p-2 rounded-xs bg-[#07090E] border border-[rgba(0,217,255,0.2)] relative">
                  <img src={newDiagram} alt="Attached Diagram" className="w-full max-h-32 object-contain rounded-xs" />
                  <button
                    type="button"
                    onClick={() => setNewDiagram(undefined)}
                    className="absolute top-3 right-3 p-1 rounded-xs bg-[#0E151E] text-rose-400 hover:bg-rose-500 hover:text-white border border-[rgba(0,217,255,0.2)] transition-colors shadow"
                    title="Remove"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>

            <div className="flex gap-2 pt-1">
              <button 
                type="button"
                onClick={() => setIsAdding(false)} 
                className="flex-1 py-2.5 rounded-xs border border-[rgba(0,217,255,0.2)] bg-[#0E151E] text-[#8292A6] text-xs font-bold uppercase tracking-wider hover:text-[#D7E2EE] transition-colors"
              >
                CANCEL
              </button>
              <button 
                type="button"
                onClick={handleAdd} 
                className="flex-1 py-2.5 rounded-xs bg-[#00D9FF] text-[#07090E] text-xs font-bold uppercase tracking-wider shadow-[0_0_15px_rgba(0,217,255,0.3)] hover:bg-[#00B8D9] transition-colors"
              >
                SAVE PAGE
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Viewing Note Modal */}
      <AnimatePresence>
        {viewingNote && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute inset-0 z-40 bg-[#07090E] text-[#D7E2EE] font-mono flex flex-col"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 p-3 sm:p-4 border-b border-[rgba(0,217,255,0.18)] bg-[#0B1018] shrink-0">
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => {
                    if (isSpeaking) {
                      window.speechSynthesis?.cancel();
                      setIsSpeaking(false);
                    }
                    setViewingNote(null);
                  }}
                  className="w-8 h-8 rounded-sm bg-[#0E151E] flex justify-center items-center hover:bg-[#07090E] transition-colors border border-[rgba(0,217,255,0.2)] text-[#8292A6] hover:text-[#00D9FF]"
                  title="Back to Notebook"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#00D9FF] animate-pulse" />
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#00D9FF]">
                      {SUBJECT_TABS.find(s => s.id === inferSubject(viewingNote))?.label.split('(')[0].trim() || 'General Note'}
                    </span>
                  </div>
                  <h2 className="text-xs sm:text-sm font-bold text-[#D7E2EE] max-w-[200px] sm:max-w-xs truncate uppercase">
                    {viewingNote.title}
                  </h2>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 font-mono">
                {/* Paper Theme Selector */}
                <div className="flex items-center bg-[#0E151E] rounded-xs p-0.5 border border-[rgba(0,217,255,0.2)]">
                  {PAPER_THEMES.map(t => (
                    <button
                      key={t.id}
                      onClick={() => handleSetPaperTheme(t.id)}
                      className={`px-2 py-1 rounded-xs text-[11px] transition-all ${
                        paperTheme === t.id 
                          ? 'bg-[#00D9FF] text-[#07090E] font-bold shadow-xs' 
                          : 'text-[#8292A6] hover:text-[#00D9FF]'
                      }`}
                      title={t.label}
                    >
                      {t.icon}
                    </button>
                  ))}
                </div>

                {/* Font Size Adjuster */}
                <div className="flex items-center bg-[#0E151E] rounded-xs p-0.5 border border-[rgba(0,217,255,0.2)]">
                  {(['small', 'normal', 'large'] as const).map(sz => (
                    <button
                      key={sz}
                      onClick={() => setFontSize(sz)}
                      className={`px-1.5 py-0.5 text-[10px] font-mono rounded-xs transition-colors ${
                        fontSize === sz ? 'bg-[#00D9FF] text-[#07090E] font-bold' : 'text-[#8292A6] hover:text-[#00D9FF]'
                      }`}
                      title={`${sz} text size`}
                    >
                      {sz === 'small' ? 'A' : sz === 'normal' ? 'A+' : 'A++'}
                    </button>
                  ))}
                </div>

                {/* Read Aloud */}
                <button
                  onClick={() => handleSpeakNote(viewingNote.content)}
                  className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xs text-xs font-bold uppercase tracking-wider transition-all border ${
                    isSpeaking 
                      ? 'bg-[#00D9FF] text-[#07090E] border-[#00D9FF] animate-pulse' 
                      : 'bg-[#0E151E] text-[#8292A6] hover:text-[#00D9FF] border-[rgba(0,217,255,0.2)] hover:border-[rgba(0,217,255,0.45)]'
                  }`}
                  title={isSpeaking ? 'Stop Reading' : 'Listen Note (Voice Audio)'}
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{isSpeaking ? 'HALT' : 'SPEAK'}</span>
                </button>

                {/* Practice Quiz */}
                <button
                  onClick={() => handleQuizOnNote(viewingNote)}
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-xs bg-[#0E151E] hover:bg-[#07090E] border border-[rgba(0,217,255,0.25)] text-[#00D9FF] text-xs font-bold uppercase tracking-wider transition-colors shadow-xs"
                  title="Generate Practice Quiz from this note"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">QUIZ</span>
                </button>

                {/* Stylized PDF Export */}
                <button
                  onClick={() => handleExportPDF()}
                  disabled={isExportingPDF}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xs text-xs font-bold uppercase tracking-wider transition-all border ${
                    isExportingPDF
                      ? 'bg-[#0E151E] text-[#00D9FF] border-[rgba(0,217,255,0.4)] cursor-wait'
                      : 'bg-[#0E151E] hover:bg-[#07090E] text-[#00D9FF] border-[rgba(0,217,255,0.25)] shadow-xs'
                  }`}
                  title="Export Stylized PDF document"
                >
                  {isExportingPDF ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-[#00D9FF]" />
                  ) : (
                    <Download className="w-3.5 h-3.5 text-[#00D9FF]" />
                  )}
                  <span className="hidden sm:inline">
                    {isExportingPDF ? (exportStatusText || 'PDF...') : 'PDF'}
                  </span>
                </button>

                {/* Print Sheet */}
                <button
                  onClick={handlePrintNote}
                  className="p-1.5 rounded-xs bg-[#0E151E] hover:bg-[#07090E] border border-[rgba(0,217,255,0.2)] text-[#8292A6] hover:text-[#00D9FF] transition-colors shadow-xs"
                  title="Print Document"
                >
                  <Printer className="w-3.5 h-3.5" />
                </button>

                <div className="flex items-center bg-[#0E151E] rounded-xs p-0.5 border border-[rgba(0,217,255,0.2)]">
                  <button
                    onClick={() => setNoteViewMode('rendered')}
                    className={`flex items-center gap-1 px-2 py-1 rounded-xs text-xs font-bold transition-colors uppercase ${
                      noteViewMode === 'rendered' ? 'bg-[#00D9FF] text-[#07090E]' : 'text-[#8292A6] hover:text-[#00D9FF]'
                    }`}
                    title="Rendered View"
                  >
                    <BookOpen className="w-3 h-3" />
                    <span className="hidden md:inline">FORMAT</span>
                  </button>
                  <button
                    onClick={() => setNoteViewMode('raw')}
                    className={`flex items-center gap-1 px-2 py-1 rounded-xs text-xs font-bold transition-colors uppercase ${
                      noteViewMode === 'raw' ? 'bg-[#00D9FF] text-[#07090E]' : 'text-[#8292A6] hover:text-[#00D9FF]'
                    }`}
                    title="Raw Markdown View"
                  >
                    <Code className="w-3 h-3" />
                  </button>
                </div>

                <button
                  onClick={() => setShowAIAssistant(prev => !prev)}
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-xs bg-[#0E151E] hover:bg-[#07090E] border border-[rgba(0,217,255,0.25)] text-[#00D9FF] text-xs font-bold tracking-wider uppercase transition-colors shadow-xs"
                  title="AI Study Assistant"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span className="hidden md:inline">AI TOOLS</span>
                </button>

                <button
                  onClick={() => handleCopy(viewingNote)}
                  className="p-1.5 rounded-xs bg-[#0E151E] hover:bg-[#07090E] border border-[rgba(0,217,255,0.2)] text-[#8292A6] hover:text-[#00D9FF] transition-colors shadow-xs"
                  title="Copy Note"
                >
                  {copiedId === viewingNote.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>

                <button
                  onClick={() => handleStartEdit(viewingNote)}
                  className="p-1.5 rounded-xs bg-[#0E151E] hover:bg-[#07090E] border border-[rgba(0,217,255,0.25)] text-[#00D9FF] transition-colors shadow-xs"
                  title="Edit Note"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            
            {/* AI Assistant Toolbar */}
            <AnimatePresence>
              {showAIAssistant && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="bg-[#0B1018] border-b border-[rgba(0,217,255,0.18)] p-3.5 space-y-3 overflow-hidden shrink-0 font-mono"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[10px] font-bold tracking-wider text-[#00D9FF] uppercase flex items-center gap-1.5">
                      <Sparkles className="w-3 h-3" /> SYNAPSE AI SUITE:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        onClick={() => runAIEnhancement('summarize')}
                        className="px-2.5 py-1 rounded-xs bg-[#0E151E] hover:bg-[#07090E] border border-[rgba(0,217,255,0.2)] text-[#8292A6] hover:text-[#00D9FF] text-[11px] font-bold uppercase transition-all shadow-xs"
                      >
                        ⚡ Summary
                      </button>
                      <button
                        onClick={() => runAIEnhancement('study_sheet')}
                        className="px-2.5 py-1 rounded-xs bg-[#0E151E] hover:bg-[#07090E] border border-[rgba(0,217,255,0.2)] text-[#8292A6] hover:text-[#00D9FF] text-[11px] font-bold uppercase transition-all shadow-xs"
                      >
                        📖 Study-Sheet
                      </button>
                      <button
                        onClick={() => runAIEnhancement('fact_check')}
                        className="px-2.5 py-1 rounded-xs bg-[#0E151E] hover:bg-[#07090E] border border-[rgba(0,217,255,0.2)] text-[#8292A6] hover:text-[#00D9FF] text-[11px] font-bold uppercase transition-all shadow-xs flex items-center gap-1"
                      >
                        <Globe className="w-3 h-3" /> Web Grounding
                      </button>
                      <button
                        onClick={() => {
                          setPlacesQuery(viewingNote.title || 'Science library');
                          setShowPlacesModal(true);
                        }}
                        className="px-2.5 py-1 rounded-xs bg-[#0E151E] hover:bg-[#07090E] border border-[rgba(0,217,255,0.2)] text-[#8292A6] hover:text-[#00D9FF] text-[11px] font-bold uppercase transition-all shadow-xs flex items-center gap-1"
                      >
                        <MapPin className="w-3 h-3" /> Geo-Maps
                      </button>
                      <button
                        onClick={() => {
                          setImageTarget('view');
                          setImagePrompt(viewingNote.title);
                          setShowImageGenerator(true);
                        }}
                        className="px-2.5 py-1 rounded-xs bg-[#0E151E] hover:bg-[#07090E] border border-[rgba(0,217,255,0.2)] text-[#00D9FF] text-[11px] font-bold uppercase transition-all shadow-xs flex items-center gap-1"
                      >
                        <ImageIcon className="w-3 h-3" /> AI Visual
                      </button>
                    </div>
                  </div>

                  {aiLoading && (
                    <div className="flex items-center gap-2 p-3 bg-[#07090E] rounded-xs border border-[rgba(0,217,255,0.2)] text-xs text-[#00D9FF] shadow-xs">
                      <Loader2 className="w-4 h-4 animate-spin text-[#00D9FF]" />
                      <span>SYNAPSE ENGINE IS PROCESSING {aiActionType?.replace('_', ' ').toUpperCase()}...</span>
                    </div>
                  )}

                  {aiOutput && !aiLoading && (
                    <div className="p-3.5 bg-[#07090E] rounded-xs border border-[rgba(0,217,255,0.2)] shadow-xs max-h-60 overflow-y-auto space-y-2">
                      <div className="flex justify-between items-center text-[10px] text-[#8292A6] font-mono">
                        <span className="uppercase font-bold text-[#00D9FF]">SYNAPSE OUTPUT:</span>
                        <button
                          onClick={() => {
                            navigator.clipboard.writeText(aiOutput);
                            playSound('complete');
                          }}
                          className="hover:text-[#00D9FF] flex items-center gap-1 font-bold uppercase"
                        >
                          <Copy className="w-3 h-3" /> COPY
                        </button>
                      </div>
                      <div className="text-xs text-[#D7E2EE] whitespace-pre-wrap leading-relaxed">
                        {aiOutput}
                      </div>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            <div className="flex-1 overflow-y-auto p-3 sm:p-6 transition-colors bg-[#07090E]">
              <div 
                ref={notebookPageRef}
                data-notebook-export="true"
                className="max-w-4xl mx-auto p-5 sm:p-8 rounded-sm bg-[#0B1018] border border-[rgba(0,217,255,0.18)] shadow-[0_0_30px_rgba(0,217,255,0.03)] text-[#D7E2EE] font-mono transition-all relative notebook-print-sheet"
              >
                {/* Notebook Header Stamp */}
                <div className="pb-4 mb-5 border-b border-[rgba(0,217,255,0.18)] flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs px-2 py-0.5 rounded-xs font-mono font-bold bg-[#0E151E] text-[#00D9FF] border border-[rgba(0,217,255,0.25)]">
                      ENTRY #{NOTES.findIndex(n => n.id === viewingNote.id) + 1 || 1}
                    </span>
                    <span className="text-xs font-bold text-[#D7E2EE] uppercase">
                      {SUBJECT_TABS.find(s => s.id === inferSubject(viewingNote))?.label}
                    </span>
                    {viewingNote.source === 'canvas' && (
                      <span className="px-1.5 py-0.5 rounded-xs bg-[rgba(0,217,255,0.12)] text-[#00D9FF] border border-[rgba(0,217,255,0.3)] text-[10px] font-bold uppercase tracking-wider">
                        Canvas Synced
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2.5 text-xs text-[#8292A6] font-mono">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{new Date(viewingNote.date).toLocaleDateString()}</span>
                    </span>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#00D9FF] bg-[#0E151E] px-2 py-0.5 rounded-xs border border-[rgba(0,217,255,0.2)]">
                      DIRECTIVE
                    </span>
                  </div>
                </div>

                {/* Main Note Title */}
                <h1 className="text-xl sm:text-2xl font-bold font-mono uppercase tracking-wide mb-4 text-[#D7E2EE]">
                  {viewingNote.title}
                </h1>
                
                {noteViewMode === 'rendered' ? (
                  <div className="w-full">
                    <StudySheetRenderer 
                      content={viewingNote.content} 
                      theme="dark" 
                      fontSize={fontSize} 
                    />
                  </div>
                ) : (
                  <div className="prose prose-invert prose-sm max-w-none">
                    <p className="whitespace-pre-wrap leading-relaxed font-mono text-xs p-4 rounded-xs border border-[rgba(0,217,255,0.2)] bg-[#07090E] text-[#D7E2EE]">
                      {viewingNote.content}
                    </p>
                  </div>
                )}

                {viewingNote.diagram && !parsedDiagram && (
                  <div className="mt-8 pt-6 border-t border-[rgba(0,217,255,0.18)]">
                    <h3 className="text-xs font-bold tracking-widest text-[#00D9FF] mb-4 flex items-center gap-2 uppercase">
                      <ImageIcon className="w-4 h-4 text-[#00D9FF]" /> ATTACHED SCHEMATIC
                    </h3>
                    <div className="rounded-xs overflow-hidden p-2 bg-[#07090E] border border-[rgba(0,217,255,0.2)]">
                      <img src={viewingNote.diagram} alt="Visual Attachment" className="w-full h-auto object-contain rounded-xs" />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Notes List */}
      <div className="flex-1 flex flex-col min-h-0 space-y-2">
        <motion.div 
          initial="hidden"
          animate="show"
          variants={{
            hidden: { opacity: 0 },
            show: { opacity: 1, transition: { staggerChildren: 0.06 } }
          }}
          className="flex-1 overflow-y-auto space-y-3 hide-scrollbar pb-24 px-0.5"
        >
          {filteredNotes.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-8 space-y-3 opacity-80">
              <div className="w-12 h-12 rounded-sm bg-[#0B1018] border border-[rgba(0,217,255,0.2)] flex items-center justify-center text-[#00D9FF]">
                <FileText className="w-6 h-6" />
              </div>
              <p className="text-xs text-[#D7E2EE] font-bold tracking-widest uppercase">
                {searchQuery ? 'NO MATCHING RECORDS' : 'NO NOTES ARCHIVED'}
              </p>
              <p className="text-[11px] text-[#8292A6] max-w-xs font-sans leading-relaxed">
                Save drafts from the AI Text Canvas, generate study notes, or dictate notes via voice to sync to cloud storage.
              </p>
            </div>
          ) : (
            filteredNotes.map((note, index) => {
              const subject = inferSubject(note);
              const subjectMeta = SUBJECT_TABS.find(s => s.id === subject);
              const pageNumber = NOTES.findIndex(n => n.id === note.id) + 1 || index + 1;

              return (
                <motion.div 
                  layout
                  variants={{
                    hidden: { opacity: 0, y: 15, scale: 0.98 },
                    show: { opacity: 1, y: 0, scale: 1, transition: { type: "spring", stiffness: 350, damping: 25 } }
                  }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  key={note.id} 
                  onClick={() => setViewingNote(note)}
                  className="group relative rounded-sm p-4 flex flex-col gap-2.5 border border-[rgba(0,217,255,0.18)] hover:border-[rgba(0,217,255,0.45)] bg-[#0B1018] cursor-pointer transition-all shadow-[0_0_15px_rgba(0,0,0,0.5)] overflow-hidden"
                >
                  {/* Subtle cyan left margin indicator */}
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#00D9FF] shadow-[0_0_8px_rgba(0,217,255,0.6)]" />

                  <div className="flex items-start justify-between gap-2 z-10 pl-1.5">
                    <div className="flex items-center gap-2 min-w-0 flex-wrap">
                      <span className="px-2 py-0.5 rounded-xs bg-[#07090E] border border-[rgba(0,217,255,0.2)] text-[10px] font-mono font-bold text-[#00D9FF] shrink-0">
                        N.{pageNumber < 10 ? `0${pageNumber}` : pageNumber}
                      </span>
                      <span className="text-[10px] font-mono font-bold uppercase text-[#8292A6] shrink-0">
                        {subjectMeta?.label.split('(')[0].trim()}
                      </span>
                      <h3 className="font-bold text-xs sm:text-sm text-[#D7E2EE] truncate uppercase">
                        {note.title}
                      </h3>
                      {note.source === 'canvas' && (
                        <span className="px-1.5 py-0.5 rounded-xs bg-[#0E151E] border border-[rgba(0,217,255,0.3)] text-[#00D9FF] text-[8px] font-bold uppercase tracking-wider shrink-0">
                          Canvas
                        </span>
                      )}
                    </div>
                    
                    <div className="flex items-center gap-1 shrink-0" onClick={e => e.stopPropagation()}>
                      {/* Listen audio */}
                      <button
                        onClick={() => handleSpeakNote(note.content)}
                        className="w-7 h-7 rounded-xs flex items-center justify-center text-[#8292A6] hover:text-[#00D9FF] hover:bg-[#0E151E] transition-colors"
                        title="Listen to note audio"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                      {/* Quiz from note */}
                      <button
                        onClick={() => handleQuizOnNote(note)}
                        className="w-7 h-7 rounded-xs flex items-center justify-center text-[#8292A6] hover:text-emerald-400 hover:bg-[#0E151E] transition-colors"
                        title="Practice Quiz from this note"
                      >
                        <HelpCircle className="w-3.5 h-3.5" />
                      </button>
                      {/* Export Stylized PDF */}
                      <button
                        onClick={() => handleExportPDF(note)}
                        className="w-7 h-7 rounded-xs flex items-center justify-center text-[#8292A6] hover:text-[#00D9FF] hover:bg-[#0E151E] transition-colors"
                        title="Export Stylized PDF"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleOpenInCanvas(note)}
                        className="w-7 h-7 rounded-xs flex items-center justify-center text-[#8292A6] hover:text-[#00D9FF] hover:bg-[#0E151E] transition-colors"
                        title="Open in AI Canvas"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleCopy(note)}
                        className="w-7 h-7 rounded-xs flex items-center justify-center text-[#8292A6] hover:text-[#D7E2EE] hover:bg-[#0E151E] transition-colors"
                        title="Copy Note Content"
                      >
                        {copiedId === note.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                      <button
                        onClick={() => setDeletingId(note.id)}
                        className="w-7 h-7 rounded-xs flex items-center justify-center text-[#8292A6] hover:text-rose-400 hover:bg-rose-950/40 transition-colors"
                        title="Delete Note"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <p className="text-xs font-mono leading-relaxed text-[#8292A6] line-clamp-2 pl-1.5 font-normal">
                    {note.content}
                  </p>

                  <div className="flex justify-between items-center pt-2 border-t border-[rgba(0,217,255,0.1)] text-[10px] font-mono text-[#536174] pl-1.5">
                    <span className="flex items-center gap-1">
                      <Clock className="w-2.5 h-2.5" /> {new Date(note.date).toLocaleDateString()}
                    </span>
                    <div className="flex items-center gap-3">
                      <span className="text-[10px] text-[#8292A6]">
                        {note.content.split(/\s+/).filter(Boolean).length} words
                      </span>
                      {note.diagram && (
                        <span className="flex items-center gap-1 text-[#00D9FF] font-semibold">
                          <ImageIcon className="w-2.5 h-2.5" /> Visual Attached
                        </span>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })
          )}
        </motion.div>
      </div>
    </div>
  );
}
