const fs = require('fs');

const content = `import React, { useMemo } from 'react';
import { motion } from 'motion/react';

interface Node {
  id: string;
  label: string;
}

interface Edge {
  from: string;
  to: string;
  label?: string;
}

export function Diagram({ subject, nodes, edges }: { subject?: string, nodes: Node[], edges: Edge[] }) {
  // Determine style based on subject
  let bg = "#0d0e15";
  let border = "border-cyan-500/30";
  let stroke = "#06b6d4";
  let textFill = "#94a3b8";
  let nodeFill = "#1e1b4b";
  let nodeStroke = "#8b5cf6";
  let nodeText = "#e2e8f0";
  let font = "font-mono";

  if (subject === 'HISTORY') {
    bg = "#fef3c7";
    border = "border-[#d97706]/30";
    stroke = "#b45309";
    textFill = "#78350f";
    nodeFill = "#fde68a";
    nodeStroke = "#d97706";
    nodeText = "#78350f";
    font = "font-serif";
  } else if (subject === 'SCIENCE' || subject === 'LIFE_SCIENCE') {
    bg = "#f0fdf4";
    border = "border-[#16a34a]/30";
    stroke = "#16a34a";
    textFill = "#166534";
    nodeFill = "#dcfce3";
    nodeStroke = "#22c55e";
    nodeText = "#14532d";
    font = "font-sans";
  } else if (subject === 'MATHEMATICS') {
    bg = "#f8fafc";
    border = "border-[#475569]/30";
    stroke = "#475569";
    textFill = "#334155";
    nodeFill = "#e2e8f0";
    nodeStroke = "#64748b";
    nodeText = "#0f172a";
    font = "font-mono";
  } else if (subject === 'GEOGRAPHY') {
    bg = "#ecfccb";
    border = "border-[#65a30d]/30";
    stroke = "#4d7c0f";
    textFill = "#3f6212";
    nodeFill = "#d9f99d";
    nodeStroke = "#84cc16";
    nodeText = "#1a2e05";
    font = "font-sans";
  }

  const layout = useMemo(() => {
    const nodeMap = new Map();
    nodes.forEach((n, i) => {
      let x = 150;
      let y = 50 + i * 80;
      if (subject === 'HISTORY') {
        // Timeline layout
        x = 60 + i * 140;
        y = 150 + (i % 2 === 0 ? -40 : 40);
      } else if (nodes.length > 3 && subject !== 'MATHEMATICS') {
        // distribute in a circle
        const angle = (i / nodes.length) * Math.PI * 2;
        const radius = 120;
        x = 200 + Math.cos(angle) * radius;
        y = 200 + Math.sin(angle) * radius;
      } else {
        // Default / Math layout
        x = 200;
        y = 50 + i * 100;
      }
      nodeMap.set(n.id, { x, y, ...n });
    });
    return nodeMap;
  }, [nodes, subject]);

  const svgWidth = subject === 'HISTORY' ? Math.max(400, nodes.length * 140) : 400;
  const svgHeight = subject === 'HISTORY' ? 300 : (nodes.length > 3 && subject !== 'MATHEMATICS' ? 400 : Math.max(300, nodes.length * 100 + 50));

  return (
    <div className={\`w-full border rounded-lg p-4 my-2 overflow-x-auto \${border}\`} style={{ backgroundColor: bg }}>
      <svg width={svgWidth} height={svgHeight} className="mx-auto" style={{ minWidth: svgWidth }}>
        <defs>
          <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 0 L 10 5 L 0 10 z" fill={stroke} />
          </marker>
        </defs>
        {subject === 'HISTORY' && (
          <line x1="20" y1="150" x2={svgWidth - 20} y2="150" stroke={stroke} strokeWidth="4" opacity="0.3" strokeDasharray="8 8" />
        )}
        {edges.map((e, i) => {
          const from = layout.get(e.from);
          const to = layout.get(e.to);
          if (!from || !to) return null;
          return (
            <g key={i}>
              <line x1={from.x} y1={from.y} x2={to.x} y2={to.y} stroke={stroke} strokeWidth="2" markerEnd="url(#arrow)" opacity="0.8" />
              {e.label && (
                <text x={(from.x + to.x) / 2} y={(from.y + to.y) / 2 - 5} fill={textFill} fontSize="10" textAnchor="middle" className={font}>
                  {e.label}
                </text>
              )}
            </g>
          );
        })}
        {Array.from(layout.values()).map((n: any) => (
          <g key={n.id}>
            <rect x={n.x - 60} y={n.y - 20} width="120" height="40" rx="8" fill={nodeFill} stroke={nodeStroke} strokeWidth="2" />
            <text x={n.x} y={n.y + 4} fill={nodeText} fontSize="12" textAnchor="middle" className={\`\${font} font-bold\`}>
              {n.label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}
`;

fs.writeFileSync('src/components/Diagram.tsx', content);
console.log("Updated Diagram.tsx");
