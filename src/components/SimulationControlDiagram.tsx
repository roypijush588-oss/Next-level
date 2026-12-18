import React, { useState } from 'react';
import { Compass, Maximize2, Minimize2, Grid, Eye, Activity, Sparkles, Layers, RefreshCw } from 'lucide-react';
import { PhysicsSimType } from './InteractivePhysicsSimulationController';

// Re-export base components, types, and hooks from physics submodule
export * from './physics/SimulationControlDiagram';

// -------------------------------------------------------------
// SVG Helper & Vector Primitives
// -------------------------------------------------------------

export function VectorArrowSvg({
  x1,
  y1,
  x2,
  y2,
  color = '#38bdf8',
  label,
  subLabel,
  strokeWidth = 2,
  dashed = false
}: {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color?: string;
  label?: string;
  subLabel?: string;
  strokeWidth?: number;
  dashed?: boolean;
  key?: React.Key;
}) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.sqrt(dx * dx + dy * dy);
  if (len < 1) return null;

  const angle = Math.atan2(dy, dx);
  const headLen = Math.min(8, Math.max(5, strokeWidth * 3));
  const arrowX1 = x2 - headLen * Math.cos(angle - Math.PI / 6);
  const arrowY1 = y2 - headLen * Math.sin(angle - Math.PI / 6);
  const arrowX2 = x2 - headLen * Math.cos(angle + Math.PI / 6);
  const arrowY2 = y2 - headLen * Math.sin(angle + Math.PI / 6);

  const midX = (x1 + x2) / 2;
  const midY = (y1 + y2) / 2;
  const offsetX = -Math.sin(angle) * 10;
  const offsetY = Math.cos(angle) * 10;

  return (
    <g>
      <line
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        stroke={color}
        strokeWidth={strokeWidth}
        strokeDasharray={dashed ? '3 3' : undefined}
      />
      <polygon
        points={`${x2},${y2} ${arrowX1},${arrowY1} ${arrowX2},${arrowY2}`}
        fill={color}
      />
      {label && (
        <text
          x={midX + offsetX}
          y={midY + offsetY}
          fill={color}
          fontSize="9"
          fontWeight="bold"
          textAnchor="middle"
          fontFamily="monospace"
          className="select-none"
        >
          {label}
        </text>
      )}
      {subLabel && (
        <text
          x={midX + offsetX}
          y={midY + offsetY + 9}
          fill={color}
          fontSize="7.5"
          opacity={0.85}
          textAnchor="middle"
          fontFamily="sans-serif"
          className="select-none"
        >
          {subLabel}
        </text>
      )}
    </g>
  );
}

// -------------------------------------------------------------
// 1. Inclined Plane Mechanics SVG Diagram
// -------------------------------------------------------------

export function InclineControlDiagramSvg({
  mass,
  gravity,
  friction,
  angle,
  showGrid = true
}: {
  mass: number;
  gravity: number;
  friction: number;
  angle: number;
  showGrid?: boolean;
}) {
  const rad = (angle * Math.PI) / 180;
  const mg = Math.max(0.1, mass * gravity);
  const normalForce = mg * Math.cos(rad);
  const parallelGrav = mg * Math.sin(rad);
  const maxFriction = friction * normalForce;
  const willSlide = parallelGrav > maxFriction && angle > 0;
  const netForce = willSlide ? parallelGrav - maxFriction : 0;
  const acceleration = willSlide ? netForce / Math.max(0.1, mass) : 0;

  // Geometry
  const ox = 45;
  const oy = 185;
  const rampW = 280;
  const rampH = rampW * Math.tan(rad);
  const ex = ox + rampW;
  const ey = Math.max(30, oy - rampH);

  // Block placement at center of ramp
  const bx = ox + rampW * 0.5;
  const by = oy - rampH * 0.5;
  const bw = 38;
  const bh = 24;

  return (
    <svg viewBox="0 0 380 220" className="w-full h-auto select-none">
      <defs>
        <pattern id="diagGridIncline" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#1e293b" strokeWidth="0.6" opacity="0.6" />
        </pattern>
        <linearGradient id="rampGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1e293b" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#0f172a" stopOpacity="0.7" />
        </linearGradient>
      </defs>
      {showGrid && <rect width="380" height="220" fill="url(#diagGridIncline)" rx="8" />}

      {/* Ground Line */}
      <line x1="20" y1={oy} x2="360" y2={oy} stroke="#334155" strokeWidth="2" strokeDasharray="4 2" />

      {/* Inclined Wedge Polygon */}
      <polygon
        points={`${ox},${oy} ${ex},${oy} ${ex},${ey}`}
        fill="url(#rampGrad)"
        stroke="#6366f1"
        strokeWidth="2"
      />

      {/* Angle Arc θ */}
      <path
        d={`M ${ox + 35} ${oy} A 35 35 0 0 0 ${ox + 35 * Math.cos(rad)} ${oy - 35 * Math.sin(rad)}`}
        fill="none"
        stroke="#38bdf8"
        strokeWidth="2"
      />
      <text x={ox + 42} y={oy - 8} fill="#38bdf8" fontSize="10" fontWeight="bold" fontFamily="monospace">
        θ = {angle}°
      </text>

      {/* Block on Ramp with Rotation */}
      <g transform={`translate(${bx}, ${by}) rotate(${-angle})`}>
        <rect
          x={-bw / 2}
          y={-bh}
          width={bw}
          height={bh}
          rx="3"
          fill="#f59e0b"
          stroke="#fbbf24"
          strokeWidth="1.5"
        />
        <text x="0" y={-bh / 2 + 3} fill="#000" fontSize="9" fontWeight="bold" textAnchor="middle" fontFamily="monospace">
          m={mass}kg
        </text>

        {/* Normal Force N */}
        <VectorArrowSvg
          x1={0}
          y1={-bh}
          x2={0}
          y2={-bh - Math.min(55, normalForce * 0.7)}
          color="#38bdf8"
          label={`N=${normalForce.toFixed(1)}N`}
          strokeWidth={2.2}
        />

        {/* Friction Force f_k (opposing down-slope) */}
        <VectorArrowSvg
          x1={bw / 2}
          y1={-bh / 2}
          x2={bw / 2 + Math.min(45, maxFriction * 0.7)}
          y2={-bh / 2}
          color="#c084fc"
          label={`f_k=${maxFriction.toFixed(1)}N`}
          strokeWidth={2}
        />

        {/* Component Down Slope F_|| */}
        <VectorArrowSvg
          x1={-bw / 2}
          y1={-bh / 2}
          x2={-bw / 2 - Math.min(55, parallelGrav * 0.7)}
          y2={-bh / 2}
          color="#f43f5e"
          label={`F_||=${parallelGrav.toFixed(1)}N`}
          strokeWidth={2}
        />

        {/* Acceleration Vector a */}
        {willSlide && (
          <VectorArrowSvg
            x1={-bw / 2}
            y1={bh + 12}
            x2={-bw / 2 - Math.min(50, acceleration * 8)}
            y2={bh + 12}
            color="#10b981"
            label={`a=${acceleration.toFixed(2)}m/s²`}
            strokeWidth={2.5}
          />
        )}
      </g>

      {/* Gravity Vector W = mg (Straight Down in World Space) */}
      <VectorArrowSvg
        x1={bx}
        y1={by}
        x2={bx}
        y2={by + Math.min(55, mg * 0.65)}
        color="#f59e0b"
        label={`W=mg=${mg.toFixed(1)}N`}
        strokeWidth={2.2}
      />

      {/* State & Incline Legend */}
      <g transform="translate(15, 20)">
        <rect width="130" height="42" rx="6" fill="#0f172a" stroke="#334155" strokeWidth="1" />
        <text x="8" y="15" fill="#94a3b8" fontSize="8" fontWeight="bold">INCLINE CONTROL FBD</text>
        <text x="8" y="27" fill={willSlide ? '#34d399' : '#f59e0b'} fontSize="9" fontWeight="bold" fontFamily="monospace">
          {willSlide ? '⚡ SLIDING (DYNAMICS)' : '🛑 STATIC EQUILIBRIUM'}
        </text>
        <text x="8" y="37" fill="#38bdf8" fontSize="8" fontFamily="monospace">
          μ = {friction.toFixed(2)} | g = {gravity.toFixed(1)} m/s²
        </text>
      </g>
    </svg>
  );
}

// -------------------------------------------------------------
// 2. Projectile Motion Trajectory SVG Diagram
// -------------------------------------------------------------

