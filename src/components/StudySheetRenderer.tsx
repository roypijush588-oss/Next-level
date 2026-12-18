import React from 'react';
import { motion } from 'motion/react';
import { Sparkles, Waves, CheckCircle2 } from 'lucide-react';
import katex from 'katex';
import { InteractivePhysicsSimulationController, PhysicsSimType } from './InteractivePhysicsSimulationController';
import { ChatDiagramRenderer } from './ChatDiagramRenderer';
import { PDFDocumentCard } from './PDFDocumentCard';
import { CodeBlock } from './CodeBlock';

// Normalize & pre-clean math content (fix fragmented $, multi-line $, uppercase commands)
export function normalizeMathContent(raw: string): string {
  if (!raw) return '';
  let text = raw;

  // 1. Convert \[ ... \] to $$ ... $$ and \( ... \) to $ ... $
  text = text.replace(/\\\[([\s\S]*?)\\\]/g, '\n$$$$ $1 $$$$\n');
  text = text.replace(/\\\(([\s\S]*?)\\\)/g, ' $ $1 $ ');

  // 2. Collapse multi-line $ ... $ or $$ ... $$ blocks into single block lines
  text = text.replace(/(^|\n)\s*\$\s*\n([\s\S]*?)\n\s*\$\s*($|\n)/g, '$1$$$$ $2 $$$$$3');
  text = text.replace(/(^|\n)\s*\$\$\s*\n([\s\S]*?)\n\s*\$\$\s*($|\n)/g, '$1$$$$ $2 $$$$$3');

  // 3. Convert single $ equations on their own lines into block math $$ ... $$
  text = text.replace(/(^|\n)\$\s*([^$\n]+?)\s*\$(\s*$)(\n|$)/g, '$1$$$$ $2 $$$$$4');

  // 4. Remove leftover standalone lone $ lines
  text = text.replace(/(^|\n)\s*\$\s*($|\n)/g, '$1$2');

  // 5. Normalize uppercase LaTeX commands (\SIN, \COS, \TAN, \THETA, \PI, etc.)
  text = text.replace(/\\SIN\b/g, '\\sin');
  text = text.replace(/\\COS\b/g, '\\cos');
  text = text.replace(/\\TAN\b/g, '\\tan');
  text = text.replace(/\\THETA\b/g, '\\theta');
  text = text.replace(/\\PI\b/g, '\\pi');

  return text;
}

// KaTeX Component for beautiful mathematical equation rendering
export function KaTeXMath({ 
  math, 
  displayMode = false,
  isDark = false 
}: { 
  key?: React.Key;
  math: string; 
  displayMode?: boolean;
  isDark?: boolean;
}) {
  if (!math || !math.trim()) return null;

  let rawExpr = math.trim();
  rawExpr = rawExpr.replace(/^\$\$([\s\S]*)\$\$$/, '$1').replace(/^\$([\s\S]*)\$$/, '$1').trim();

  // Pre-clean for KaTeX
  rawExpr = rawExpr.replace(/\\SIN\b/g, '\\sin');
  rawExpr = rawExpr.replace(/\\COS\b/g, '\\cos');
  rawExpr = rawExpr.replace(/\\TAN\b/g, '\\tan');
  rawExpr = rawExpr.replace(/\\THETA\b/g, '\\theta');
  rawExpr = rawExpr.replace(/\\PI\b/g, '\\pi');

  // Fix \mathbf{(17 / 13)} -> \mathbf{\frac{17}{13}}
  rawExpr = rawExpr.replace(/\\mathbf\{([^}]+)\}/g, (m, inner) => {
    let cleanedInner = inner.replace(/\(([0-9]+)\s*\/\s*([0-9]+)\)/g, '\\frac{$1}{$2}');
    return `\\mathbf{${cleanedInner}}`;
  });

  // Convert (a / b) fractions inside math to \frac{a}{b}
  rawExpr = rawExpr.replace(/\(([0-9]+)\s*\/\s*([0-9]+)\)/g, '\\frac{$1}{$2}');

  // Convert \sqrt((a / b)) -> \sqrt{\frac{a}{b}}
  rawExpr = rawExpr.replace(/\\sqrt\(\(([^)]+)\)\)/g, (m, inner) => {
    let cleanedInner = inner.replace(/([0-9]+)\s*\/\s*([0-9]+)/, '\\frac{$1}{$2}');
    return `\\sqrt{${cleanedInner}}`;
  });
  rawExpr = rawExpr.replace(/\\sqrt\(([^)]+)\)/g, '\\sqrt{$1}');

  try {
    const html = katex.renderToString(rawExpr, {
      displayMode,
      throwOnError: false,
    });

    if (displayMode) {
      return (
        <div 
          className={`my-2.5 p-3 sm:p-3.5 rounded-xl border ${
            isDark 
              ? 'bg-[#091526] border-[#1E3A8A] text-[#BAE6FD] shadow-[0_0_15px_rgba(0,217,255,0.06)]' 
              : 'bg-indigo-50/60 border-indigo-200/80 text-slate-900 shadow-xs'
          } overflow-x-auto text-center font-serif text-sm sm:text-base leading-normal`}
          dangerouslySetInnerHTML={{ __html: html }} 
        />
      );
    }
    return (
      <span 
        className={`inline-block font-serif ${isDark ? 'text-[#38BDF8] font-bold' : 'text-slate-900 font-semibold'} px-1 py-0.5 leading-normal text-xs sm:text-sm`} 
        dangerouslySetInnerHTML={{ __html: html }} 
      />
    );
  } catch (err) {
    return <span className="font-mono text-xs">{formatLatexAndMath(rawExpr)}</span>;
  }
}

