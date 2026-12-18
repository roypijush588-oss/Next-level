import React, { useState } from 'react';
import { 
  GitCommit, 
  ArrowRight, 
  Layers, 
  Cpu, 
  Zap, 
  Database, 
  Globe, 
  ShieldCheck, 
  Box, 
  Activity, 
  CheckCircle2, 
  Maximize2, 
  Minimize2,
  Copy,
  Check,
  Compass,
  Workflow
} from 'lucide-react';
import { SimulationControlDiagram } from './physics/SimulationControlDiagram';
import { PhysicsSimType } from './InteractivePhysicsSimulationController';

export interface DiagramNode {
  id: string;
  label: string;
  description?: string;
  category?: 'start' | 'process' | 'decision' | 'end' | 'client' | 'server' | 'database' | 'service';
  subItems?: string[];
  status?: string;
  badge?: string;
}

export interface DiagramData {
  type: 'flowchart' | 'architecture' | 'circuit' | 'physics' | 'concept_map' | 'process' | 'generic';
  title?: string;
  subtitle?: string;
  nodes?: DiagramNode[];
  edges?: { from: string; to: string; label?: string; style?: string }[];
  physicsType?: PhysicsSimType;
  physicsParams?: Record<string, number>;
  rawContent?: string;
}

/**
 * Parses raw diagram text from markdown tags or fenced blocks into structured DiagramData.
 */
export function parseDiagramContent(raw: string, defaultType: DiagramData['type'] = 'flowchart'): DiagramData {
  const trimmed = raw.trim();

  // Check if it specifies a physics simulation diagram
  if (
    trimmed.includes('incline') || 
    trimmed.includes('friction') || 
    trimmed.includes('projectile') || 
    trimmed.includes('optics') || 
    trimmed.includes('pendulum') || 
    trimmed.includes('circuit') ||
    trimmed.includes('doppler') ||
    trimmed.includes('wave') ||
    trimmed.includes('faraday') ||
    trimmed.includes('gas_laws')
  ) {
    let physType: PhysicsSimType = 'mechanics_friction_incline';
    const low = trimmed.toLowerCase();
    if (low.includes('incline') || low.includes('friction') || low.includes('ramp')) physType = 'mechanics_friction_incline';
    else if (low.includes('newton') || low.includes('f_ma')) physType = 'newtons_laws_friction';
    else if (low.includes('projectile') || low.includes('trajectory')) physType = 'projectile_motion';
    else if (low.includes('pendulum')) physType = 'pendulum_gravity_damping';
    else if (low.includes('tir') || low.includes('refraction') || low.includes('snell')) physType = 'optics_refraction_tir';
    else if (low.includes('lens')) physType = 'lens_ray_optics';
    else if (low.includes('wave') || low.includes('superposition')) physType = 'wave_superposition';
    else if (low.includes('doppler')) physType = 'doppler_effect';
    else if (low.includes('circuit') || low.includes('ohm')) physType = 'circuits_ohms_law';
    else if (low.includes('faraday') || low.includes('induction')) physType = 'faradays_induction';
    else if (low.includes('gas') || low.includes('thermo')) physType = 'gas_laws_thermo';

    if (low.startsWith('[simulation_diagram') || low.startsWith('[vector_diagram') || low.startsWith('physics:')) {
      return {
        type: 'physics',
        title: 'Physics Vector & Coordinate Diagram',
        subtitle: `Mathematical Vector Schematic: ${physType.replace(/_/g, ' ').toUpperCase()}`,
        physicsType: physType,
        rawContent: trimmed
      };
    }
  }

  // Parse structured title | nodes
  const pipeParts = trimmed.split('|').map(s => s.trim());
  let title = 'Process Flow Diagram';
  let subtitle = 'Step-by-step Execution Schematic';
  let body = trimmed;
  let type: DiagramData['type'] = defaultType;

  if (pipeParts.length > 1) {
    title = pipeParts[0].replace(/^\[(diagram|flowchart|architecture|circuit|concept_map):\s*/i, '').replace(/\]$/, '');
    body = pipeParts.slice(1).join(' | ');
  } else {
    body = trimmed.replace(/^\[(diagram|flowchart|architecture|circuit|concept_map):\s*/i, '').replace(/\]$/, '');
  }

  // Determine type if in header
  const lowRaw = raw.toLowerCase();
  if (lowRaw.includes('architecture') || lowRaw.includes('system') || lowRaw.includes('client') && lowRaw.includes('server')) {
    type = 'architecture';
  } else if (lowRaw.includes('circuit') || lowRaw.includes('voltage') || lowRaw.includes('resistor')) {
    type = 'circuit';
  } else if (lowRaw.includes('concept') || lowRaw.includes('mindmap')) {
    type = 'concept_map';
  }

  // Parse arrows (-> or --> or =>)
  const arrowDelimiters = /\s*(?:-->|->|=>|→|⟶)\s*/g;
  const rawSegments = body.split(arrowDelimiters);

  if (rawSegments.length > 1) {
    const nodes: DiagramNode[] = rawSegments.map((seg, idx) => {
      const cleanSeg = seg.trim();
      // Match "Layer Name [Sub 1, Sub 2]" or "Node: Description"
      const bracketMatch = cleanSeg.match(/^(.*?)\[(.*?)\]$/);
      if (bracketMatch) {
        return {
          id: `node-${idx}`,
          label: bracketMatch[1].trim(),
          subItems: bracketMatch[2].split(',').map(s => s.trim()),
          category: idx === 0 ? 'client' : idx === rawSegments.length - 1 ? 'database' : 'server'
        };
      }

      const colonMatch = cleanSeg.match(/^(.*?):(.*)$/);
      if (colonMatch) {
        return {
          id: `node-${idx}`,
          label: colonMatch[1].trim(),
          description: colonMatch[2].trim(),
          category: idx === 0 ? 'start' : idx === rawSegments.length - 1 ? 'end' : 'process'
        };
      }

      return {
        id: `node-${idx}`,
        label: cleanSeg,
        category: idx === 0 ? 'start' : idx === rawSegments.length - 1 ? 'end' : 'process'
      };
    });

    return {
      type,
      title,
      subtitle: `${nodes.length} connected stages / components`,
      nodes,
      rawContent: trimmed
    };
  }

  // Default fallback single card / structured list
  return {
    type: 'generic',
    title: title || 'System Schematic',
    subtitle: 'Visual Architecture Overview',
    rawContent: body
  };
}