export function ProjectileControlDiagramSvg({
  v0,
  theta,
  g,
  m,
  k,
  showGrid = true
}: {
  v0: number;
  theta: number;
  g: number;
  m: number;
  k: number;
  showGrid?: boolean;
}) {
  const rad = (theta * Math.PI) / 180;
  const safeG = Math.max(0.1, g);
  const tFlight = (2 * v0 * Math.sin(rad)) / safeG;
  const maxHeight = (Math.pow(v0 * Math.sin(rad), 2)) / (2 * safeG);
  const rangeIdeal = (Math.pow(v0, 2) * Math.sin(2 * rad)) / safeG;
  const dragFactor = Math.max(0.3, 1 - (k * 1.8) / Math.sqrt(Math.max(0.1, m)));
  const rangeReal = rangeIdeal * dragFactor;

  const v0x = v0 * Math.cos(rad);
  const v0y = v0 * Math.sin(rad);

  const originX = 40;
  const originY = 185;
  const maxPlotW = 290;
  const maxPlotH = 130;

  const scaleX = maxPlotW / Math.max(1, rangeReal * 1.15);
  const scaleY = maxPlotH / Math.max(1, maxHeight * 1.25);

  const pointsCount = 30;
  const pathD = Array.from({ length: pointsCount + 1 }).map((_, i) => {
    const frac = i / pointsCount;
    const t = frac * tFlight;
    const x = v0x * t * dragFactor;
    const y = v0y * t - 0.5 * safeG * t * t;
    const px = originX + x * scaleX;
    const py = originY - Math.max(0, y) * scaleY;
    return `${i === 0 ? 'M' : 'L'} ${px.toFixed(1)} ${py.toFixed(1)}`;
  }).join(' ');

  const peakX = originX + (rangeReal / 2) * scaleX;
  const peakY = originY - maxHeight * scaleY;
  const landX = originX + rangeReal * scaleX;

  return (
    <svg viewBox="0 0 380 220" className="w-full h-auto select-none">
      <defs>
        <pattern id="projGridDiagram" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#1e293b" strokeWidth="0.6" opacity="0.6" />
        </pattern>
      </defs>
      {showGrid && <rect width="380" height="220" fill="url(#projGridDiagram)" rx="8" />}

      {/* Coordinate Axes */}
      <line x1={originX} y1={originY} x2={360} y2={originY} stroke="#475569" strokeWidth="1.5" />
      <line x1={originX} y1={originY} x2={originX} y2={25} stroke="#475569" strokeWidth="1.5" />
      <text x={350} y={originY + 14} fill="#64748b" fontSize="8" fontFamily="monospace">x (m)</text>
      <text x={originX - 18} y={35} fill="#64748b" fontSize="8" fontFamily="monospace">y (m)</text>

      {/* Parabolic Trajectory */}
      <path d={pathD} fill="none" stroke="#10b981" strokeWidth="2.5" />

      {/* Launch Velocity Vector and Components */}
      <VectorArrowSvg
        x1={originX}
        y1={originY}
        x2={originX + Math.min(65, v0x * 0.9)}
        y2={originY - Math.min(65, v0y * 0.9)}
        color="#38bdf8"
        label={`v₀=${v0}m/s`}
        strokeWidth={2.2}
      />
      <line
        x1={originX}
        y1={originY}
        x2={originX + Math.min(65, v0x * 0.9)}
        y2={originY}
        stroke="#38bdf8"
        strokeWidth="1"
        strokeDasharray="2 2"
      />
      <line
        x1={originX + Math.min(65, v0x * 0.9)}
        y1={originY}
        x2={originX + Math.min(65, v0x * 0.9)}
        y2={originY - Math.min(65, v0y * 0.9)}
        stroke="#38bdf8"
        strokeWidth="1"
        strokeDasharray="2 2"
      />
      <text x={originX + 15} y={originY + 11} fill="#38bdf8" fontSize="7.5" fontFamily="monospace">
        v_0x={v0x.toFixed(1)}
      </text>

      {/* Peak Altitude Indicator */}
      <line x1={peakX} y1={peakY} x2={peakX} y2={originY} stroke="#f59e0b" strokeWidth="1" strokeDasharray="3 3" />
      <circle cx={peakX} cy={peakY} r="3" fill="#f59e0b" />
      <text x={peakX} y={peakY - 6} fill="#f59e0b" fontSize="8" fontWeight="bold" textAnchor="middle" fontFamily="monospace">
        H_max = {maxHeight.toFixed(1)}m
      </text>

      {/* Landing Range Pin */}
      <line x1={landX} y1={originY - 8} x2={landX} y2={originY + 8} stroke="#10b981" strokeWidth="2" />
      <text x={landX} y={originY + 18} fill="#10b981" fontSize="8.5" fontWeight="bold" textAnchor="middle" fontFamily="monospace">
        R = {rangeReal.toFixed(1)}m
      </text>

      {/* Info Card */}
      <g transform="translate(195, 20)">
        <rect width="165" height="48" rx="6" fill="#0f172a" stroke="#334155" strokeWidth="1" />
        <text x="8" y="14" fill="#94a3b8" fontSize="8" fontWeight="bold">TRAJECTORY PARAMETERS</text>
        <text x="8" y="26" fill="#38bdf8" fontSize="8.5" fontFamily="monospace">
          T = {tFlight.toFixed(2)}s | θ = {theta}°
        </text>
        <text x="8" y="38" fill="#10b981" fontSize="8.5" fontFamily="monospace">
          R = {rangeReal.toFixed(1)}m (Air Drag: {(airDragFactor(k, m) * 100).toFixed(0)}%)
        </text>
      </g>
    </svg>
  );
}

function airDragFactor(k: number, m: number) {
  return Math.max(0.3, 1 - (k * 1.8) / Math.sqrt(Math.max(0.1, m)));
}

// -------------------------------------------------------------
// 3. Newton's 2nd Law & Friction Free-Body Diagram SVG
// -------------------------------------------------------------

export function NewtonsLawControlDiagramSvg({
  force,
  mass,
  gravity,
  friction,
  showGrid = true
}: {
  force: number;
  mass: number;
  gravity: number;
  friction: number;
  showGrid?: boolean;
}) {
  const normal = mass * gravity;
  const maxStaticFriction = friction * normal;
  const isAccelerating = force > maxStaticFriction;
  const netForce = isAccelerating ? force - maxStaticFriction : 0;
  const acc = isAccelerating ? netForce / mass : 0;

  const cx = 190;
  const cy = 135;
  const bw = 64;
  const bh = 44;

  return (
    <svg viewBox="0 0 380 220" className="w-full h-auto select-none">
      <defs>
        <pattern id="nGridDiagram" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#1e293b" strokeWidth="0.6" opacity="0.6" />
        </pattern>
      </defs>
      {showGrid && <rect width="380" height="220" fill="url(#nGridDiagram)" rx="8" />}

      {/* Ground Surface */}
      <line x1="30" y1={cy + bh / 2} x2="350" y2={cy + bh / 2} stroke="#475569" strokeWidth="2.5" />
      {Array.from({ length: 16 }).map((_, i) => (
        <line
          key={i}
          x1={40 + i * 20}
          y1={cy + bh / 2}
          x2={30 + i * 20}
          y2={cy + bh / 2 + 8}
          stroke="#334155"
          strokeWidth="1.2"
        />
      ))}

      {/* Block Body */}
      <rect
        x={cx - bw / 2}
        y={cy - bh / 2}
        width={bw}
        height={bh}
        rx="4"
        fill="#3b82f6"
        stroke="#60a5fa"
        strokeWidth="2"
      />
      <text x={cx} y={cy + 4} fill="#ffffff" fontSize="11" fontWeight="bold" textAnchor="middle" fontFamily="monospace">
        m = {mass} kg
      </text>

      {/* Applied Force Vector (Rightward) */}
      <VectorArrowSvg
        x1={cx + bw / 2}
        y1={cy}
        x2={cx + bw / 2 + Math.min(85, force * 1.2)}
        y2={cy}
        color="#38bdf8"
        label={`F = ${force} N`}
        strokeWidth={3}
      />

      {/* Friction Vector (Leftward) */}
      <VectorArrowSvg
        x1={cx - bw / 2}
        y1={cy + bh / 2 - 4}
        x2={cx - bw / 2 - Math.min(75, maxStaticFriction * 1.2)}
        y2={cy + bh / 2 - 4}
        color="#f43f5e"
        label={`f = ${maxStaticFriction.toFixed(1)} N`}
        strokeWidth={2.5}
      />

      {/* Normal Force N (Upward) */}
      <VectorArrowSvg
        x1={cx}
        y1={cy - bh / 2}
        x2={cx}
        y2={cy - bh / 2 - Math.min(50, normal * 0.4)}
        color="#34d399"
        label={`N = ${normal.toFixed(1)} N`}
        strokeWidth={2}
      />

      {/* Weight W (Downward) */}
      <VectorArrowSvg
        x1={cx}
        y1={cy + bh / 2}
        x2={cx}
        y2={cy + bh / 2 + Math.min(50, normal * 0.4)}
        color="#f59e0b"
        label={`W = ${normal.toFixed(1)} N`}
        strokeWidth={2}
      />

      {/* Resulting Acceleration Vector */}
      {isAccelerating && (
        <VectorArrowSvg
          x1={cx}
          y1={cy - bh / 2 - 45}
          x2={cx + Math.min(70, acc * 12)}
          y2={cy - bh / 2 - 45}
          color="#10b981"
          label={`a = ${acc.toFixed(2)} m/s²`}
          strokeWidth={2.8}
        />
      )}

      {/* Dynamic Free-Body Diagram Overlay */}
      <g transform="translate(15, 15)">
        <rect width="135" height="42" rx="5" fill="#0f172a" stroke="#334155" strokeWidth="1" />
        <text x="8" y="14" fill="#94a3b8" fontSize="7.5" fontWeight="bold">NEWTON&apos;S 2ND LAW</text>
        <text x="8" y="26" fill={isAccelerating ? '#34d399' : '#f59e0b'} fontSize="9" fontWeight="bold" fontFamily="monospace">
          {isAccelerating ? `⚡ ত্বরণশীল a=${acc.toFixed(2)}` : '🛑 F ≤ f_max (স্থির)'}
        </text>
        <text x="8" y="37" fill="#38bdf8" fontSize="8" fontFamily="monospace">
          F_net = {netForce.toFixed(1)} N | μ = {friction.toFixed(2)}
        </text>
      </g>
    </svg>
  );
}