// Comprehensive LaTeX & Math Formatter for Academic & Science Text (Plain Text Fallback)
export function formatLatexAndMath(expr: string): string {
  if (!expr) return '';
  let res = expr;

  // Clean uppercase LaTeX commands
  res = res.replace(/\\SIN\b/g, 'sin');
  res = res.replace(/\\COS\b/g, 'cos');
  res = res.replace(/\\TAN\b/g, 'tan');
  res = res.replace(/\\THETA\b/g, 'θ');

  // Trigonometry & Functions
  res = res.replace(/\\sin\b/g, 'sin');
  res = res.replace(/\\cos\b/g, 'cos');
  res = res.replace(/\\tan\b/g, 'tan');
  res = res.replace(/\\sec\b/g, 'sec');
  res = res.replace(/\\csc\b/g, 'csc');
  res = res.replace(/\\cot\b/g, 'cot');
  res = res.replace(/\\log\b/g, 'log');
  res = res.replace(/\\ln\b/g, 'ln');
  res = res.replace(/\\implies\b/g, '⇒');

  // Vector notation
  res = res.replace(/\\vec\{([a-zA-Z0-9])\}/g, '$1⃗');
  res = res.replace(/\\vec\s+([a-zA-Z0-9])/g, '$1⃗');
  res = res.replace(/\\mathbf\{([^}]+)\}/g, '$1');
  res = res.replace(/\\boldsymbol\{([^}]+)\}/g, '$1');

  // Integrals & Summations
  res = res.replace(/\\int\b/g, '∫');
  res = res.replace(/\\iint\b/g, '∬');
  res = res.replace(/\\iiint\b/g, '∭');
  res = res.replace(/\\oint\b/g, '∮');
  res = res.replace(/\\sum\b/g, '∑');
  res = res.replace(/\\prod\b/g, '∏');
  res = res.replace(/\\nabla\b/g, '∇');
  res = res.replace(/\\partial\b/g, '∂');

  // Greek Letters
  res = res.replace(/\\lambda\b/g, 'λ');
  res = res.replace(/\\Lambda\b/g, 'Λ');
  res = res.replace(/\\alpha\b/g, 'α');
  res = res.replace(/\\beta\b/g, 'β');
  res = res.replace(/\\gamma\b/g, 'γ');
  res = res.replace(/\\Gamma\b/g, 'Γ');
  res = res.replace(/\\delta\b/g, 'δ');
  res = res.replace(/\\Delta\b/g, 'Δ');
  res = res.replace(/\\theta\b/g, 'θ');
  res = res.replace(/\\Theta\b/g, 'Θ');
  res = res.replace(/\\pi\b/g, 'π');
  res = res.replace(/\\Pi\b/g, 'Π');
  res = res.replace(/\\sigma\b/g, 'σ');
  res = res.replace(/\\Sigma\b/g, 'Σ');
  res = res.replace(/\\omega\b/g, 'ω');
  res = res.replace(/\\Omega\b/g, 'Ω');
  res = res.replace(/\\mu\b/g, 'μ');
  res = res.replace(/\\rho\b/g, 'ρ');
  res = res.replace(/\\phi\b/g, 'φ');
  res = res.replace(/\\Phi\b/g, 'Φ');
  res = res.replace(/\\psi\b/g, 'ψ');
  res = res.replace(/\\eta\b/g, 'η');
  res = res.replace(/\\nu\b/g, 'ν');
  res = res.replace(/\\tau\b/g, 'τ');
  res = res.replace(/\\epsilon\b/g, 'ε');

  // Math Operators & Relations
  res = res.replace(/\\times\b/g, '×');
  res = res.replace(/\\cdot\b/g, '·');
  res = res.replace(/\\div\b/g, '÷');
  res = res.replace(/\\pm\b/g, '±');
  res = res.replace(/\\mp\b/g, '∓');
  res = res.replace(/\\approx\b/g, '≈');
  res = res.replace(/\\neq\b/g, '≠');
  res = res.replace(/\\equiv\b/g, '≡');
  res = res.replace(/\\propto\b/g, '∝');
  res = res.replace(/\\leq\b|\\le\b/g, '≤');
  res = res.replace(/\\geq\b|\\ge\b/g, '≥');
  res = res.replace(/\\infty\b/g, '∞');
  res = res.replace(/\\rightarrow\b|\\to\b/g, '→');
  res = res.replace(/\\leftarrow\b/g, '←');
  res = res.replace(/\\Rightarrow\b/g, '⇒');
  res = res.replace(/\\Leftarrow\b/g, '⇐');
  res = res.replace(/\\leftrightarrow\b/g, '↔');

  // Degree & Units
  res = res.replace(/\\degree\b|\\circ\b/g, '°');
  res = res.replace(/\^\{\\circ\}\s*C|\^\\circ\s*C|\^\{°\}\s*C|\^°\s*C/g, '°C');

  // Fractions and Roots
  res = res.replace(/\\frac\{1\}\{2\}/g, '½');
  res = res.replace(/\\frac\{1\}\{3\}/g, '⅓');
  res = res.replace(/\\frac\{1\}\{4\}/g, '¼');
  res = res.replace(/\\frac\{3\}\{4\}/g, '¾');
  res = res.replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, '($1 / $2)');
  res = res.replace(/\\sqrt\{([^}]+)\}/g, '√($1)');
  res = res.replace(/\\sqrt\b/g, '√');

  // Exponents / Superscripts
  res = res.replace(/\^2\b|\^\{2\}/g, '²');
  res = res.replace(/\^3\b|\^\{3\}/g, '³');
  res = res.replace(/\^0\b|\^\{0\}/g, '⁰');
  res = res.replace(/\^1\b|\^\{1\}/g, '¹');
  res = res.replace(/\^4\b|\^\{4\}/g, '⁴');
  res = res.replace(/\^5\b|\^\{5\}/g, '⁵');
  res = res.replace(/\^6\b|\^\{6\}/g, '⁶');
  res = res.replace(/\^7\b|\^\{7\}/g, '⁷');
  res = res.replace(/\^8\b|\^\{8\}/g, '⁸');
  res = res.replace(/\^9\b|\^\{9\}/g, '⁹');
  res = res.replace(/\^\+/g, '⁺');
  res = res.replace(/\^\-/g, '⁻');
  res = res.replace(/\^n\b|\^\{n\}/g, 'ⁿ');
  res = res.replace(/\^x\b|\^\{x\}/g, 'ˣ');
  res = res.replace(/\^t\b|\^\{t\}/g, 'ᵗ');

  // Subscripts
  res = res.replace(/_k\b|_\{k\}/g, 'ₖ');
  res = res.replace(/_s\b|_\{s\}/g, 'ₛ');
  res = res.replace(/_i\b|_\{i\}/g, 'ᵢ');
  res = res.replace(/_0\b|_\{0\}/g, '₀');
  res = res.replace(/_1\b|_\{1\}/g, '₁');
  res = res.replace(/_2\b|_\{2\}/g, '₂');
  res = res.replace(/_3\b|_\{3\}/g, '₃');
  res = res.replace(/_4\b|_\{4\}/g, '₄');
  res = res.replace(/_x\b|_\{x\}/g, 'ₓ');
  res = res.replace(/_y\b|_\{y\}/g, 'ᵧ');
  res = res.replace(/_z\b|_\{z\}/g, '₂');
  res = res.replace(/_\{([^}]+)\}/g, '_$1');

  // Clean remaining LaTeX slashes
  res = res.replace(/\\text\{([^}]+)\}/g, '$1');
  res = res.replace(/\\mathrm\{([^}]+)\}/g, '$1');
  res = res.replace(/\\operatorname\{([^}]+)\}/g, '$1');
  res = res.replace(/\\left\(/g, '(');
  res = res.replace(/\\right\)/g, ')');
  res = res.replace(/\\left\[/g, '[');
  res = res.replace(/\\right\]/g, ']');
  res = res.replace(/\\left\{/g, '{');
  res = res.replace(/\\right\}/g, '}');
  res = res.replace(/\\,/g, ' ');
  res = res.replace(/\\;/g, ' ');
  res = res.replace(/\\!/g, '');

  return res;
}

