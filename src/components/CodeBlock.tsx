import React, { useState } from 'react';
import { Check, Copy, Download, Play, ExternalLink, X, Code2, LayoutTemplate } from 'lucide-react';

export function CodeBlock({ code, lang }: { key?: React.Key; code: string; lang?: string }) {
  const [isCopied, setIsCopied] = useState(false);
  const [showModalRunner, setShowModalRunner] = useState(false);
  const [viewMode, setViewMode] = useState<'code' | 'preview'>('code');

  const cleanLang = (lang || '').toLowerCase().trim();
  const lowerCode = code.toLowerCase().trim();

  // Determine if code is runnable web/HTML/JS content
  const isRunnable =
    ['html', 'htm', 'js', 'javascript', 'ts', 'typescript', 'xml', 'svg', 'web'].includes(cleanLang) ||
    lowerCode.startsWith('<!doctype html') ||
    lowerCode.startsWith('<html') ||
    lowerCode.includes('</html>') ||
    lowerCode.includes('<script') ||
    lowerCode.includes('<style') ||
    lowerCode.includes('document.') ||
    lowerCode.includes('window.');

  const displayLang = (lang && lang.trim()) 
    ? lang.toUpperCase() 
    : isRunnable ? 'HTML / WEB CODE' : 'SOURCE CODE';

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const getRequiredCdnTags = (codeText: string): string => {
    const cdns: string[] = [];
    const text = codeText;

    // Three.js 3D Engine
    if (/\bTHREE\b/.test(text) && !text.includes('three.js') && !text.includes('three.min.js')) {
      cdns.push('<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>');
    }

    // Cannon.js 3D Physics Engine
    if (/\bCANNON\b/i.test(text) && !text.includes('cannon.js') && !text.includes('cannon.min.js')) {
      cdns.push('<script src="https://cdnjs.cloudflare.com/ajax/libs/cannon.js/0.6.2/cannon.min.js"></script>');
    }

    // OrbitControls for Three.js
    if (/\bOrbitControls\b/.test(text) && !text.includes('OrbitControls.js')) {
      cdns.push('<script src="https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.js"></script>');
    }

    // Tailwind CSS
    if ((/\bclass(Name)?=["'][^"']*?\b(flex|grid|bg-|text-|p-|m-|rounded|shadow)/.test(text) || text.includes('tailwind')) && !text.includes('cdn.tailwindcss.com')) {
      cdns.push('<script src="https://cdn.tailwindcss.com"></script>');
    }

    // React & ReactDOM + Babel for JSX
    if ((/\bReact\b|\bReactDOM\b|<[A-Z][A-Za-z0-9]*/.test(text) || cleanLang === 'jsx' || cleanLang === 'tsx') && !text.includes('react.production.min.js')) {
      cdns.push('<script src="https://unpkg.com/react@18/umd/react.production.min.js"></script>');
      cdns.push('<script src="https://unpkg.com/react-dom@18/umd/react-dom.production.min.js"></script>');
      cdns.push('<script src="https://unpkg.com/@babel/standalone/babel.min.js"></script>');
    }

    // Chart.js for data visualization
    if (/\bChart\b/.test(text) && !text.includes('chart.js')) {
      cdns.push('<script src="https://cdn.jsdelivr.net/npm/chart.js"></script>');
    }

    // D3.js
    if (/\bd3\b/.test(text) && !text.includes('d3.min.js')) {
      cdns.push('<script src="https://cdnjs.cloudflare.com/ajax/libs/d3/7.8.5/d3.min.js"></script>');
    }

    // p5.js Creative Coding
    if ((/\bp5\b/.test(text) || /\bfunction\s+(setup|draw)\s*\(/.test(text)) && !text.includes('p5.min.js')) {
      cdns.push('<script src="https://cdnjs.cloudflare.com/ajax/libs/p5.js/1.6.0/p5.min.js"></script>');
    }

    // Phaser 2D Game Engine
    if (/\bPhaser\b/.test(text) && !text.includes('phaser.min.js')) {
      cdns.push('<script src="https://cdn.jsdelivr.net/npm/phaser@3.55.2/dist/phaser.min.js"></script>');
    }

    // Matter.js 2D Physics Engine
    if (/\bMatter\b/.test(text) && !text.includes('matter.min.js')) {
      cdns.push('<script src="https://cdnjs.cloudflare.com/ajax/libs/matter-js/0.19.0/matter.min.js"></script>');
    }

    // GSAP Animation Library
    if (/\bgsap\b/i.test(text) && !text.includes('gsap.min.js')) {
      cdns.push('<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.2/gsap.min.js"></script>');
    }

    // Lucide Icons
    if (/\blucide\b/i.test(text) && !text.includes('lucide.js') && !text.includes('lucide@latest')) {
      cdns.push('<script src="https://unpkg.com/lucide@latest"></script>');
    }

    // Font Awesome Icons
    if (/\bfa-[a-z0-9-]+\b/.test(text) && !text.includes('font-awesome')) {
      cdns.push('<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css"/>');
    }

    return cdns.join('\n');
  };

  const getFullHtml = () => {
    let finalCode = code;
    const lower = code.toLowerCase().trim();
    const cdnTags = getRequiredCdnTags(code);

    if (!lower.includes('<html') && !lower.includes('<!doctype')) {
      if (['js', 'javascript', 'ts', 'typescript'].includes(cleanLang) || lower.includes('console.log') || lower.includes('function') || lower.includes('const ') || lower.includes('let ')) {
        finalCode = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no"/>
<title>AI Code Execution</title>
${cdnTags}
<style>
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; width: 100%; height: 100%; font-family: system-ui, -apple-system, sans-serif; background: #0f172a; color: #f8fafc; overflow-x: hidden; overflow-y: auto; }
  #app { width: 100%; min-height: 100%; }
  #ai-console-logs { margin: 16px; padding: 16px; background: #1e293b; border: 1px solid #334155; border-radius: 12px; font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; font-size: 13px; color: #38bdf8; max-height: 400px; overflow-y: auto; }
  .log-line { padding: 4px 0; border-bottom: 1px solid rgba(51, 65, 85, 0.4); word-break: break-all; display: flex; align-items: flex-start; gap: 8px; }
  .log-error { color: #f87171; }
  .log-warn { color: #fbbf24; }
  .log-info { color: #38bdf8; }
  .log-badge { shrink: 0; display: inline-block; padding: 2px 6px; border-radius: 4px; font-size: 10px; font-weight: bold; text-transform: uppercase; }
  .bg-err { background: #7f1d1d; color: #fca5a5; }
  .bg-log { background: #0369a1; color: #bae6fd; }
  .bg-warn { background: #78350f; color: #fde68a; }
</style>
</head>
<body>
<div id="app"></div>
<div id="ai-console-logs" style="display:none;">
  <div style="font-weight:bold; color:#94a3b8; margin-bottom:8px; font-size:11px; text-transform:uppercase; letter-spacing:0.05em;">Console Output</div>
</div>

<script>
(function() {
  const logsContainer = document.getElementById('ai-console-logs');
  function appendLog(type, args) {
    logsContainer.style.display = 'block';
    const line = document.createElement('div');
    line.className = 'log-line ' + (type === 'error' ? 'log-error' : type === 'warn' ? 'log-warn' : 'log-info');
    
    const badge = document.createElement('span');
    badge.className = 'log-badge ' + (type === 'error' ? 'bg-err' : type === 'warn' ? 'bg-warn' : 'bg-log');
    badge.textContent = type;
    line.appendChild(badge);

    const formatted = Array.from(args).map(function(a) {
      if (typeof a === 'object') {
        try { return JSON.stringify(a, null, 2); } catch(e) { return String(a); }
      }
      return String(a);
    }).join(' ');

    const textSpan = document.createElement('span');
    textSpan.textContent = formatted;
    line.appendChild(textSpan);
    logsContainer.appendChild(line);
  }

  const origLog = console.log;
  const origErr = console.error;
  const origWarn = console.warn;

  console.log = function() { origLog.apply(console, arguments); appendLog('log', arguments); };
  console.error = function() { origErr.apply(console, arguments); appendLog('error', arguments); };
  console.warn = function() { origWarn.apply(console, arguments); appendLog('warn', arguments); };

  window.onerror = function(msg, url, lineNo) {
    appendLog('error', [msg + ' (Line ' + lineNo + ')']);
    return false;
  };
})();

try {
${code}
} catch(e) { 
  console.error(e.stack || e.message); 
}

setTimeout(function() {
  const app = document.getElementById('app');
  const logs = document.getElementById('ai-console-logs');
  if (app.children.length === 0 && app.innerHTML.trim() === '' && logs.style.display === 'none') {
    app.innerHTML = '<div style="display:flex; flex-direction:column; align-items:center; justify-content:center; min-height:280px; padding:32px; text-align:center;"><div style="width:52px; height:52px; border-radius:50%; background:#1e293b; border:1px solid #334155; display:flex; align-items:center; justify-content:center; margin-bottom:16px; font-size:24px;">🚀</div><h3 style="margin:0 0 8px 0; font-size:16px; font-weight:600; color:#f8fafc;">Code Executed Successfully</h3><p style="margin:0; font-size:13px; color:#94a3b8; max-width:340px; line-height:1.5;">Script ran without runtime errors. If your code produces visual HTML or console output, it will render here automatically.</p></div>';
  }
}, 100);
</script>
</body>
</html>`;
      } else {
        finalCode = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no"/>
<title>AI Preview</title>
${cdnTags}
<style>
  html, body { margin: 0; padding: 0; width: 100%; height: 100%; font-family: system-ui, -apple-system, sans-serif; background: #ffffff; color: #0f172a; overflow: auto; }
</style>
</head>
<body>
${code}
</body>
</html>`;
      }
    } else {
      if (!lower.includes('viewport')) {
        finalCode = finalCode.replace(/<head>/i, `<head>\n<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no"/>\n${cdnTags}`);
      } else if (cdnTags) {
        finalCode = finalCode.replace(/<head>/i, `<head>\n${cdnTags}`);
      }
    }
    return finalCode;
  };

  const getSuggestedFilename = (ext: string) => {
    const titleMatch = code.match(/<title>(.*?)<\/title>/i);
    if (titleMatch && titleMatch[1].trim()) {
      return titleMatch[1].trim().replace(/[^a-z0-9]/gi, '_').toLowerCase() + `.${ext}`;
    }
    const commentMatch = code.match(/(?:\/\/|<!--|\/\*)\s*([A-Za-z0-9\s_\-]{3,30})/);
    if (commentMatch && commentMatch[1].trim()) {
      return commentMatch[1].trim().replace(/[^a-z0-9]/gi, '_').toLowerCase() + `.${ext}`;
    }
    return ext === 'html' ? 'index.html' : `code_file.${ext}`;
  };

  const handleDownload = () => {
    const extMap: Record<string, string> = {
      python: 'py', py: 'py',
      json: 'json', csv: 'csv',
      markdown: 'md', md: 'md',
      sql: 'sql', bash: 'sh', sh: 'sh', shell: 'sh',
      java: 'java', cpp: 'cpp', c: 'c', go: 'go', rust: 'rs',
      text: 'txt', txt: 'txt'
    };
    
    // Force runnable web code (JS, TS, HTML) to download as .html so it runs in browser
    let ext = isRunnable ? 'html' : (extMap[cleanLang] || 'txt');
    
    const contentToSave = ext === 'html' ? getFullHtml() : code;
    const mimeType = ext === 'html' ? 'text/html;charset=utf-8' : 'text/plain;charset=utf-8';
    const blob = new Blob([contentToSave], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = getSuggestedFilename(ext);
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  };

  const handleRunInBrowser = () => {
    setShowModalRunner(true);
  };

  const openInNewTab = () => {
    const finalHtml = getFullHtml();
    try {
      const newWin = window.open('', '_blank');
      if (newWin) {
        newWin.document.open();
        newWin.document.write(finalHtml);
        newWin.document.close();
        return;
      }
    } catch (e) {
      console.warn('Direct popup document write failed, falling back to blob', e);
    }
    const blob = new Blob([finalHtml], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.target = '_blank';
    a.click();
  };

  return (
    <div className="relative my-3 rounded-xl bg-slate-900 border border-slate-800 shadow-lg overflow-hidden">
      {/* Code Header Bar - Always Visible */}
      <div className="flex flex-wrap items-center justify-between px-3 py-2 bg-slate-800/80 border-b border-slate-800 gap-2">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80 shrink-0" />
            <span className="text-[11px] font-mono font-bold text-slate-300 tracking-wider">
              {displayLang}
            </span>
          </div>
          
          {isRunnable && (
            <div className="flex items-center bg-slate-900 rounded-lg border border-slate-700 p-0.5">
              <button
                onClick={() => setViewMode('code')}
                className={`px-2 py-1 text-[10px] font-bold rounded-md flex items-center gap-1.5 transition-colors ${viewMode === 'code' ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-slate-200'}`}
              >
                <Code2 className="w-3 h-3" />
                CODE
              </button>
              <button
                onClick={() => setViewMode('preview')}
                className={`px-2 py-1 text-[10px] font-bold rounded-md flex items-center gap-1.5 transition-colors ${viewMode === 'preview' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'}`}
              >
                <LayoutTemplate className="w-3 h-3" />
                PREVIEW
              </button>
            </div>
          )}
        </div>
        
        {/* Always visible action buttons for touch & desktop */}
        <div className="flex items-center gap-1.5 shrink-0">
          {isRunnable && (
            <button
              onClick={handleRunInBrowser}
              className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold flex items-center gap-1.5 shadow-xs transition-all active:scale-95 cursor-pointer"
              title="Run code in full screen"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span className="hidden sm:inline">Run Full</span>
            </button>
          )}
          <button
            onClick={handleCopy}
            className="px-2.5 py-1 rounded-lg bg-slate-700/90 hover:bg-slate-600 text-slate-200 text-[11px] font-medium flex items-center gap-1.5 transition-all cursor-pointer"
            title="Copy code"
          >
            {isCopied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-emerald-400 font-bold">Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy</span>
              </>
            )}
          </button>
          <button
            onClick={handleDownload}
            className="px-2.5 py-1 rounded-lg bg-slate-700/90 hover:bg-slate-600 text-slate-200 text-[11px] font-medium flex items-center gap-1.5 transition-all cursor-pointer"
            title="Download file"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Download</span>
          </button>
        </div>
      </div>

      {/* Code Body / Preview Body */}
      <div className="relative bg-slate-900">
        {viewMode === 'code' ? (
          <pre className="p-4 overflow-x-auto text-xs font-mono text-emerald-400 leading-relaxed break-words max-h-[500px]">
            <code>{code}</code>
          </pre>
        ) : (
          <div className="w-full h-[400px] sm:h-[500px] bg-white">
            <iframe
              title="Inline Code Preview"
              srcDoc={getFullHtml()}
              className="w-full h-full border-0"
              sandbox="allow-scripts allow-modals allow-same-origin allow-forms"
            />
          </div>
        )}
      </div>

      {/* Modal Runner Preview */}
      {showModalRunner && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/80 backdrop-blur-xs">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full h-[92vh] max-w-5xl flex flex-col shadow-2xl overflow-hidden">
            <div className="flex flex-wrap items-center justify-between px-4 py-2.5 bg-slate-800 border-b border-slate-700 gap-2 shrink-0">
              <div className="flex items-center gap-2">
                <Play className="w-4 h-4 text-emerald-400 fill-current" />
                <span className="text-sm font-bold text-white">Live App Preview</span>
              </div>
              
              <div className="flex items-center gap-2">
                <button
                  onClick={openInNewTab}
                  className="px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
                  title="Open in new browser tab / Chrome"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Open in Chrome</span>
                  <span className="sm:hidden">Chrome</span>
                </button>
                <button
                  onClick={handleDownload}
                  className="px-2.5 py-1 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
                  title="Download HTML file"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Download</span>
                </button>
                <button
                  onClick={() => setShowModalRunner(false)}
                  className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-700/80 transition-colors"
                  title="Close preview"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="flex-1 w-full h-full bg-white relative overflow-hidden">
              <iframe
                title="Code Preview"
                srcDoc={getFullHtml()}
                className="w-full h-full border-0"
                sandbox="allow-scripts allow-modals allow-same-origin allow-forms"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