// -------------------------------------------------------------
// 4. Damped Harmonic Pendulum SVG Diagram
// -------------------------------------------------------------

export function PendulumControlDiagramSvg({
  mass,
  g,
  length,
  theta0,
  damping,
  time,
  showGrid = true
}: {
  mass: number;
  g: number;
  length: number;
  theta0: number;
  damping: number;
  time: number;
  showGrid?: boolean;
}) {
  const safeG = Math.max(0.1, g);
  const omega = Math.sqrt(safeG / Math.max(0.1, length));
  const currentThetaDeg = theta0 * Math.exp(-damping * 0.4 * (time % 10)) * Math.cos(omega * (time % 10));
  const currentRad = (currentThetaDeg * Math.PI) / 180;

  const originX = 190;
  const originY = 35;
  const pxLen = length * 26 + 45;

  const bobX = originX + pxLen * Math.sin(currentRad);
  const bobY = originY + pxLen * Math.cos(currentRad);
  const bobR = Math.min(18, Math.max(8, mass * 1.5 + 6));

  const period = 2 * Math.PI * Math.sqrt(length / safeG);
  const tension = mass * (safeG * Math.cos(currentRad) + length * omega * omega * Math.pow(Math.sin(currentRad), 2));

  return (
    <svg viewBox="0 0 380 220" className="w-full h-auto select-none">
      <defs>
        <pattern id="pendGridDiagram" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#1e293b" strokeWidth="0.6" opacity="0.6" />
        </pattern>
      </defs>
      {showGrid && <rect width="380" height="220" fill="url(#pendGridDiagram)" rx="8" />}

      {/* Pivot Support Ceiling */}
      <line x1="120" y1={originY} x2="260" y2={originY} stroke="#64748b" strokeWidth="4" strokeLinecap="round" />
      <circle cx={originX} cy={originY} r="4" fill="#cbd5e1" />

      {/* Equilibrium Reference Centerline */}
      <line x1={originX} y1={originY} x2={originX} y2={originY + pxLen + 20} stroke="#334155" strokeWidth="1" strokeDasharray="3 3" />

      {/* Swing Path Arc */}
      <path
        d={`M ${originX - pxLen * Math.sin((theta0 * Math.PI) / 180)} ${originY + pxLen * Math.cos((theta0 * Math.PI) / 180)} A ${pxLen} ${pxLen} 0 0 0 ${originX + pxLen * Math.sin((theta0 * Math.PI) / 180)} ${originY + pxLen * Math.cos((theta0 * Math.PI) / 180)}`}
        fill="none"
        stroke="#475569"
        strokeWidth="1"
        strokeDasharray="2 2"
      />

      {/* String */}
      <line x1={originX} y1={originY} x2={bobX} y2={bobY} stroke="#38bdf8" strokeWidth="2.5" />

      {/* Bob */}
      <circle cx={bobX} cy={bobY} r={bobR} fill="#f59e0b" stroke="#fbbf24" strokeWidth="2" />
      <text x={bobX} y={bobY + 3.5} fill="#000" fontSize="8" fontWeight="bold" textAnchor="middle" fontFamily="monospace">
        {mass}kg
      </text>

      {/* Restoring Force Vector */}
      <VectorArrowSvg
        x1={bobX}
        y1={bobY}
        x2={bobX - Math.sin(currentRad) * 35}
        y2={bobY}
        color="#f43f5e"
        label={`F_res`}
        strokeWidth={2}
      />

      {/* Real-time Math HUD Card */}
      <g transform="translate(15, 15)">
        <rect width="140" height="44" rx="5" fill="#0f172a" stroke="#334155" strokeWidth="1" />
        <text x="8" y="14" fill="#94a3b8" fontSize="7.5" fontWeight="bold">SIMPLE HARMONIC MOTION</text>
        <text x="8" y="26" fill="#38bdf8" fontSize="9" fontWeight="bold" fontFamily="monospace">
          T = {period.toFixed(2)}s | f = {(1 / period).toFixed(2)}Hz
        </text>
        <text x="8" y="38" fill="#f59e0b" fontSize="8" fontFamily="monospace">
          θ = {currentThetaDeg.toFixed(1)}° | তারের টান T = {tension.toFixed(1)}N
        </text>
      </g>
    </svg>
  );
}

// -------------------------------------------------------------
// 5. Optics Refraction & TIR SVG Diagram
// -------------------------------------------------------------

export function OpticsRefractionTIRControlDiagramSvg({
  angle,
  mu,
  showGrid = true
}: {
  angle: number;
  mu: number;
  showGrid?: boolean;
}) {
  const iRad = (angle * Math.PI) / 180;
  const criticalAngleDeg = (Math.asin(1 / Math.max(1.0, mu)) * 180) / Math.PI;
  const isTIR = angle >= criticalAngleDeg;

  const rRad = isTIR ? iRad : Math.asin(Math.min(0.999, Math.sin(iRad) * mu));
  const rDeg = isTIR ? angle : (rRad * 180) / Math.PI;

  const cx = 190;
  const cy = 110;
  const rayLen = 95;

  const incX = cx - rayLen * Math.sin(iRad);
  const incY = cy + rayLen * Math.cos(iRad);

  const outX = isTIR ? cx + rayLen * Math.sin(rRad) : cx + rayLen * Math.sin(rRad);
  const outY = isTIR ? cy + rayLen * Math.cos(rRad) : cy - rayLen * Math.cos(rRad);

  return (
    <svg viewBox="0 0 380 220" className="w-full h-auto select-none">
      <defs>
        <pattern id="optGridDiagram" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#1e293b" strokeWidth="0.6" opacity="0.6" />
        </pattern>
        <linearGradient id="denseGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1e3a8a" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#0f172a" stopOpacity="0.8" />
        </linearGradient>
      </defs>
      {showGrid && <rect width="380" height="220" fill="url(#optGridDiagram)" rx="8" />}

      {/* Dense Medium Bottom Half */}
      <rect x="0" y={cy} width="380" height={220 - cy} fill="url(#denseGrad)" />
      <text x="30" y={cy + 30} fill="#60a5fa" fontSize="9.5" fontWeight="bold" fontFamily="monospace">
        ঘন মাধ্যম (Denser, μ = {mu.toFixed(2)})
      </text>
      <text x="30" y={cy - 20} fill="#94a3b8" fontSize="9.5" fontWeight="bold" fontFamily="monospace">
        লঘু মাধ্যম (Rarer Air, μ = 1.00)
      </text>

      {/* Interface Boundary */}
      <line x1="0" y1={cy} x2="380" y2={cy} stroke="#38bdf8" strokeWidth="2" />

      {/* Normal Line */}
      <line x1={cx} y1="15" x2={cx} y2="205" stroke="#64748b" strokeWidth="1.5" strokeDasharray="4 3" />
      <text x={cx + 6} y="28" fill="#64748b" fontSize="8" fontFamily="monospace">অভিলম্ব (Normal)</text>

      {/* Incident Ray (From Dense Bottom to Center) */}
      <VectorArrowSvg
        x1={incX}
        y1={incY}
        x2={cx}
        y2={cy}
        color="#facc15"
        label={`i = ${angle}°`}
        strokeWidth={2.8}
      />

      {/* Refracted or TIR Reflected Ray */}
      <VectorArrowSvg
        x1={cx}
        y1={cy}
        x2={outX}
        y2={outY}
        color={isTIR ? '#f43f5e' : '#34d399'}
        label={isTIR ? `TIR r = ${rDeg.toFixed(1)}°` : `প্রতিসরিত r = ${rDeg.toFixed(1)}°`}
        strokeWidth={2.8}
      />

      {/* Critical Angle Arc */}
      <g transform="translate(15, 15)">
        <rect width="145" height="44" rx="5" fill="#0f172a" stroke="#334155" strokeWidth="1" />
        <text x="8" y="14" fill="#94a3b8" fontSize="7.5" fontWeight="bold">SNELL&apos;S LAW &amp; TIR</text>
        <text x="8" y="26" fill={isTIR ? '#f43f5e' : '#34d399'} fontSize="9" fontWeight="bold" fontFamily="monospace">
          {isTIR ? '⚡ পূর্ণ অভ্যন্তরীণ প্রতিফলন (TIR)' : '🌊 প্রতিসরণ (Refraction)'}
        </text>
        <text x="8" y="38" fill="#facc15" fontSize="8" fontFamily="monospace">
          সংকট কোণ θ_c = {criticalAngleDeg.toFixed(1)}°
        </text>
      </g>
    </svg>
  );
}