// Interactive Longitudinal Wave Component (Compression & Rarefaction visualization)
export function LongitudinalWaveDiagram({ label = "Longitudinal Wave (অনু দৈর্ঘ্য তরঙ্গ)" }: { label?: string }) {
  const particleSlices = 28;
  const dotsPerSlice = 14;
  
  return (
    <div className="my-3 p-3 sm:p-4 rounded-2xl bg-slate-900 border border-indigo-500/30 shadow-md text-left overflow-x-auto">
      <div className="flex items-center justify-between mb-2">
        <span className="text-[11px] font-display uppercase tracking-widest text-sky-400 flex items-center gap-1.5 font-bold">
          <Waves className="w-3.5 h-3.5" />
          {label}
        </span>
        <span className="text-[9px] font-mono text-slate-400">Particle Density Model</span>
      </div>

      {/* Top Labels: Compressions */}
      <div className="flex justify-around text-[10px] text-red-400 font-semibold mb-1">
        <div className="flex flex-col items-center">
          <span>সংকোচন (Compression)</span>
          <span className="text-red-400 text-xs">↓</span>
        </div>
        <div className="flex flex-col items-center">
          <span>সংকোচন (Compression)</span>
          <span className="text-red-400 text-xs">↓</span>
        </div>
        <div className="flex flex-col items-center">
          <span>সংকোচন (Compression)</span>
          <span className="text-red-400 text-xs">↓</span>
        </div>
      </div>

      {/* Wave Box Container with dots */}
      <div className="h-16 w-full min-w-[280px] rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-between px-2 relative overflow-hidden">
        {Array.from({ length: particleSlices }).map((_, sliceIdx) => {
          const phase = Math.sin((sliceIdx / particleSlices) * Math.PI * 5);
          const isCompression = phase > 0.2;
          const isRarefaction = phase < -0.2;
          const count = isCompression ? dotsPerSlice : isRarefaction ? 4 : 8;

          return (
            <div key={sliceIdx} className={`h-full flex flex-col justify-around items-center px-0.5 ${isCompression ? 'bg-sky-500/20' : ''}`}>
              {Array.from({ length: count }).map((_, dIdx) => (
                <span
                  key={dIdx}
                  className={`w-1 h-1 rounded-full ${
                    isCompression ? 'bg-sky-400 shadow-[0_0_4px_#38bdf8]' : isRarefaction ? 'bg-slate-600 opacity-60' : 'bg-slate-500 opacity-80'
                  }`}
                />
              ))}
            </div>
          );
        })}
      </div>

      {/* Bottom Labels: Rarefactions */}
      <div className="flex justify-around text-[10px] text-emerald-400 font-semibold mt-1">
        <div className="flex flex-col items-center">
          <span className="text-emerald-400 text-xs">↑</span>
          <span>বিস্তারণ (Rarefaction)</span>
        </div>
        <div className="flex flex-col items-center">
          <span className="text-emerald-400 text-xs">↑</span>
          <span>বিস্তারণ (Rarefaction)</span>
        </div>
      </div>
    </div>
  );
}

// Visual Instrument / Example Strip
export function InstrumentExampleStrip({ items }: { items?: { name: string; subtitle?: string; icon?: string }[] }) {
  const defaultItems = [
    { name: 'তবলা (Tabla)', icon: '🥁' },
    { name: 'গিটার (Guitar)', icon: '🎸' },
    { name: 'বাঁশি (Flute)', icon: '🪈' },
    { name: 'ঘণ্টা (Bell)', icon: '🔔' }
  ];
  const list = items && items.length > 0 ? items : defaultItems;

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 my-3">
      {list.map((it, idx) => (
        <div key={idx} className="flex flex-col items-center justify-center p-3 rounded-xl bg-slate-50 border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/50 transition-colors text-center shadow-sm">
          <span className="text-2xl mb-1">{it.icon || '🎵'}</span>
          <span className="text-xs font-bold text-slate-800 tracking-wide">{it.name}</span>
          {it.subtitle && <span className="text-[10px] text-slate-500 mt-0.5">{it.subtitle}</span>}
        </div>
      ))}
    </div>
  );
}