export interface ChatDiagramRendererProps {
  key?: React.Key;
  data?: DiagramData;
  rawContent?: string;
  className?: string;
}

export const ChatDiagramRenderer: React.FC<ChatDiagramRendererProps> = ({ 
  data, 
  rawContent,
  className = ''
}) => {
  const [isCopied, setIsCopied] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  const diagram = data || (rawContent ? parseDiagramContent(rawContent) : null);

  if (!diagram) return null;

  const handleCopy = () => {
    if (diagram.rawContent) {
      navigator.clipboard.writeText(diagram.rawContent);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    }
  };

  // If this is a Physics simulation vector diagram
  if (diagram.type === 'physics' && diagram.physicsType) {
    return (
      <div className="my-3.5 rounded-2xl overflow-hidden border border-indigo-500/30 bg-slate-950 shadow-md">
        <SimulationControlDiagram
          activeSim={diagram.physicsType}
          title={diagram.title || 'PHYSICS VECTOR & COORDINATE SCHEMATIC'}
          subtitle={diagram.subtitle || 'Real-time Mathematical Vectors & Coordinate HUD'}
        />
      </div>
    );
  }

  // If this is an Architecture / Layer Diagram
  if (diagram.type === 'architecture' && diagram.nodes && diagram.nodes.length > 0) {
    return (
      <div className="my-3.5 p-3.5 sm:p-4 rounded-2xl bg-slate-900 border border-slate-700/80 shadow-md text-white">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-2.5 mb-3.5">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400">
              <Layers className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs sm:text-sm font-display font-bold text-slate-100 tracking-wide">
                {diagram.title || 'System Architecture Schematic'}
              </h4>
              <p className="text-[10px] text-slate-400 font-mono">
                {diagram.subtitle || 'Multi-tier Component Flow & Hierarchy'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleCopy}
              className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-700 text-xs transition-colors"
              title="Copy Diagram Code"
            >
              {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {/* Multi-tier Architecture Cards */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-3 overflow-x-auto py-2">
          {diagram.nodes.map((node, idx) => (
            <React.Fragment key={node.id}>
              <div className="flex-1 w-full md:w-auto min-w-[160px] p-3 rounded-xl bg-slate-800/90 border border-slate-700 hover:border-indigo-500/50 transition-all shadow-sm flex flex-col justify-between">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-1.5">
                    {idx === 0 ? (
                      <Globe className="w-3.5 h-3.5 text-sky-400" />
                    ) : idx === (diagram.nodes?.length ?? 1) - 1 ? (
                      <Database className="w-3.5 h-3.5 text-amber-400" />
                    ) : (
                      <Cpu className="w-3.5 h-3.5 text-indigo-400" />
                    )}
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400">
                      Tier {idx + 1}
                    </span>
                  </div>
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                </div>

                <div className="font-bold text-xs sm:text-sm text-slate-100 mb-1">
                  {node.label}
                </div>

                {node.description && (
                  <p className="text-[11px] text-slate-300 leading-relaxed font-medium mb-2">
                    {node.description}
                  </p>
                )}

                {node.subItems && node.subItems.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2 pt-2 border-t border-slate-700/60">
                    {node.subItems.map((sub, sIdx) => (
                      <span
                        key={sIdx}
                        className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-slate-900/80 text-indigo-300 border border-slate-700"
                      >
                        {sub}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {idx < (diagram.nodes?.length ?? 0) - 1 && (
                <div className="flex flex-col md:flex-row items-center justify-center text-indigo-400 font-mono text-xs px-1">
                  <div className="hidden md:flex flex-col items-center">
                    <ArrowRight className="w-4 h-4 text-indigo-400" />
                    <span className="text-[9px] text-slate-500 mt-0.5">REST/WSS</span>
                  </div>
                  <div className="flex md:hidden items-center my-1 text-indigo-400 text-xs">
                    ↓
                  </div>
                </div>
              )}
            </React.Fragment>
          ))}
        </div>
      </div>
    );
  }

  // If this is a Step-by-Step Flowchart Diagram
  if (diagram.nodes && diagram.nodes.length > 0) {
    return (
      <div className="my-3.5 p-3.5 sm:p-4 rounded-2xl bg-slate-900 border border-slate-700/80 shadow-md text-white">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-2.5 mb-3.5">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
              <Workflow className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs sm:text-sm font-display font-bold text-slate-100 tracking-wide">
                {diagram.title || 'Process Flowchart'}
              </h4>
              <p className="text-[10px] text-slate-400 font-mono">
                {diagram.subtitle || 'Sequential Execution Chain'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleCopy}
              className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-700 text-xs transition-colors"
              title="Copy Diagram Code"
            >
              {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {/* Flowchart Steps Render */}
        <div className="space-y-2">
          {diagram.nodes.map((node, idx) => {
            const isFirst = idx === 0;
            const isLast = idx === (diagram.nodes?.length ?? 1) - 1;

            return (
              <div key={node.id} className="relative flex items-start gap-3 group">
                {/* Node Step Icon & Vertical Line */}
                <div className="flex flex-col items-center shrink-0">
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center font-mono font-bold text-xs border ${
                      isFirst
                        ? 'bg-sky-500/20 text-sky-300 border-sky-500/50'
                        : isLast
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50'
                        : 'bg-indigo-500/20 text-indigo-300 border-indigo-500/50'
                    }`}
                  >
                    {idx + 1}
                  </div>
                  {!isLast && (
                    <div className="w-0.5 h-8 bg-gradient-to-b from-indigo-500/40 to-slate-700 my-1" />
                  )}
                </div>

                {/* Node Content Card */}
                <div className="flex-1 p-2.5 sm:p-3 rounded-xl bg-slate-800/80 border border-slate-700/80 group-hover:border-indigo-500/50 transition-colors">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-xs sm:text-sm text-slate-100">
                      {node.label}
                    </span>
                    {node.badge && (
                      <span className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-indigo-900/60 text-indigo-300 border border-indigo-700/60">
                        {node.badge}
                      </span>
                    )}
                  </div>
                  {node.description && (
                    <p className="text-[11px] text-slate-300 mt-1 leading-relaxed font-medium">
                      {node.description}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // Fallback Generic Visual Block
  return (
    <div className="my-3 p-3.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 text-xs font-mono shadow-sm">
      <div className="flex items-center gap-2 text-indigo-400 font-bold mb-2 pb-1 border-b border-slate-800">
        <Compass className="w-4 h-4" />
        <span>{diagram.title || 'Visual Schematic'}</span>
      </div>
      <div className="whitespace-pre-wrap leading-relaxed">
        {diagram.rawContent}
      </div>
    </div>
  );
}