// -------------------------------------------------------------
// 6. Prism Dispersion SVG Diagram
// -------------------------------------------------------------

export function PrismDispersionControlDiagramSvg({
  angle,
  prismAngle,
  mu,
  showGrid = true
}: {
  angle: number;
  prismAngle: number;
  mu: number;
  showGrid?: boolean;
}) {
  const iRad = (angle * Math.PI) / 180;
  const pA = (prismAngle * Math.PI) / 180;
  const safeMu = Math.max(1.05, mu);
  const r1 = Math.asin(Math.min(0.99, Math.sin(iRad) / safeMu));
  const r2 = pA - r1;
  const i2 = Math.asin(Math.max(-0.99, Math.min(0.99, safeMu * Math.sin(r2))));
  const delta = angle + (i2 * 180) / Math.PI - prismAngle;

  const cx = 190;
  const cy = 115;
  const topX = cx;
  const topY = cy - 70;
  const leftX = cx - 65;
  const leftY = cy + 50;
  const rightX = cx + 65;
  const rightY = cy + 50;

  return (
    <svg viewBox="0 0 380 220" className="w-full h-auto select-none">
      <defs>
        <pattern id="prismGridDiagram" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#1e293b" strokeWidth="0.6" opacity="0.6" />
        </pattern>
        <linearGradient id="pGlassGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#818cf8" stopOpacity="0.08" />
        </linearGradient>
      </defs>
      {showGrid && <rect width="380" height="220" fill="url(#prismGridDiagram)" rx="8" />}

      {/* Prism Triangle */}
      <polygon
        points={`${topX},${topY} ${leftX},${leftY} ${rightX},${rightY}`}
        fill="url(#pGlassGrad)"
        stroke="#38bdf8"
        strokeWidth="2.5"
      />
      <text x={topX} y={topY - 6} fill="#38bdf8" fontSize="9" fontWeight="bold" textAnchor="middle" fontFamily="monospace">
        A = {prismAngle}°
      </text>

      {/* Incident Ray */}
      <VectorArrowSvg
        x1={leftX - 60}
        y1={cy - 20 + 35 * Math.sin(iRad)}
        x2={cx - 35}
        y2={cy - 10}
        color="#ffffff"
        label={`i₁=${angle}°`}
        strokeWidth={2.5}
      />

      {/* Refracted internal ray */}
      <line x1={cx - 35} y1={cy - 10} x2={cx + 30} y2={cy + 10} stroke="#38bdf8" strokeWidth="2" />

      {/* Emergent VIBGYOR Spectrum Fan */}
      {[
        { color: '#ef4444', label: 'R' },
        { color: '#22c55e', label: 'G' },
        { color: '#8b5cf6', label: 'V' }
      ].map((band, idx) => (
        <line
          key={band.label}
          x1={cx + 30}
          y1={cy + 10}
          x2={340}
          y2={cy - 10 + idx * 25}
          stroke={band.color}
          strokeWidth="2"
        />
      ))}

      {/* Target Screen */}
      <rect x="345" y={cy - 25} width="6" height="70" rx="3" fill="#cbd5e1" />
      <text x="348" y={cy + 60} fill="#94a3b8" fontSize="7.5" textAnchor="middle">পর্দা</text>

      {/* Deviation Info */}
      <g transform="translate(15, 20)">
        <rect width="130" height="42" rx="5" fill="#0f172a" stroke="#334155" strokeWidth="1" />
        <text x="8" y="14" fill="#94a3b8" fontSize="7.5" fontWeight="bold">PRISM DISPERSION</text>
        <text x="8" y="26" fill="#f59e0b" fontSize="9" fontWeight="bold" fontFamily="monospace">
          মোট চ্যুতি δ = {delta.toFixed(1)}°
        </text>
        <text x="8" y="37" fill="#38bdf8" fontSize="8" fontFamily="monospace">
          প্রতিসরাঙ্ক μ = {mu.toFixed(2)} | A = {prismAngle}°
        </text>
      </g>
    </svg>
  );
}

// -------------------------------------------------------------
// 7. Lens Ray Optics SVG Diagram
// -------------------------------------------------------------