// Clean any raw hallucinated JSON tool execution wrappers from AI generated text
export function sanitizeAIText(text: string): string {
  if (!text) return '';
  let res = text;
  
  // Remove "Here is the tool execution:\n```json\n{\n  "tool_code": ...\n}\n```" or similar pseudo execution text
  res = res.replace(/Here is the tool execution:[\s\S]*?```(?:json)?[\s\S]*?```\s*/gi, '');
  res = res.replace(/```(?:json)?\s*\{\s*"(?:tool_code|tool_name|name)":[\s\S]*?\}\s*```/gi, '');
  res = res.replace(/\{\s*"(?:tool_code|tool_name)":\s*"[^"]+",\s*"args":[\s\S]*?\}\s*/g, '');

  return res.trim();
}

export type StudyColorScheme = 'vibrant' | 'cyber' | 'ice' | 'warm';

// Full-Fidelity Study Sheet Renderer with Multi-Paper Student Notebook Support
export function StudySheetRenderer({ 
  content, 
  onSaveNote,
  theme = 'dark',
  fontSize = 'normal',
  isExportMode = false,
  colorScheme = 'vibrant'
}: { 
  content: string; 
  onSaveNote?: () => void;
  theme?: 'notebook' | 'graph' | 'sage' | 'dark' | 'auto';
  fontSize?: 'small' | 'normal' | 'large';
  isExportMode?: boolean;
  colorScheme?: StudyColorScheme;
}) {
  if (!content) return null;

  const cleanedContent = sanitizeAIText(content);
  if (!cleanedContent) return null;

  const normalizedContent = normalizeMathContent(cleanedContent);

  // If theme is not explicitly one of the light paper themes, default to isDark = true!
  const isDark = theme === 'dark' || theme === 'auto' || (theme !== 'notebook' && theme !== 'graph' && theme !== 'sage' && !isExportMode);

  // High-contrast, beautifully colored typographic classes
  let bodyTextClass = isDark ? "text-[#F1F5F9] font-sans font-normal" : "text-[#0F172A] font-sans font-medium";
  let boldTextClass = isDark ? "font-bold text-[#FDE047] tracking-wide" : "font-bold text-[#1E3A8A] tracking-wide";
  let italicTextClass = isDark ? "italic text-[#93C5FD] font-medium" : "italic text-[#334155] font-medium";
  let headingTextClass = isDark ? "text-[#00D9FF]" : "text-[#0F172A]";
  let subHeadingTextClass = isDark ? "text-[#C084FC]" : "text-indigo-800";
  let starTitleClass = isDark ? "text-[#00D9FF]" : "text-indigo-950";
  let starIconColor = isDark ? "text-[#F59E0B]" : "text-indigo-600";
  let olMarkerClass = isDark ? "marker:text-[#FBBF24] marker:font-bold" : "marker:text-indigo-600 marker:font-bold";
  let ulMarkerClass = isDark ? "marker:text-[#00D9FF]" : "marker:text-indigo-600";
  let h2DotClass = isDark ? "bg-[#00D9FF] shadow-[0_0_8px_#00D9FF]" : "bg-indigo-600";

  if (isDark) {
    if (colorScheme === 'cyber') {
      bodyTextClass = "text-[#F8FAFC] font-sans font-normal";
      boldTextClass = "font-bold text-[#A3E635] tracking-wide"; // Neon lime
      italicTextClass = "italic text-[#F43F5E] font-medium"; // Neon rose
      headingTextClass = "text-[#06B6D4]"; // Cyan
      subHeadingTextClass = "text-[#E11D48]"; // Bright Rose
      starTitleClass = "text-[#06B6D4]";
      starIconColor = "text-[#F43F5E]";
      olMarkerClass = "marker:text-[#A3E635] marker:font-bold";
      ulMarkerClass = "marker:text-[#06B6D4]";
      h2DotClass = "bg-[#A3E635] shadow-[0_0_8px_#A3E635]";
    } else if (colorScheme === 'ice') {
      bodyTextClass = "text-[#F0FDFA] font-sans font-normal";
      boldTextClass = "font-bold text-[#67E8F9] tracking-wide"; // Bright ice cyan
      italicTextClass = "italic text-[#A5F3FC] font-medium";
      headingTextClass = "text-[#38BDF8]";
      subHeadingTextClass = "text-[#818CF8]";
      starTitleClass = "text-[#38BDF8]";
      starIconColor = "text-[#2DD4BF]";
      olMarkerClass = "marker:text-[#2DD4BF] marker:font-bold";
      ulMarkerClass = "marker:text-[#38BDF8]";
      h2DotClass = "bg-[#38BDF8] shadow-[0_0_8px_#38BDF8]";
    } else if (colorScheme === 'warm') {
      bodyTextClass = "text-[#FFFBEB] font-sans font-normal";
      boldTextClass = "font-bold text-[#FDBA74] tracking-wide"; // Warm amber/peach
      italicTextClass = "italic text-[#FDE68A] font-medium";
      headingTextClass = "text-[#F59E0B]";
      subHeadingTextClass = "text-[#FB923C]";
      starTitleClass = "text-[#F59E0B]";
      starIconColor = "text-[#FB923C]";
      olMarkerClass = "marker:text-[#F59E0B] marker:font-bold";
      ulMarkerClass = "marker:text-[#FB923C]";
      h2DotClass = "bg-[#F59E0B] shadow-[0_0_8px_#F59E0B]";
    }
  }

  const textSizeClass = fontSize === 'small' 
    ? 'text-xs leading-relaxed' 
    : fontSize === 'large' 
      ? 'text-base sm:text-lg leading-relaxed' 
      : 'text-xs sm:text-sm leading-relaxed';

  const lines = normalizedContent.split('\n');
  const elements: React.ReactNode[] = [];
  
  let inCodeBlock = false;
  let codeBlockLines: string[] = [];
  let currentCodeLang = '';
  let listItems: React.ReactNode[] = [];
  let listType: 'ul' | 'ol' | null = null;
  let inTable = false;
  let tableRows: string[][] = [];

  const flushList = () => {
    if (listItems.length > 0) {
      if (listType === 'ol') {
        elements.push(
          <ol key={`ol-${elements.length}`} className={`my-2.5 space-y-2 list-decimal list-outside ml-4 sm:ml-5 ${olMarkerClass} ${bodyTextClass} ${textSizeClass} break-words`}>
            {listItems}
          </ol>
        );
      } else {
        elements.push(
          <ul key={`ul-${elements.length}`} className={`my-2.5 space-y-2 list-disc list-outside ml-4 sm:ml-5 ${ulMarkerClass} ${bodyTextClass} ${textSizeClass} break-words`}>
            {listItems}
          </ul>
        );
      }
      listItems = [];
      listType = null;
    }
  };

  const flushTable = () => {
    if (tableRows.length > 0) {
      const headerRow = tableRows[0];
      const bodyRows = tableRows.slice(1);
      
      elements.push(
        <div key={`table-${elements.length}`} className={`my-3 overflow-x-auto rounded-xl border ${isDark ? 'border-[#1E3A8A] bg-[#071322]' : 'border-slate-300 bg-white/95'} shadow-sm`}>
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className={`${isDark ? 'bg-[#0D1F38] border-[#1E3A8A] text-[#00D9FF]' : 'bg-slate-100/90 border-slate-300 text-slate-900'} border-b font-bold font-display`}>
                {headerRow.map((cell, cIdx) => (
                  <th key={cIdx} className={`p-2.5 sm:p-3 border-r ${isDark ? 'border-[#1E3A8A]/60' : 'border-slate-300'} last:border-r-0 whitespace-nowrap`}>
                    {renderInline(cell.trim())}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {bodyRows.map((row, rIdx) => (
                <tr key={rIdx} className={`border-b ${isDark ? 'border-[#1E3A8A]/40 hover:bg-[#0E2442]/60' : 'border-slate-200 hover:bg-slate-50'} transition-colors`}>
                  {row.map((cell, cIdx) => (
                    <td key={cIdx} className={`p-2.5 sm:p-3 ${isDark ? 'text-[#E2E8F0]' : 'text-slate-800 font-medium'} border-r ${isDark ? 'border-[#1E3A8A]/40' : 'border-slate-200'} last:border-r-0 leading-relaxed`}>
                      {renderInline(cell.trim())}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      tableRows = [];
      inTable = false;
    }
  };

  const renderInline = (text: string): React.ReactNode => {
    if (!text) return '';
    const parts: React.ReactNode[] = [];
    // Match $$...$$ or $...$ or **...** or *...* or `...` or markdown links
    const regex = /(\$\$.*?\$\$|\$[^\$]+?\$|\*\*.*?\*\*|\*.*?\*|`.*?`|\[.*?\]\(.*?\))/g;
    let lastIdx = 0;
    let match;

    while ((match = regex.exec(text)) !== null) {
      if (match.index > lastIdx) {
        const plainSegment = text.substring(lastIdx, match.index);
        if (/\\(sin|cos|tan|theta|pi|alpha|beta|gamma|delta|sqrt|frac|vec|int|sum|implies|mathbf)/i.test(plainSegment)) {
          parts.push(<KaTeXMath key={`km-${lastIdx}`} math={plainSegment} displayMode={false} isDark={isDark} />);
        } else {
          parts.push(formatLatexAndMath(plainSegment));
        }
      }
      const token = match[0];
      if (token.startsWith('$$') && token.endsWith('$$') && token.length >= 4) {
        parts.push(
          <KaTeXMath key={`m2-${match.index}`} math={token.slice(2, -2)} displayMode={true} isDark={isDark} />
        );
      } else if (token.startsWith('$') && token.endsWith('$') && token.length > 2) {
        parts.push(
          <KaTeXMath key={`m1-${match.index}`} math={token.slice(1, -1)} displayMode={false} isDark={isDark} />
        );
      } else if (token.startsWith('**') && token.endsWith('**')) {
        parts.push(
          <strong key={`b-${match.index}`} className={boldTextClass}>
            {renderInline(token.slice(2, -2))}
          </strong>
        );
      } else if (token.startsWith('*') && token.endsWith('*')) {
        parts.push(
          <em key={`i-${match.index}`} className={italicTextClass}>
            {renderInline(token.slice(1, -1))}
          </em>
        );
      } else if (token.startsWith('`') && token.endsWith('`')) {
        const codeContent = token.slice(1, -1);
        if (/\\(sin|cos|tan|theta|pi|alpha|beta|gamma|delta|sqrt|frac|vec|int|sum|implies|mathbf)/i.test(codeContent)) {
          parts.push(
            <KaTeXMath key={`c-m-${match.index}`} math={codeContent} displayMode={false} isDark={isDark} />
          );
        } else {
          parts.push(
            <code key={`c-${match.index}`} className={`px-1.5 py-0.5 rounded ${isDark ? 'bg-[#06281E] text-[#34D399] border-[#059669]/50' : 'bg-slate-100 text-slate-800 border-slate-200'} text-[11px] font-mono border inline-block font-bold`}>
              {codeContent}
            </code>
          );
        }
      } else if (token.startsWith('[') && token.includes('](') && token.endsWith(')')) {
        const linkMatch = token.match(/^\[(.*?)\]\((.*?)\)$/);
        if (linkMatch) {
          parts.push(
            <a
              key={`a-${match.index}`}
              href={linkMatch[2]}
              target="_blank"
              rel="noreferrer noopener"
              className={`${isDark ? 'text-sky-400 hover:text-sky-300' : 'text-indigo-600 hover:text-indigo-800'} underline font-semibold`}
            >
              {linkMatch[1]}
            </a>
          );
        }
      }
      lastIdx = regex.lastIndex;
    }

    if (lastIdx < text.length) {
      const remaining = text.substring(lastIdx);
      if (/\\(sin|cos|tan|theta|pi|alpha|beta|gamma|delta|sqrt|frac|vec|int|sum|implies|mathbf)/i.test(remaining)) {
        parts.push(<KaTeXMath key={`km-${lastIdx}`} math={remaining} displayMode={false} isDark={isDark} />);
      } else {
        parts.push(formatLatexAndMath(remaining));
      }
    }

    return parts.length > 0 ? parts : formatLatexAndMath(text);
  };

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i];
    const trimmed = rawLine.trim();

    // Block Math $$ ... $$
    if (trimmed.startsWith('$$') && trimmed.endsWith('$$') && trimmed.length >= 4) {
      flushList();
      elements.push(
        <KaTeXMath key={`block-math-${i}`} math={trimmed.slice(2, -2)} displayMode={true} isDark={isDark} />
      );
      continue;
    }

    // Table parsing
    if (trimmed.startsWith('|') && trimmed.endsWith('|')) {
      if (/^\|[\s\-:|]+\|$/.test(trimmed)) {
        continue;
      }
      const cells = trimmed.split('|').slice(1, -1);
      tableRows.push(cells);
      inTable = true;
      continue;
    } else if (inTable) {
      flushTable();
    }

    // Code block
    if (trimmed.startsWith('```')) {
      if (inCodeBlock) {
        const codeLang = currentCodeLang || trimmed.replace(/^```/, '').trim().toLowerCase();
        const blockContent = codeBlockLines.join('\n');

        if (
          codeLang === 'diagram' || 
          codeLang === 'flowchart' || 
          codeLang === 'architecture' || 
          codeLang === 'circuit' || 
          codeLang === 'physics_diagram' ||
          codeLang === 'mermaid'
        ) {
          elements.push(
            <ChatDiagramRenderer
              key={`diag-block-${elements.length}`}
              rawContent={blockContent}
            />
          );
        } else if (
          codeLang === 'pdf' ||
          codeLang === 'pdf-document' ||
          codeLang === 'pdf_document' ||
          codeLang === 'pdf-export' ||
          codeLang === 'jspdf' ||
          codeLang === 'pdf_generate'
        ) {
          let pdfTitle = 'AI PDF Document';
          let pdfBody = blockContent;
          const firstLine = (blockContent.split('\n')[0] || '').trim();
          if (firstLine.startsWith('# ')) {
            pdfTitle = firstLine.replace('# ', '').trim();
            pdfBody = blockContent.split('\n').slice(1).join('\n');
          } else if (firstLine.toLowerCase().startsWith('title:')) {
            pdfTitle = firstLine.replace(/^title:/i, '').trim();
            pdfBody = blockContent.split('\n').slice(1).join('\n');
          }
          elements.push(
            <PDFDocumentCard
              key={`pdf-block-${elements.length}`}
              title={pdfTitle}
              content={pdfBody}
              onSaveToNotes={onSaveNote ? (t, c) => onSaveNote() : undefined}
            />
          );
        } else {
          elements.push(
            <CodeBlock key={`code-${elements.length}`} code={blockContent} lang={codeLang} />
          );
        }
        codeBlockLines = [];
        currentCodeLang = '';
        inCodeBlock = false;
      } else {
        flushList();
        inCodeBlock = true;
        currentCodeLang = trimmed.replace(/^```/, '').trim().toLowerCase();
      }
      continue;
    }

    if (inCodeBlock) {
      codeBlockLines.push(rawLine);
      continue;
    }

    // Horizontal Rule
    if (trimmed === '---' || trimmed === '***' || trimmed === '___') {
      flushList();
      elements.push(<hr key={`hr-${elements.length}`} className="my-4 border-t border-slate-200" />);
      continue;
    }

    // Markdown Images (e.g. ![Alt text](url) or ![](url))
    const imageMarkdownMatch = trimmed.match(/^!\[(.*?)\]\((.*?)\)$/);
    if (imageMarkdownMatch) {
      flushList();
      const altText = imageMarkdownMatch[1];
      const imgUrl = imageMarkdownMatch[2];
      elements.push(
        <div key={`img-md-${i}`} className="my-3.5 rounded-2xl overflow-hidden border border-slate-200 bg-white p-2.5 shadow-xs font-sans">
          <div className="relative rounded-xl overflow-hidden bg-slate-50 border border-slate-100 p-1 flex items-center justify-center">
            <img 
              src={imgUrl} 
              alt={altText || 'Study Visual Asset'} 
              className="w-full max-h-96 object-contain rounded-lg"
              loading="lazy"
            />
          </div>
          {altText && (
            <div className="mt-2 text-center text-xs font-sans text-slate-600 font-medium">
              {altText}
            </div>
          )}
        </div>
      );
      continue;
    }

    // Special Trigger for PDF Document Card
    if (
      !isExportMode && (
        trimmed.toLowerCase().startsWith('[pdf:') ||
        trimmed.toLowerCase().startsWith('[generate_pdf:') ||
        trimmed.toLowerCase().startsWith('[pdf_document:')
      )
    ) {
      flushList();
      const rawTag = trimmed.slice(1, -1);
      const parts = rawTag.split('|');
      const tagTitle = parts[0]?.replace(/^(pdf|generate_pdf|pdf_document):/i, '').trim() || 'AI Generated PDF Document';
      const tagContent = parts.slice(1).join('|').trim() || cleanedContent;
      elements.push(
        <PDFDocumentCard
          key={`inline-pdf-${i}`}
          title={tagTitle}
          content={tagContent}
          onSaveToNotes={onSaveNote ? (t, c) => onSaveNote() : undefined}
        />
      );
      continue;
    }

    // Special Trigger for Dynamic Chat Diagrams (Flowchart, Architecture, Circuit, Schematic)
    if (
      trimmed.toLowerCase().startsWith('[flowchart:') ||
      trimmed.toLowerCase().startsWith('[architecture:') ||
      trimmed.toLowerCase().startsWith('[circuit:') ||
      trimmed.toLowerCase().startsWith('[concept_map:') ||
      trimmed.toLowerCase().startsWith('[diagram:') ||
      trimmed.toLowerCase().startsWith('[vector_diagram:') ||
      trimmed.toLowerCase().startsWith('[simulation_diagram:')
    ) {
      flushList();
      elements.push(
        <ChatDiagramRenderer
          key={`inline-diag-${i}`}
          rawContent={trimmed}
        />
      );
      continue;
    }

    // Special Trigger for Interactive Physics Simulation Controller
    if (
      trimmed.toLowerCase().includes('[interactive_physics_controller') ||
      trimmed.toLowerCase().includes('[physics_simulation') ||
      trimmed.toLowerCase().includes('[physics_controller') ||
      trimmed.toLowerCase().includes('[simulation_controller')
    ) {
      flushList();
      let simType: PhysicsSimType = 'mechanics_friction_incline';
      const low = trimmed.toLowerCase();
      if (low.includes('incline') || low.includes('friction') || low.includes('ramp') || low.includes('normal_force') || low.includes('fbd')) {
        simType = 'mechanics_friction_incline';
      } else if (low.includes('newton') || low.includes('f_ma') || low.includes('force_push') || low.includes('horizontal_friction')) {
        simType = 'newtons_laws_friction';
      } else if (low.includes('pendulum') || low.includes('damping') || low.includes('oscillation') || low.includes('simple_pendulum')) {
        simType = 'pendulum_gravity_damping';
      } else if (low.includes('projectile') || low.includes('trajectory') || low.includes('motion') || low.includes('air_drag')) {
        simType = 'projectile_motion';
      } else if (low.includes('lens') || low.includes('optics') || low.includes('convex') || low.includes('concave')) {
        simType = 'lens_ray_optics';
      } else if (low.includes('wave') || low.includes('superposition') || low.includes('interference')) {
        simType = 'wave_superposition';
      } else if (low.includes('doppler')) {
        simType = 'doppler_effect';
      } else if (low.includes('circuit') || low.includes('ohm') || low.includes('voltage') || low.includes('current')) {
        simType = 'circuits_ohms_law';
      } else if (low.includes('induction') || low.includes('faraday') || low.includes('lenz') || low.includes('magnet')) {
        simType = 'faradays_induction';
      } else if (low.includes('gas') || low.includes('thermo') || low.includes('piston') || low.includes('pressure')) {
        simType = 'gas_laws_thermo';
      } else if (low.includes('tir') || low.includes('refraction') || low.includes('snell') || low.includes('mirage')) {
        simType = 'optics_refraction_tir';
      }
      elements.push(
        <div key={`phys-sim-${i}`} className="my-2">
          <InteractivePhysicsSimulationController type={simType} />
        </div>
      );
      continue;
    }

    // Special Trigger for Instrument / Example Strip
    if (trimmed.toLowerCase().includes('[instruments_strip]') || trimmed.toLowerCase().includes('[sound_examples_strip]')) {
      flushList();
      elements.push(<div key={`inst-${i}`}><InstrumentExampleStrip /></div>);
      continue;
    }

    // Star / Asterisk Section Header (e.g., ✳️ KEY CHARACTERISTICS & PROPERTIES :)
    if (/^(\*|✳️|✦|★)\s+([^*:]+)(:)?/.test(trimmed) && !trimmed.startsWith('**') && !trimmed.startsWith('* ')) {
      flushList();
      const match = trimmed.match(/^(\*|✳️|✦|★)\s+([^:]+)(:)?(.*)$/);
      if (match) {
        const title = match[2].trim();
        const rest = (match[4] || '').trim();
        elements.push(
          <div key={`star-head-${i}`} className="mt-5 mb-2.5">
            <div className={`flex items-center gap-2 text-sm sm:text-base font-bold font-display border-b ${isDark ? 'border-[rgba(0,217,255,0.3)]' : 'border-indigo-200'} pb-1.5 break-words`}>
              <span className={`${starIconColor} text-base shrink-0`}>✳️</span>
              <span className={`tracking-wide font-bold ${starTitleClass}`}>
                {title} {match[3] || ':'}
              </span>
            </div>
            {rest && (
              <p className={`mt-1.5 ${bodyTextClass} ${textSizeClass} break-words font-medium`}>
                {renderInline(rest)}
              </p>
            )}
          </div>
        );
        continue;
      }
    }

    // Cloud / Callout Bubble
    if (trimmed.startsWith('☁️') || trimmed.startsWith('[MEDIUM]') || trimmed.startsWith('[CALLOUT]') || trimmed.startsWith('☁️ [') || trimmed.startsWith('[NOTE]')) {
      flushList();
      const cleanCallout = trimmed.replace(/^(☁️|\[MEDIUM\]|\[CALLOUT\]|\[NOTE\])\s*(\[)?/, '').replace(/\]$/, '');
      elements.push(
        <div key={`cloud-${i}`} className={`my-3 p-3.5 rounded-2xl ${isDark ? 'bg-[#081B2E] border-[#0284C7]/60 text-[#BAE6FD] shadow-[0_0_15px_rgba(2,132,199,0.08)]' : 'bg-sky-50/90 border-sky-200 text-sky-950'} border text-xs sm:text-sm flex items-start gap-2.5 shadow-xs break-words font-medium`}>
          <span className="text-xl shrink-0 mt-0.5 text-[#38BDF8]">☁️</span>
          <div className="leading-relaxed flex-1 min-w-0">
            {renderInline(cleanCallout)}
          </div>
        </div>
      );
      continue;
    }

    // Formula / Spec Box (e.g. 📦 SPECIFICATION / SPEED / FORMULA: ... or 📦 [ ... ])
    if (trimmed.startsWith('📦') || trimmed.startsWith('[FORMULA_BOX]') || trimmed.startsWith('[SPEC_BOX]') || (trimmed.startsWith('[') && trimmed.includes('বেগ') && trimmed.endsWith(']'))) {
      flushList();
      const cleanBox = trimmed.replace(/^(📦|\[FORMULA_BOX\]|\[SPEC_BOX\])\s*(\[)?/, '').replace(/\]$/, '');
      elements.push(
        <div key={`formula-${i}`} className={`my-3.5 p-3.5 sm:p-4 rounded-2xl ${isDark ? 'bg-[#241505] border-[#F59E0B]/60 text-[#FEF3C7] shadow-[0_0_15px_rgba(245,158,11,0.08)]' : 'notebook-postit border-amber-300'} border shadow-sm text-xs sm:text-sm break-words relative overflow-hidden`}>
          {!isDark && (
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-16 h-3 notebook-tape rounded-b-xs" />
          )}
          <div className={`text-xs font-display font-bold uppercase tracking-widest ${isDark ? 'text-[#FBBF24]' : 'text-amber-900'} mb-2 flex items-center gap-1.5`}>
            <Sparkles className={`w-3.5 h-3.5 ${isDark ? 'text-[#FBBF24]' : 'text-amber-700'}`} />
            <span>KEY SPECIFICATION & FORMULAS (सूत्र ও পরিমাপ)</span>
          </div>
          <div className={`${isDark ? 'text-[#FFFBEB]' : 'text-slate-900'} whitespace-pre-wrap leading-relaxed font-semibold`}>
            {renderInline(cleanBox)}
          </div>
        </div>
      );
      continue;
    }

    // Conclusion / Summary (উপসংহার : ...)
    if (trimmed.startsWith('উপসংহার :') || trimmed.startsWith('উপসংহার:') || trimmed.startsWith('**উপসংহার') || trimmed.startsWith('Conclusion:')) {
      flushList();
      elements.push(
        <div key={`concl-${i}`} className={`mt-4 p-3.5 rounded-2xl ${isDark ? 'bg-[#052317] border-[#10B981]/60 text-[#A7F3D0] shadow-[0_0_15px_rgba(16,185,129,0.08)]' : 'bg-emerald-50/90 border-emerald-300 text-emerald-950'} border text-xs sm:text-sm flex items-start gap-2.5 break-words shadow-xs`}>
          <CheckCircle2 className={`w-4 h-4 shrink-0 ${isDark ? 'text-[#34D399]' : 'text-emerald-600'} mt-0.5`} />
          <div className="leading-relaxed font-bold flex-1 min-w-0">
            {renderInline(trimmed)}
          </div>
        </div>
      );
      continue;
    }

    // Headings
    if (trimmed.startsWith('### ')) {
      flushList();
      elements.push(
        <h4 key={`h3-${i}`} className={`mt-3.5 mb-1.5 text-xs font-display font-bold uppercase tracking-wider ${subHeadingTextClass} break-words`}>
          {renderInline(trimmed.replace(/^###\s+/, ''))}
        </h4>
      );
      continue;
    }
    if (trimmed.startsWith('## ')) {
      flushList();
      elements.push(
        <h3 key={`h2-${i}`} className={`mt-4 mb-2 text-sm sm:text-base font-display font-bold tracking-wide ${headingTextClass} flex items-center gap-2 break-words`}>
          <span className={`w-2 h-2 rounded-full ${h2DotClass} shrink-0`} />
          <span>{renderInline(trimmed.replace(/^##\s+/, ''))}</span>
        </h3>
      );
      continue;
    }
    if (trimmed.startsWith('# ')) {
      flushList();
      elements.push(
        <div key={`h1-${i}`} className={`mt-2 mb-3 p-3 sm:p-4 rounded-2xl ${isDark ? 'bg-[#0A1628] border-[rgba(0,217,255,0.35)] text-white shadow-[0_0_15px_rgba(0,217,255,0.08)]' : 'bg-indigo-50/90 border-indigo-200 text-slate-900'} border flex items-center justify-between gap-2 break-words shadow-xs`}>
          <div className="flex-1 min-w-0">
            <h2 className={`text-base sm:text-lg font-display font-bold ${headingTextClass} tracking-wide break-words`}>
              {renderInline(trimmed.replace(/^#\s+/, ''))}
            </h2>
            <div className={`text-[10px] ${isDark ? 'text-[#8292A6]' : 'text-slate-600'} font-mono mt-0.5`}>
              Academic Study Sheet & Visual Reference Notes
            </div>
          </div>
          <span className={`text-[10px] sm:text-xs px-2.5 py-1 rounded-full ${isDark ? 'bg-[#00D9FF]/15 text-[#00D9FF] border border-[#00D9FF]/40' : 'bg-indigo-100 text-indigo-800 border-indigo-200'} font-display uppercase font-bold shrink-0`}>
            STUDY NOTE
          </span>
        </div>
      );
      continue;
    }

    // Blockquote
    if (trimmed.startsWith('> ')) {
      flushList();
      elements.push(
        <blockquote key={`quote-${i}`} className={`my-2.5 pl-3 border-l-3 ${isDark ? 'border-[#A855F7] bg-[#121124] text-[#E2E8F0]' : 'border-indigo-500 bg-indigo-50/70 text-[#0F172A]'} italic text-xs py-1.5 rounded-r-lg break-words font-medium`}>
          {renderInline(trimmed.replace(/^>\s+/, ''))}
        </blockquote>
      );
      continue;
    }

    // Unordered List Items
    if (trimmed.startsWith('• ') || trimmed.startsWith('- ') || (trimmed.startsWith('* ') && !trimmed.startsWith('**'))) {
      if (listType !== 'ul') flushList();
      listType = 'ul';
      const cleanText = trimmed.replace(/^([•\-\*]\s+)/, '');
      listItems.push(
        <li key={`li-${listItems.length}`} className={`${bodyTextClass} leading-relaxed ${textSizeClass} break-words pl-1 font-medium`}>
          {renderInline(cleanText)}
        </li>
      );
      continue;
    }

    // Ordered List Items
    const orderedMatch = trimmed.match(/^(\d+)\.\s+(.*)$/);
    if (orderedMatch) {
      if (listType !== 'ol') flushList();
      listType = 'ol';
      const itemContent = orderedMatch[2];
      listItems.push(
        <li key={`oli-${listItems.length}`} className={`${bodyTextClass} leading-relaxed ${textSizeClass} break-words pl-1 font-medium`}>
          {renderInline(itemContent)}
        </li>
      );
      continue;
    }

    // Empty lines
    if (!trimmed) {
      flushList();
      continue;
    }

    // Normal Paragraph
    flushList();
    elements.push(
      <p key={`p-${elements.length}`} className={`my-1.5 ${bodyTextClass} ${textSizeClass} leading-relaxed break-words font-medium`}>
        {renderInline(rawLine)}
      </p>
    );
  }

  flushList();
  if (inTable) flushTable();

  if (inCodeBlock && codeBlockLines.length > 0) {
    elements.push(
      <CodeBlock key={`code-end`} code={codeBlockLines.join('\n')} />
    );
  }

  return <div className="space-y-1 text-left w-full max-w-full overflow-hidden break-words">{elements}</div>;
}
