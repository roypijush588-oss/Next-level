import React, { useState, useEffect } from 'react';
import { 
  Sparkles, Download, Save, Edit3, Maximize2, X, RefreshCw, AlertCircle, Loader2 
} from 'lucide-react';

interface VisualAssetCardProps {
  msg: {
    text?: string;
    imageUrl?: string;
    imageMeta?: {
      title?: string;
      model?: string;
      prompt?: string;
    };
    actions?: string[];
  };
  onSaveToNotes?: (title: string, text: string, imageUrl: string) => void;
  onOpenCanvas?: (title: string, text: string, imageUrl: string) => void;
  onImageGenerated?: (imageUrl: string, imageMeta: any) => void;
}

export function VisualAssetCard({
  msg,
  onSaveToNotes,
  onOpenCanvas,
  onImageGenerated
}: VisualAssetCardProps) {
  const [currentUrl, setCurrentUrl] = useState<string | undefined>(msg.imageUrl);
  const [currentMeta, setCurrentMeta] = useState(msg.imageMeta);
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isZoomOpen, setIsZoomOpen] = useState(false);

  // Derive title & prompt
  const extractedPrompt = React.useMemo(() => {
    if (currentMeta?.prompt) return currentMeta.prompt;
    if (currentMeta?.title) return currentMeta.title;
    if (msg.text) {
      // E.g. "Rendered visual illustration for **Human Eye Diagram Bengali**:"
      const boldMatch = msg.text.match(/\*\*(.*?)\*\*/);
      if (boldMatch) return boldMatch[1].trim();
      const colonMatch = msg.text.match(/for\s+(.*?):/i);
      if (colonMatch) return colonMatch[1].trim();
      const generalMatch = msg.text.replace(/Rendered visual illustration for/i, '').replace(/[:*]/g, '').trim();
      if (generalMatch) return generalMatch;
    }
    return 'Academic Visual Asset';
  }, [currentMeta, msg.text]);

  const displayTitle = currentMeta?.title || extractedPrompt;

  // Sync if msg.imageUrl changes externally
  useEffect(() => {
    if (msg.imageUrl) {
      setCurrentUrl(msg.imageUrl);
      if (msg.imageMeta) setCurrentMeta(msg.imageMeta);
      setIsLoading(false);
      setLoadError(null);
    }
  }, [msg.imageUrl, msg.imageMeta]);

  // Auto-generate or recover image if missing from message state
  const handleGenerate = async (forceRegenerate = false) => {
    if ((currentUrl && !forceRegenerate) || isLoading) return;
    setIsLoading(true);
    setLoadError(null);

    try {
      const res = await fetch('/api/generate-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: extractedPrompt,
          title: displayTitle,
          aspectRatio: '1:1',
          style: 'scientific_diagram',
          subject: 'Academic'
        })
      });

      const data = await res.json();
      if (data.success && data.imageUrl) {
        setCurrentUrl(data.imageUrl);
        const newMeta = {
          title: data.title || displayTitle,
          model: data.model || 'Visual Generator',
          prompt: extractedPrompt
        };
        setCurrentMeta(newMeta);
        onImageGenerated?.(data.imageUrl, newMeta);
      } else {
        setLoadError(data.error || 'Failed to render visual asset.');
      }
    } catch (err: any) {
      setLoadError(err.message || 'Network error rendering image.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!currentUrl && extractedPrompt && extractedPrompt !== 'Academic Visual Asset') {
      handleGenerate();
    }
  }, [currentUrl, extractedPrompt]);

  const handleDownload = () => {
    if (!currentUrl) return;
    const isSvg = currentUrl.startsWith('data:image/svg');
    const ext = isSvg ? 'svg' : 'png';
    const cleanFileName = (displayTitle || 'visual-asset')
      .toLowerCase()
      .replace(/[^a-z0-9_-]/g, '_')
      .slice(0, 40);

    const a = document.createElement('a');
    a.href = currentUrl;
    a.download = `${cleanFileName}-${Date.now()}.${ext}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <>
      <div className="mt-3.5 w-full rounded-2xl bg-[#0B1018] border border-cyan-500/30 overflow-hidden shadow-[0_0_25px_rgba(0,217,255,0.08)] font-sans transition-all">
        {/* Card Header */}
        <div className="flex items-center justify-between px-3.5 py-2.5 bg-[#07090E]/95 border-b border-cyan-500/20">
          <div className="flex items-center gap-2 min-w-0">
            <div className="p-1 rounded-lg bg-cyan-500/15 border border-cyan-500/40 text-cyan-400 shrink-0 shadow-[0_0_8px_rgba(0,217,255,0.2)]">
              <Sparkles className="w-3.5 h-3.5" />
            </div>
            <span className="text-xs font-bold text-white font-display truncate">
              {displayTitle}
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {currentMeta?.model && (
              <span className="text-[10px] px-2 py-0.5 rounded-md bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 font-medium font-mono">
                {currentMeta.model}
              </span>
            )}
            <button
              type="button"
              onClick={() => handleGenerate(true)}
              disabled={isLoading}
              title="Regenerate visual"
              className="p-1 rounded-lg text-slate-400 hover:text-cyan-400 hover:bg-cyan-500/10 transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-cyan-400' : ''}`} />
            </button>
          </div>
        </div>

        {/* Card Media Preview */}
        <div className="p-3 bg-[#07090E]/80">
          {isLoading ? (
            <div className="h-56 sm:h-72 w-full rounded-xl border border-dashed border-cyan-500/40 bg-cyan-950/20 flex flex-col items-center justify-center gap-2.5 text-center p-4">
              <Loader2 className="w-7 h-7 text-cyan-400 animate-spin" />
              <div className="text-xs font-bold text-cyan-200 font-display">
                Rendering Visual Illustration...
              </div>
              <div className="text-[11px] text-slate-400 max-w-sm truncate font-mono">
                Synthesizing scientific vector diagram for: "{displayTitle}"
              </div>
            </div>
          ) : loadError ? (
            <div className="h-44 w-full rounded-xl border border-rose-500/30 bg-rose-950/20 flex flex-col items-center justify-center gap-2 p-4 text-center">
              <AlertCircle className="w-6 h-6 text-rose-400" />
              <div className="text-xs font-semibold text-rose-300">
                {loadError}
              </div>
              <button
                type="button"
                onClick={() => handleGenerate(true)}
                className="mt-1 px-3 py-1 text-xs font-mono font-medium rounded-lg bg-[#0B1018] border border-rose-500/40 text-rose-300 hover:bg-rose-900/40 shadow-xs transition-colors"
              >
                Retry Rendering
              </button>
            </div>
          ) : currentUrl ? (
            <div 
              className="relative group rounded-xl overflow-hidden bg-[#05070B] border border-cyan-500/20 p-2 flex items-center justify-center min-h-[180px] max-h-[420px] shadow-sm cursor-pointer"
              onClick={() => setIsZoomOpen(true)}
              title="Click to expand full resolution"
            >
              <img
                src={currentUrl}
                alt={displayTitle}
                className="w-full max-h-[380px] object-contain rounded-lg transition-transform duration-200 group-hover:scale-[1.01]"
                loading="lazy"
              />
              
              {/* Overlay hover hint */}
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
                <div className="px-3 py-1.5 rounded-full bg-[#0B1018]/90 border border-cyan-500/40 text-cyan-300 text-[11px] font-mono flex items-center gap-1.5 shadow-[0_0_15px_rgba(0,217,255,0.3)]">
                  <Maximize2 className="w-3.5 h-3.5" />
                  <span>Click to expand full size</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="h-44 w-full rounded-xl border border-dashed border-cyan-500/30 bg-[#0B1018] flex flex-col items-center justify-center gap-2 text-center p-4">
              <Sparkles className="w-6 h-6 text-cyan-400" />
              <div className="text-xs font-mono text-slate-300">
                Visual illustration ready to synthesize
              </div>
              <button
                type="button"
                onClick={() => handleGenerate(true)}
                className="mt-1 px-3 py-1 text-xs font-bold font-mono rounded-lg bg-gradient-to-r from-cyan-600 to-blue-600 text-white hover:from-cyan-500 hover:to-blue-500 shadow-[0_0_15px_rgba(0,217,255,0.3)] transition-all"
              >
                Render Image
              </button>
            </div>
          )}
        </div>

        {/* Card Footer Toolbar */}
        {currentUrl && (
          <div className="px-3 py-2 bg-[#07090E]/95 border-t border-cyan-500/20 flex flex-wrap items-center justify-between gap-2">
            <div className="text-[11px] text-slate-400 font-mono">
              High-resolution vector/diagram illustration
            </div>

            <div className="flex items-center gap-1.5 ml-auto">
              {onSaveToNotes && (
                <button
                  type="button"
                  onClick={() => onSaveToNotes(displayTitle, msg.text || 'Visual note asset', currentUrl)}
                  className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-500/40 flex items-center gap-1 transition-colors font-mono"
                  title="Save illustration directly to Knowledge Archive notes"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save to Notes</span>
                </button>
              )}

              {onOpenCanvas && (
                <button
                  type="button"
                  onClick={() => onOpenCanvas(displayTitle, msg.text || '', currentUrl)}
                  className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-sky-500/15 hover:bg-sky-500/25 text-sky-300 border border-sky-500/40 flex items-center gap-1 transition-colors font-mono"
                  title="Open illustration in Text Canvas"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Open in Canvas</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleDownload}
                className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-[#0B1018] hover:bg-[#131B2A] text-slate-300 border border-slate-700 flex items-center gap-1 transition-colors font-mono"
                title="Download image file"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download</span>
              </button>

              <button
                type="button"
                onClick={() => setIsZoomOpen(true)}
                className="p-1 rounded-lg text-slate-400 hover:text-cyan-400 hover:bg-cyan-500/10 border border-transparent hover:border-cyan-500/30 transition-colors"
                title="Full resolution preview"
              >
                <Maximize2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Lightbox / Zoom Modal */}
      {isZoomOpen && currentUrl && (
        <div 
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 sm:p-6"
          onClick={() => setIsZoomOpen(false)}
        >
          <div 
            className="relative max-w-5xl max-h-[92vh] w-full bg-[#0B1018] border border-cyan-500/40 rounded-2xl overflow-hidden shadow-[0_0_50px_rgba(0,217,255,0.2)] flex flex-col"
            onClick={e => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-cyan-500/20 bg-[#07090E]/95">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-cyan-400" />
                <span className="font-bold text-sm text-white font-display">
                  {displayTitle}
                </span>
                {currentMeta?.model && (
                  <span className="text-[10px] px-2 py-0.5 rounded-md bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 font-mono">
                    {currentMeta.model}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleDownload}
                  className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-[#0B1018] hover:bg-[#131B2A] text-slate-200 border border-slate-700 flex items-center gap-1 font-mono"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsZoomOpen(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-cyan-500/20 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Image View */}
            <div className="flex-1 overflow-auto p-4 flex items-center justify-center bg-[#05070B] min-h-[300px]">
              <img
                src={currentUrl}
                alt={displayTitle}
                className="max-h-[80vh] w-auto max-w-full object-contain rounded-xl shadow-lg border border-cyan-500/20"
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