export function LensRayOpticsControlDiagramSvg({
  f,
  u,
  h,
  lensType,
  showGrid = true
}: {
  f: number;
  u: number;
  h: number;
  lensType: 'convex' | 'concave';
  showGrid?: boolean;
}) {
  const isConvex = lensType === 'convex';
  const signedF = isConvex ? f : -f;
  const signedU = -Math.max(10, u);
  
  const denom = signedU + signedF;
  const isAtFocus = Math.abs(denom) < 2;
  const signedV = isAtFocus ? 9999 : (signedF * signedU) / denom;
  const magnification = isAtFocus ? 99 : signedV / signedU;
  const imgH = isAtFocus ? 0 : h * magnification;

  const isReal = isConvex && signedV > 0 && !isAtFocus;

  const cx = 190;
  const cy = 110;
  const scale = 0.85;

  const objX = cx - u * scale;
  const objY = cy - h;

  const f1X = cx - f * scale;
  const f2X = cx + f * scale;
  const imgX = isAtFocus ? 360 : cx + Math.min(150, Math.max(-150, signedV * scale));
  const imgY = cy - imgH;

  return (
    <svg viewBox="0 0 380 220" className="w-full h-auto select-none">
      <defs>
        <pattern id="lensGridDiagram" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#1e293b" strokeWidth="0.6" opacity="0.6" />
        </pattern>
      </defs>
      {showGrid && <rect width="380" height="220" fill="url(#lensGridDiagram)" rx="8" />}

      {/* Principal Optical Axis */}
      <line x1="20" y1={cy} x2="360" y2={cy} stroke="#64748b" strokeWidth="1.5" />
      <text x="350" y={cy - 6} fill="#64748b" fontSize="8" fontFamily="monospace">Axis</text>

      {/* Lens Plane & Lens Symbol */}
      <line x1={cx} y1="20" x2={cx} y2="200" stroke="#38bdf8" strokeWidth="2" strokeDasharray="5 3" />
      {isConvex ? (
        <path d={`M ${cx} 25 Q ${cx + 16} ${cy} ${cx} 195 Q ${cx - 16} ${cy} ${cx} 25`} fill="#38bdf8" fillOpacity="0.15" stroke="#38bdf8" strokeWidth="2" />
      ) : (
        <path d={`M ${cx - 10} 25 Q ${cx} ${cy} ${cx - 10} 195 L ${cx + 10} 195 Q ${cx} ${cy} ${cx + 10} 25 Z`} fill="#38bdf8" fillOpacity="0.15" stroke="#38bdf8" strokeWidth="2" />
      )}

      {/* Optical Center O and Focal Points F1, F2 */}
      <circle cx={cx} cy={cy} r="3" fill="#ffffff" />
      <circle cx={f1X} cy={cy} r="3" fill="#f59e0b" />
      <text x={f1X} y={cy + 12} fill="#f59e0b" fontSize="8" fontWeight="bold" textAnchor="middle">F₁</text>
      <circle cx={f2X} cy={cy} r="3" fill="#f59e0b" />
      <text x={f2X} y={cy + 12} fill="#f59e0b" fontSize="8" fontWeight="bold" textAnchor="middle">F₂</text>

      {/* Object Arrow (Upright) */}
      <VectorArrowSvg
        x1={objX}
        y1={cy}
        x2={objX}
        y2={objY}
        color="#38bdf8"
        label={`u=${u}px`}
        strokeWidth={3}
      />

      {/* Principal Rays */}
      <line x1={objX} y1={objY} x2={cx} y2={objY} stroke="#34d399" strokeWidth="1.5" />
      <line x1={cx} y1={objY} x2={f2X} y2={cy} stroke="#34d399" strokeWidth="1.5" />
      {!isAtFocus && <line x1={f2X} y1={cy} x2={imgX} y2={imgY} stroke="#34d399" strokeWidth="1.5" strokeDasharray={signedV < 0 ? '3 3' : undefined} />}

      <line x1={objX} y1={objY} x2={cx} y2={cy} stroke="#f59e0b" strokeWidth="1.5" />
      {!isAtFocus && <line x1={cx} y1={cy} x2={imgX} y2={imgY} stroke="#f59e0b" strokeWidth="1.5" strokeDasharray={signedV < 0 ? '3 3' : undefined} />}

      {/* Resulting Image Arrow */}
      {!isAtFocus && (
        <VectorArrowSvg
          x1={imgX}
          y1={cy}
          x2={imgX}
          y2={imgY}
          color={isReal ? '#f43f5e' : '#c084fc'}
          label={`v=${Math.abs(signedV).toFixed(0)}px`}
          strokeWidth={3}
        />
      )}

      {/* Lens Formula Card */}
      <g transform="translate(15, 15)">
        <rect width="145" height="42" rx="5" fill="#0f172a" stroke="#334155" strokeWidth="1" />
        <text x="8" y="14" fill="#94a3b8" fontSize="7.5" fontWeight="bold">LENS RAY EQUATION (1/f = 1/v - 1/u)</text>
        <text x="8" y="26" fill={isReal ? '#f43f5e' : '#c084fc'} fontSize="9" fontWeight="bold" fontFamily="monospace">
          {isAtFocus ? 'অসীমে প্রতিবিম্ব (At Infinity)' : isReal ? 'বাস্তব ও উল্টো (Real & Inverted)' : 'অবাস্তব ও সোজা (Virtual & Erect)'}
        </text>
        <text x="8" y="37" fill="#38bdf8" fontSize="8" fontFamily="monospace">
          বিবর্ধন m = {Math.abs(magnification).toFixed(2)}x | f = {f}px
        </text>
      </g>
    </svg>
  );
}

// -------------------------------------------------------------
// 8. Wave Superposition SVG Diagram
// -------------------------------------------------------------

export function WaveSuperpositionControlDiagramSvg({
  f1,
  lambda1,
  a1,
  phase,
  showGrid = true
}: {
  f1: number;
  lambda1: number;
  a1: number;
  phase: number;
  showGrid?: boolean;
}) {
  const pRad = (phase * Math.PI) / 180;
  const isConstructive = Math.cos(pRad) > 0.8;
  const isDestructive = Math.cos(pRad) < -0.8;

  const pointsCount = 40;
  const cx = 190;
  const cy = 110;

  const wave1D = Array.from({ length: pointsCount + 1 }).map((_, i) => {
    const x = 30 + (i / pointsCount) * 320;
    const y = cy - 35 + a1 * 0.5 * Math.sin((i / pointsCount) * 4 * Math.PI);
    return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
  }).join(' ');

  const wave2D = Array.from({ length: pointsCount + 1 }).map((_, i) => {
    const x = 30 + (i / pointsCount) * 320;
    const y = cy + 35 + a1 * 0.5 * Math.sin((i / pointsCount) * 4 * Math.PI + pRad);
    return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
  }).join(' ');

  return (
    <svg viewBox="0 0 380 220" className="w-full h-auto select-none">
      <defs>
        <pattern id="waveGridDiagram" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#1e293b" strokeWidth="0.6" opacity="0.6" />
        </pattern>
      </defs>
      {showGrid && <rect width="380" height="220" fill="url(#waveGridDiagram)" rx="8" />}

      {/* Axis lines */}
      <line x1="30" y1={cy - 35} x2="350" y2={cy - 35} stroke="#334155" strokeWidth="1" strokeDasharray="3 3" />
      <line x1="30" y1={cy + 35} x2="350" y2={cy + 35} stroke="#334155" strokeWidth="1" strokeDasharray="3 3" />

      {/* Wave 1 */}
      <path d={wave1D} fill="none" stroke="#38bdf8" strokeWidth="2.5" />
      <text x="35" y={cy - 45} fill="#38bdf8" fontSize="8" fontWeight="bold">তরঙ্গ ১ (Wave 1)</text>

      {/* Wave 2 */}
      <path d={wave2D} fill="none" stroke="#c084fc" strokeWidth="2.5" />
      <text x="35" y={cy + 25} fill="#c084fc" fontSize="8" fontWeight="bold">তরঙ্গ ২ (Wave 2, φ={phase}°)</text>

      {/* Phase State Card */}
      <g transform="translate(195, 15)">
        <rect width="165" height="42" rx="5" fill="#0f172a" stroke="#334155" strokeWidth="1" />
        <text x="8" y="14" fill="#94a3b8" fontSize="7.5" fontWeight="bold">SUPERPOSITION INTERFERENCE</text>
        <text x="8" y="26" fill={isConstructive ? '#34d399' : isDestructive ? '#f43f5e' : '#f59e0b'} fontSize="9" fontWeight="bold" fontFamily="monospace">
          {isConstructive ? '⚡ গঠনমূলক ব্যতিচার (Constructive)' : isDestructive ? '🛑 ধ্বংসাত্মক ব্যতিচার (Destructive)' : '🌊 মিশ্র ব্যতিচার (Intermediate)'}
        </text>
        <text x="8" y="37" fill="#38bdf8" fontSize="8" fontFamily="monospace">
          লব্ধি বিস্তার A_res = {(2 * a1 * Math.cos(pRad / 2)).toFixed(1)} px
        </text>
      </g>
    </svg>
  );
}

// -------------------------------------------------------------
// 9. Doppler Effect SVG Diagram
// -------------------------------------------------------------

export function DopplerEffectControlDiagramSvg({
  sourceSpeed,
  time,
  showGrid = true
}: {
  sourceSpeed: number;
  time: number;
  showGrid?: boolean;
}) {
  const cx = 190;
  const cy = 110;
  const isSupersonic = sourceSpeed >= 100;
  const compressionRatio = Math.max(0.1, 1 - sourceSpeed / 100);

  return (
    <svg viewBox="0 0 380 220" className="w-full h-auto select-none">
      <defs>
        <pattern id="dopGridDiagram" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#1e293b" strokeWidth="0.6" opacity="0.6" />
        </pattern>
      </defs>
      {showGrid && <rect width="380" height="220" fill="url(#dopGridDiagram)" rx="8" />}

      {/* Doppler Wavefront Concentric Off-center Circles */}
      {[20, 40, 60, 80].map((r, i) => {
        const offset = (r * (sourceSpeed / 100)) * 0.85;
        return (
          <circle
            key={i}
            cx={cx + offset}
            cy={cy}
            r={r}
            fill="none"
            stroke="#38bdf8"
            strokeWidth="1.8"
            opacity={0.8 - i * 0.15}
          />
        );
      })}

      {/* Moving Sound Source */}
      <circle cx={cx + (80 * (sourceSpeed / 100)) * 0.85} cy={cy} r="6" fill="#f43f5e" />
      <VectorArrowSvg
        x1={cx + (80 * (sourceSpeed / 100)) * 0.85}
        y1={cy}
        x2={cx + (80 * (sourceSpeed / 100)) * 0.85 + 35}
        y2={cy}
        color="#f43f5e"
        label={`v_s`}
        strokeWidth={2.2}
      />

      {/* Observers (Front & Rear) */}
      <circle cx="340" cy={cy} r="5" fill="#34d399" />
      <text x="340" y={cy + 16} fill="#34d399" fontSize="7.5" fontWeight="bold" textAnchor="middle">শ্রোতা (উচ্চ f)</text>

      <circle cx="40" cy={cy} r="5" fill="#f59e0b" />
      <text x="40" y={cy + 16} fill="#f59e0b" fontSize="7.5" fontWeight="bold" textAnchor="middle">শ্রোতা (নিম্ন f)</text>

      {/* Doppler Status */}
      <g transform="translate(15, 15)">
        <rect width="145" height="42" rx="5" fill="#0f172a" stroke="#334155" strokeWidth="1" />
        <text x="8" y="14" fill="#94a3b8" fontSize="7.5" fontWeight="bold">DOPPLER COMPRESSION</text>
        <text x="8" y="26" fill="#38bdf8" fontSize="9" fontWeight="bold" fontFamily="monospace">
          তরঙ্গদৈর্ঘ্য সঙ্কোচন: {(compressionRatio * 100).toFixed(0)}%
        </text>
        <text x="8" y="37" fill="#34d399" fontSize="8" fontFamily="monospace">
          সামনে f&apos; = {(1 / compressionRatio).toFixed(2)} f₀
        </text>
      </g>
    </svg>
  );
}

// -------------------------------------------------------------
// 10. Ohm's Law & DC Circuits SVG Diagram
// -------------------------------------------------------------

export function CircuitsOhmsLawControlDiagramSvg({
  v,
  r,
  showGrid = true
}: {
  v: number;
  r: number;
  showGrid?: boolean;
}) {
  const current = v / Math.max(0.1, r);
  const power = v * current;

  return (
    <svg viewBox="0 0 380 220" className="w-full h-auto select-none">
      <defs>
        <pattern id="circGridDiagram" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#1e293b" strokeWidth="0.6" opacity="0.6" />
        </pattern>
      </defs>
      {showGrid && <rect width="380" height="220" fill="url(#circGridDiagram)" rx="8" />}

      {/* Closed Circuit Wire Path */}
      <rect x="60" y="45" width="260" height="130" rx="8" fill="none" stroke="#38bdf8" strokeWidth="3" />

      {/* DC Voltage Source (Left Branch) */}
      <line x1="60" y1="95" x2="60" y2="125" stroke="#f59e0b" strokeWidth="5" />
      <line x1="50" y1="100" x2="70" y2="100" stroke="#f59e0b" strokeWidth="4" />
      <line x1="55" y1="120" x2="65" y2="120" stroke="#f59e0b" strokeWidth="2.5" />
      <text x="35" y="114" fill="#f59e0b" fontSize="9" fontWeight="bold" textAnchor="middle" fontFamily="monospace">
        {v}V
      </text>

      {/* Resistor Element (Top Branch Zig-zag) */}
      <path
        d="M 160 45 L 165 37 L 175 53 L 185 37 L 195 53 L 205 37 L 215 53 L 220 45"
        fill="none"
        stroke="#f43f5e"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <text x="190" y="28" fill="#f43f5e" fontSize="9.5" fontWeight="bold" textAnchor="middle" fontFamily="monospace">
        R = {r} Ω
      </text>

      {/* Ammeter Current Indicator (Right Branch) */}
      <circle cx="320" cy="110" r="14" fill="#0f172a" stroke="#10b981" strokeWidth="2" />
      <text x="320" y="114" fill="#10b981" fontSize="9" fontWeight="bold" textAnchor="middle" fontFamily="monospace">
        A
      </text>

      {/* Current Flow Vector */}
      <VectorArrowSvg
        x1={235}
        y1={45}
        x2={280}
        y2={45}
        color="#38bdf8"
        label={`I=${current.toFixed(2)}A`}
        strokeWidth={2.5}
      />

      {/* Circuit Spec HUD */}
      <g transform="translate(115, 95)">
        <rect width="150" height="42" rx="5" fill="#0f172a" stroke="#334155" strokeWidth="1" />
        <text x="8" y="14" fill="#94a3b8" fontSize="7.5" fontWeight="bold">OHM&apos;S LAW (V = IR)</text>
        <text x="8" y="26" fill="#10b981" fontSize="9" fontWeight="bold" fontFamily="monospace">
          তড়িৎপ্রবাহ I = {current.toFixed(2)} A
        </text>
        <text x="8" y="37" fill="#f59e0b" fontSize="8" fontFamily="monospace">
          জুল তাপ অপচয় P = {power.toFixed(1)} W
        </text>
      </g>
    </svg>
  );
}

// -------------------------------------------------------------
// 11. Motor & Lorentz Force SVG Diagram
// -------------------------------------------------------------

export function MotorLorentzForceControlDiagramSvg({
  b,
  i,
  showGrid = true
}: {
  b: number;
  i: number;
  showGrid?: boolean;
}) {
  const force = i * b * 0.8;
  const cx = 190;
  const cy = 110;

  return (
    <svg viewBox="0 0 380 220" className="w-full h-auto select-none">
      <defs>
        <pattern id="motGridDiagram" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#1e293b" strokeWidth="0.6" opacity="0.6" />
        </pattern>
      </defs>
      {showGrid && <rect width="380" height="220" fill="url(#motGridDiagram)" rx="8" />}

      {/* Magnetic North Pole (Left) */}
      <rect x="30" y="55" width="45" height="110" rx="4" fill="#ef4444" stroke="#dc2626" strokeWidth="2" />
      <text x="52" y="115" fill="#ffffff" fontSize="16" fontWeight="bold" textAnchor="middle">N</text>

      {/* Magnetic South Pole (Right) */}
      <rect x="305" y="55" width="45" height="110" rx="4" fill="#3b82f6" stroke="#2563eb" strokeWidth="2" />
      <text x="327" y="115" fill="#ffffff" fontSize="16" fontWeight="bold" textAnchor="middle">S</text>

      {/* Magnetic Field Lines B */}
      {[75, 95, 115, 135, 155].map((y, idx) => (
        <VectorArrowSvg
          key={idx}
          x1={75}
          y1={y}
          x2={305}
          y2={y}
          color="#38bdf8"
          strokeWidth={1.2}
          dashed
        />
      ))}
      <text x="190" y="70" fill="#38bdf8" fontSize="8.5" fontWeight="bold" textAnchor="middle" fontFamily="monospace">
        চৌম্বক ক্ষেত্র B = {b.toFixed(1)} Tesla
      </text>

      {/* Armature Coil Loop */}
      <rect x="135" y="80" width="110" height="60" rx="4" fill="none" stroke="#f59e0b" strokeWidth="3" />

      {/* Lorentz Upward Force F on Left Arm */}
      <VectorArrowSvg
        x1={135}
        y1={110}
        x2={135}
        y2={110 - Math.min(45, force * 4)}
        color="#10b981"
        label={`F_L`}
        strokeWidth={3}
      />

      {/* Lorentz Downward Force F on Right Arm */}
      <VectorArrowSvg
        x1={245}
        y1={110}
        x2={245}
        y2={110 + Math.min(45, force * 4)}
        color="#10b981"
        label={`F_R`}
        strokeWidth={3}
      />

      {/* Motor Torque Info */}
      <g transform="translate(115, 175)">
        <rect width="150" height="36" rx="5" fill="#0f172a" stroke="#334155" strokeWidth="1" />
        <text x="8" y="14" fill="#94a3b8" fontSize="7.5" fontWeight="bold">FLEMING&apos;S LEFT HAND RULE</text>
        <text x="8" y="27" fill="#10b981" fontSize="8.5" fontWeight="bold" fontFamily="monospace">
          টর্ক τ = {force.toFixed(1)} N·m | I = {i.toFixed(1)} A
        </text>
      </g>
    </svg>
  );
}

// -------------------------------------------------------------
// 12. Faraday's Induction SVG Diagram
// -------------------------------------------------------------

export function FaradaysInductionControlDiagramSvg({
  pos,
  turns,
  time,
  showGrid = true
}: {
  pos: number;
  turns: number;
  time: number;
  showGrid?: boolean;
}) {
  const magX = 50 + ((pos + 100) / 200) * 140;
  const cy = 110;
  const inducedEmf = Math.sin(time * 3) * turns * 0.8;

  return (
    <svg viewBox="0 0 380 220" className="w-full h-auto select-none">
      <defs>
        <pattern id="farGridDiagram" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#1e293b" strokeWidth="0.6" opacity="0.6" />
        </pattern>
      </defs>
      {showGrid && <rect width="380" height="220" fill="url(#farGridDiagram)" rx="8" />}

      {/* Moving Bar Magnet */}
      <rect x={magX} y={cy - 16} width="40" height="32" rx="2" fill="#ef4444" />
      <text x={magX + 20} y={cy + 4} fill="#ffffff" fontSize="9" fontWeight="bold" textAnchor="middle">N</text>
      <rect x={magX + 40} y={cy - 16} width="40" height="32" rx="2" fill="#3b82f6" />
      <text x={magX + 60} y={cy + 4} fill="#ffffff" fontSize="9" fontWeight="bold" textAnchor="middle">S</text>

      {/* Solenoid Coil Coils */}
      {Array.from({ length: Math.min(12, turns) }).map((_, i) => (
        <ellipse
          key={i}
          cx={240 + i * 8}
          cy={cy}
          rx="6"
          ry="30"
          fill="none"
          stroke="#f59e0b"
          strokeWidth="2.5"
        />
      ))}

      {/* Galvanometer Deflection Dial */}
      <circle cx="340" cy={cy} r="18" fill="#0f172a" stroke="#38bdf8" strokeWidth="2" />
      <line
        x1="340"
        y1={cy}
        x2={340 + Math.sin(inducedEmf) * 14}
        y2={cy - Math.cos(inducedEmf) * 14}
        stroke="#f43f5e"
        strokeWidth="2"
      />
      <text x="340" y={cy + 28} fill="#38bdf8" fontSize="7.5" textAnchor="middle">Galvano</text>

      {/* Faraday Spec */}
      <g transform="translate(15, 15)">
        <rect width="145" height="42" rx="5" fill="#0f172a" stroke="#334155" strokeWidth="1" />
        <text x="8" y="14" fill="#94a3b8" fontSize="7.5" fontWeight="bold">FARADAY&apos;S INDUCTION (ε = -N dΦ/dt)</text>
        <text x="8" y="26" fill="#38bdf8" fontSize="9" fontWeight="bold" fontFamily="monospace">
          আবিষ্ট EMF ε = {Math.abs(inducedEmf).toFixed(2)} V
        </text>
        <text x="8" y="37" fill="#f59e0b" fontSize="8" fontFamily="monospace">
          পাকসংখ্যা N = {turns}
        </text>
      </g>
    </svg>
  );
}

// -------------------------------------------------------------
// 13. Thermal Bimetal Expansion SVG Diagram
// -------------------------------------------------------------

export function BimetalThermalExpansionControlDiagramSvg({
  temp,
  showGrid = true
}: {
  temp: number;
  showGrid?: boolean;
}) {
  const deltaT = temp - 273;
  const deflection = (deltaT / 100) * 18;
  const isClosed = temp < 420;

  return (
    <svg viewBox="0 0 380 220" className="w-full h-auto select-none">
      <defs>
        <pattern id="bimGridDiagram" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#1e293b" strokeWidth="0.6" opacity="0.6" />
        </pattern>
      </defs>
      {showGrid && <rect width="380" height="220" fill="url(#bimGridDiagram)" rx="8" />}

      {/* Fixed Support Anchor */}
      <rect x="40" y="70" width="25" height="80" rx="3" fill="#64748b" />

      {/* Bimetallic Strip (Brass Top, Steel Bottom with Curvature) */}
      <path
        d={`M 65 100 Q 165 ${100 + deflection} 265 ${100 + deflection * 2}`}
        fill="none"
        stroke="#f59e0b"
        strokeWidth="6"
      />
      <path
        d={`M 65 108 Q 165 ${108 + deflection} 265 ${108 + deflection * 2}`}
        fill="none"
        stroke="#38bdf8"
        strokeWidth="6"
      />

      {/* Contact Screw and Switch */}
      <circle cx="270" cy="104" r="5" fill="#f43f5e" />
      <line x1="270" y1="106" x2="270" y2="140" stroke="#94a3b8" strokeWidth="3" />

      {/* Thermostat Status */}
      <circle cx="325" cy="115" r="18" fill={isClosed ? '#facc15' : '#1e293b'} stroke="#f59e0b" strokeWidth="2" />
      <text x="325" y="119" fill={isClosed ? '#000' : '#64748b'} fontSize="9" fontWeight="bold" textAnchor="middle">
        {isClosed ? 'ON 💡' : 'TRIP ⚠️'}
      </text>

      {/* Temperature Specs */}
      <text x="190" y="195" fill="#38bdf8" fontSize="9.5" fontWeight="bold" textAnchor="middle" fontFamily="monospace">
        T = {temp} K ({deltaT}°C) | নতি = {deflection.toFixed(1)} mm
      </text>
    </svg>
  );
}

// -------------------------------------------------------------
// 14. Gas Laws Thermodynamics SVG Diagram
// -------------------------------------------------------------

export function GasLawsThermoControlDiagramSvg({
  temp,
  vol,
  showGrid = true
}: {
  temp: number;
  vol: number;
  showGrid?: boolean;
}) {
  const safeVol = Math.max(10, vol);
  const pressure = (temp / 300) / (safeVol / 50);

  const cx = 50;
  const cy = 45;
  const boxW = (safeVol / 100) * 210 + 40;

  return (
    <svg viewBox="0 0 380 220" className="w-full h-auto select-none">
      <defs>
        <pattern id="gasGridDiagram" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#1e293b" strokeWidth="0.6" opacity="0.6" />
        </pattern>
      </defs>
      {showGrid && <rect width="380" height="220" fill="url(#gasGridDiagram)" rx="8" />}

      {/* Gas Cylinder Cylinder Frame */}
      <rect x={cx} y={cy} width="260" height="110" rx="4" fill="#0b1120" stroke="#475569" strokeWidth="3" />

      {/* Movable Piston Head & Rod */}
      <rect x={cx + boxW} y={cy - 4} width="16" height="118" fill="#94a3b8" stroke="#cbd5e1" strokeWidth="1.5" />
      <line x1={cx + boxW + 16} y1={cy + 55} x2="350" y2={cy + 55} stroke="#94a3b8" strokeWidth="6" />

      {/* Gas Molecules Random Dots */}
      {Array.from({ length: 15 }).map((_, i) => (
        <circle
          key={i}
          cx={cx + 15 + ((i * 37) % Math.max(20, boxW - 25))}
          cy={cy + 15 + ((i * 23) % 80)}
          r="3"
          fill="#38bdf8"
        />
      ))}

      {/* Pressure Gauge Dial */}
      <g transform="translate(190, 185)">
        <text x="0" y="0" fill="#38bdf8" fontSize="10" fontWeight="bold" textAnchor="middle" fontFamily="monospace">
          চাপ P = {pressure.toFixed(2)} atm | আয়তন V = {vol}% | তাপমাত্রা T = {temp} K
        </text>
      </g>
    </svg>
  );
}

// -------------------------------------------------------------
// 15. Rutherford Alpha Scattering SVG Diagram
// -------------------------------------------------------------

export function RutherfordScatteringControlDiagramSvg({
  impact,
  energy,
  showGrid = true
}: {
  impact: number;
  energy: number;
  showGrid?: boolean;
}) {
  const safeB = Math.max(1, impact);
  const safeE = Math.max(0.5, energy);
  const d0 = (14.4 * 79 * 2) / safeE;
  const thetaRad = 2 * Math.atan((d0 / 2) / safeB);
  const thetaDeg = (thetaRad * 180) / Math.PI;

  const cx = 190;
  const cy = 110;

  return (
    <svg viewBox="0 0 380 220" className="w-full h-auto select-none">
      <defs>
        <pattern id="ruthGridDiagram" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#1e293b" strokeWidth="0.6" opacity="0.6" />
        </pattern>
      </defs>
      {showGrid && <rect width="380" height="220" fill="url(#ruthGridDiagram)" rx="8" />}

      {/* Gold Nucleus (+79e) */}
      <circle cx={cx} cy={cy} r="18" fill="#eab308" stroke="#ca8a04" strokeWidth="3" />
      <text x={cx} y={cy + 4} fill="#000" fontSize="9" fontWeight="bold" textAnchor="middle">Au (+79e)</text>

      {/* Undeviated Impact Parameter Line */}
      <line x1="30" y1={cy - impact} x2="350" y2={cy - impact} stroke="#334155" strokeWidth="1" strokeDasharray="3 3" />
      <text x="35" y={cy - impact - 6} fill="#f59e0b" fontSize="8" fontFamily="monospace">
        b = {impact} fm
      </text>

      {/* Hyperbolic Scattered Trajectory */}
      <path
        d={`M 30 ${cy - impact} Q ${cx - 25} ${cy - impact} ${cx + 35 * Math.cos(thetaRad)} ${cy - impact - 75 * Math.sin(thetaRad)}`}
        fill="none"
        stroke="#10b981"
        strokeWidth="3"
      />

      <text x={cx + 50} y={cy - 40} fill="#10b981" fontSize="9.5" fontWeight="bold" fontFamily="monospace">
        বিক্ষেপণ কোণ θ = {thetaDeg.toFixed(1)}°
      </text>
    </svg>
  );
}

// -------------------------------------------------------------
// Unified Simulation Control Diagram Container Component
// -------------------------------------------------------------

export interface SimulationControlDiagramProps {
  activeSim: PhysicsSimType;
  params: Record<string, any>;
  time?: number;
  className?: string;
  showCoordinatesHUD?: boolean;
}

export function SimulationControlDiagram({
  activeSim,
  params,
  time = 0,
  className = '',
  showCoordinatesHUD = true
}: SimulationControlDiagramProps) {
  const [showGrid, setShowGrid] = useState(true);
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className={`p-3.5 sm:p-4 rounded-xl bg-slate-900/90 border border-indigo-500/30 space-y-3 shadow-lg ${className}`}>
      {/* Control Diagram Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400">
            <Compass className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-display font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
              SIMULATION CONTROL DIAGRAM
              <span className="text-[9px] font-mono text-emerald-400 bg-emerald-500/10 px-1.5 py-0.2 rounded border border-emerald-500/20">
                SVG MATH ENGINE
              </span>
            </h4>
            <p className="text-[9px] text-slate-400 font-mono">
              Live Vector Schematic &amp; Parameter Linked Coordinates
            </p>
          </div>
        </div>

        {/* Diagram Quick HUD Actions */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowGrid(!showGrid)}
            title="Toggle Cartesian Grid"
            className={`px-2 py-1 rounded text-[10px] font-mono border flex items-center gap-1 transition-all ${
              showGrid
                ? 'bg-indigo-600/30 text-indigo-300 border-indigo-500/40'
                : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white'
            }`}
          >
            <Grid className="w-3 h-3" />
            <span>GRID</span>
          </button>

          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            title="Toggle Expanded View"
            className="p-1 rounded bg-slate-800 text-slate-400 border border-slate-700 hover:text-white transition-colors"
          >
            {isExpanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>

          <div className="flex items-center gap-1 text-[9px] font-mono text-indigo-300 bg-indigo-500/10 px-2 py-1 rounded border border-indigo-500/20">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            LIVE LINKED
          </div>
        </div>
      </div>

      {/* Dynamic SVG Diagram Renderer Container */}
      <div className={`bg-[#070a14] rounded-lg border border-slate-800 p-2 overflow-hidden shadow-inner flex items-center justify-center transition-all ${
        isExpanded ? 'min-h-[300px]' : 'min-h-[220px]'
      }`}>
        {activeSim === 'mechanics_friction_incline' && (
          <InclineControlDiagramSvg
            mass={params.mass ?? 5}
            gravity={params.gravity ?? 9.8}
            friction={params.frictionCoeff ?? 0.25}
            angle={params.inclineAngle ?? 30}
            showGrid={showGrid}
          />
        )}

        {activeSim === 'projectile_motion' && (
          <ProjectileControlDiagramSvg
            v0={params.launchVelocity ?? 35}
            theta={params.launchAngle ?? 45}
            g={params.gravity ?? 9.8}
            m={params.mass ?? 2}
            k={params.airDragCoeff ?? 0.02}
            showGrid={showGrid}
          />
        )}

        {activeSim === 'newtons_laws_friction' && (
          <NewtonsLawControlDiagramSvg
            force={params.appliedForce ?? 30}
            mass={params.mass ?? 10}
            gravity={params.gravity ?? 9.8}
            friction={params.frictionCoeff ?? 0.3}
            showGrid={showGrid}
          />
        )}

        {activeSim === 'pendulum_gravity_damping' && (
          <PendulumControlDiagramSvg
            mass={params.mass ?? 2}
            g={params.gravity ?? 9.8}
            length={params.pendulumLength ?? 1.5}
            theta0={params.pendulumAngle0 ?? 25}
            damping={params.dampingCoeff ?? 0.05}
            time={time}
            showGrid={showGrid}
          />
        )}

        {activeSim === 'optics_refraction_tir' && (
          <OpticsRefractionTIRControlDiagramSvg
            angle={params.incidentAngle ?? 45}
            mu={params.refractiveIndex ?? 1.5}
            showGrid={showGrid}
          />
        )}

        {activeSim === 'optics_prism_dispersion' && (
          <PrismDispersionControlDiagramSvg
            angle={params.incidentAngle ?? 48}
            prismAngle={params.prismAngle ?? 60}
            mu={params.refractiveIndex ?? 1.52}
            showGrid={showGrid}
          />
        )}

        {activeSim === 'lens_ray_optics' && (
          <LensRayOpticsControlDiagramSvg
            f={params.focalLength ?? 80}
            u={params.objectDistance ?? 140}
            h={params.objectHeight ?? 40}
            lensType={params.lensType ?? 'convex'}
            showGrid={showGrid}
          />
        )}

        {activeSim === 'wave_superposition' && (
          <WaveSuperpositionControlDiagramSvg
            f1={params.frequency1 ?? 2}
            lambda1={params.wavelength1 ?? 80}
            a1={params.amplitude1 ?? 30}
            phase={params.phaseShift ?? 0}
            showGrid={showGrid}
          />
        )}

        {activeSim === 'doppler_effect' && (
          <DopplerEffectControlDiagramSvg
            sourceSpeed={params.sourceSpeed ?? 40}
            time={time}
            showGrid={showGrid}
          />
        )}

        {activeSim === 'circuits_ohms_law' && (
          <CircuitsOhmsLawControlDiagramSvg
            v={params.voltage ?? 12}
            r={params.resistance ?? 4}
            showGrid={showGrid}
          />
        )}

        {activeSim === 'motor_lorentz_force' && (
          <MotorLorentzForceControlDiagramSvg
            b={params.magneticField ?? 1.5}
            i={params.motorCurrent ?? 5.0}
            showGrid={showGrid}
          />
        )}

        {activeSim === 'faradays_induction' && (
          <FaradaysInductionControlDiagramSvg
            pos={params.magnetPos ?? 0}
            turns={params.coilTurns ?? 6}
            time={time}
            showGrid={showGrid}
          />
        )}

        {activeSim === 'thermal_bimetal_expansion' && (
          <BimetalThermalExpansionControlDiagramSvg
            temp={params.gasTemp ?? 300}
            showGrid={showGrid}
          />
        )}

        {activeSim === 'gas_laws_thermo' && (
          <GasLawsThermoControlDiagramSvg
            temp={params.gasTemp ?? 300}
            vol={params.gasVolume ?? 50}
            showGrid={showGrid}
          />
        )}

        {activeSim === 'nuclear_rutherford_scattering' && (
          <RutherfordScatteringControlDiagramSvg
            impact={params.rutherfordImpact ?? 15}
            energy={params.rutherfordEnergy ?? 5.5}
            showGrid={showGrid}
          />
        )}
      </div>

      {/* Variable Distinctions & Mathematical Color Legend Bar */}
      {showCoordinatesHUD && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 pt-1">
          <div className="flex items-center gap-1.5 text-[9px] font-mono text-sky-300 bg-sky-500/10 px-2 py-1 rounded border border-sky-500/20">
            <span className="w-2 h-2 rounded bg-sky-400 shrink-0" />
            <span className="truncate">User Input (θ, m, v₀)</span>
          </div>
          <div className="flex items-center gap-1.5 text-[9px] font-mono text-emerald-300 bg-emerald-500/10 px-2 py-1 rounded border border-emerald-500/20">
            <span className="w-2 h-2 rounded bg-emerald-400 shrink-0" />
            <span className="truncate">Calculated (a, R, T)</span>
          </div>
          <div className="flex items-center gap-1.5 text-[9px] font-mono text-amber-300 bg-amber-500/10 px-2 py-1 rounded border border-amber-500/20">
            <span className="w-2 h-2 rounded bg-amber-400 shrink-0" />
            <span className="truncate">Vector Forces (N, W, f)</span>
          </div>
          <div className="flex items-center gap-1.5 text-[9px] font-mono text-purple-300 bg-purple-500/10 px-2 py-1 rounded border border-purple-500/20">
            <span className="w-2 h-2 rounded bg-purple-400 shrink-0" />
            <span className="truncate">Physical Body</span>
          </div>
        </div>
      )}
    </div>
  );
}
