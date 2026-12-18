import React, { useState, useMemo, useRef, useCallback, ReactNode } from 'react';
import { 
  Compass, 
  Maximize2, 
  Minimize2, 
  Grid, 
  Eye, 
  EyeOff,
  Activity, 
  Sparkles, 
  Layers, 
  RefreshCw, 
  Crosshair, 
  ZoomIn, 
  ZoomOut, 
  Move 
} from 'lucide-react';
import { PhysicsSimType } from '../InteractivePhysicsSimulationController';

// -------------------------------------------------------------
// 1. Types & Coordinate System Definitions
// -------------------------------------------------------------

export interface Point2D {
  x: number;
  y: number;
}

export interface Vector2D {
  x: number;
  y: number;
  vx: number;
  vy: number;
  magnitude: number;
  angleDeg: number;
  label?: string;
  subLabel?: string;
  color?: string;
}

export interface CoordinateSystemConfig {
  viewBoxWidth?: number;
  viewBoxHeight?: number;
  originX?: number;
  originY?: number;
  scaleX?: number;
  scaleY?: number;
  flipY?: boolean;
  gridStep?: number;
  subdivisions?: number;
  showGrid?: boolean;
  showAxes?: boolean;
  showTicks?: boolean;
  showLabels?: boolean;
  xAxisLabel?: string;
  yAxisLabel?: string;
  unitLabel?: string;
}

export interface VectorArrowProps {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color?: string;
  label?: string;
  subLabel?: string;
  strokeWidth?: number;
  dashed?: boolean;
  headSize?: number;
  showComponents?: boolean;
  componentColor?: string;
  key?: React.Key;
  className?: string;
}

export interface SimulationControlDiagramProps {
  title?: string;
  subtitle?: string;
  activeSim?: PhysicsSimType;
  params?: Record<string, any>;
  time?: number;
  coordConfig?: CoordinateSystemConfig;
  children?: ReactNode | ((helpers: SimulationDiagramHelpers) => ReactNode);
  className?: string;
  showControls?: boolean;
  showLegend?: boolean;
  headerRight?: ReactNode;
}

export interface SimulationDiagramHelpers {
  toSvg: (worldPoint: Point2D) => Point2D;
  toWorld: (svgPoint: Point2D) => Point2D;
  scaleDist: (dist: number) => number;
  config: Required<CoordinateSystemConfig>;
  time: number;
  params: Record<string, any>;
  isGridVisible: boolean;
  isAxesVisible: boolean;
  isVectorsVisible: boolean;
}

// -------------------------------------------------------------
// 2. Pure Mathematical Coordinate & Vector Utility Functions
// -------------------------------------------------------------

const DEFAULT_COORD_CONFIG: Required<CoordinateSystemConfig> = {
  viewBoxWidth: 380,
  viewBoxHeight: 220,
  originX: 190,
  originY: 110,
  scaleX: 1.0,
  scaleY: 1.0,
  flipY: true, // In Cartesian math, positive Y goes upward
  gridStep: 20,
  subdivisions: 4,
  showGrid: true,
  showAxes: true,
  showTicks: true,
  showLabels: true,
  xAxisLabel: 'x',
  yAxisLabel: 'y',
  unitLabel: 'm'
};

/**
 * Transforms standard Cartesian world coordinates (meters/units, Y-up) to SVG screen pixels (Y-down).
 */
export function worldToSvg(
  point: Point2D,
  config: Partial<CoordinateSystemConfig> = {}
): Point2D {
  const merged = { ...DEFAULT_COORD_CONFIG, ...config };
  const sx = point.x * merged.scaleX;
  const sy = point.y * merged.scaleY;

  return {
    x: merged.originX + sx,
    y: merged.flipY ? merged.originY - sy : merged.originY + sy
  };
}

/**
 * Transforms SVG screen coordinates back to mathematical world Cartesian space.
 */
export function svgToWorld(
  point: Point2D,
  config: Partial<CoordinateSystemConfig> = {}
): Point2D {
  const merged = { ...DEFAULT_COORD_CONFIG, ...config };
  const dx = (point.x - merged.originX) / (merged.scaleX || 1);
  const dy = point.y - merged.originY;

  return {
    x: dx,
    y: merged.flipY ? -dy / (merged.scaleY || 1) : dy / (merged.scaleY || 1)
  };
}

/**
 * Creates a normalized Vector2D from magnitude, angle in degrees, and an origin point.
 */
export function createVectorFromPolar(
  origin: Point2D,
  magnitude: number,
  angleDeg: number,
  label?: string,
  color: string = '#38bdf8'
): Vector2D {
  const rad = (angleDeg * Math.PI) / 180;
  const vx = magnitude * Math.cos(rad);
  const vy = magnitude * Math.sin(rad);

  return {
    x: origin.x,
    y: origin.y,
    vx,
    vy,
    magnitude,
    angleDeg,
    label,
    color
  };
}

/**
 * Computes the Euclidean norm / magnitude of components.
 */
export function vectorMagnitude(vx: number, vy: number): number {
  return Math.sqrt(vx * vx + vy * vy);
}

/**
 * Decomposes an inclined vector into parallel and perpendicular components.
 */
export function decomposeToIncline(
  magnitude: number,
  inclineAngleDeg: number
): { parallel: number; perpendicular: number } {
  const rad = (inclineAngleDeg * Math.PI) / 180;
  return {
    parallel: magnitude * Math.sin(rad),
    perpendicular: magnitude * Math.cos(rad)
  };
}

// -------------------------------------------------------------
// 3. Custom Hooks for Simulation Synchronization
// -------------------------------------------------------------

/**
 * Hook to manage SVG Cartesian coordinate transforms, scale scaling, and bounding box math.
 */
export function useSimulationCoordinates(config: CoordinateSystemConfig = {}) {
  const mergedConfig = useMemo(() => {
    return { ...DEFAULT_COORD_CONFIG, ...config };
  }, [config]);

  const toSvg = useCallback(
    (point: Point2D): Point2D => worldToSvg(point, mergedConfig),
    [mergedConfig]
  );

  const toWorld = useCallback(
    (point: Point2D): Point2D => svgToWorld(point, mergedConfig),
    [mergedConfig]
  );

  const scaleDist = useCallback(
    (dist: number): number => dist * mergedConfig.scaleX,
    [mergedConfig.scaleX]
  );

  return {
    config: mergedConfig,
    toSvg,
    toWorld,
    scaleDist
  };
}

/**
 * Hook to dynamically calculate synchronized physical vectors from live simulation parameters.
 */
export function useVectorSync<T extends Record<string, any>>(
  params: T,
  calculator: (params: T) => Record<string, Vector2D>
): Record<string, Vector2D> {
  return useMemo(() => {
    try {
      return calculator(params);
    } catch {
      return {};
    }
  }, [params, calculator]);
}

/**
 * Hook for time-based animation interpolation of physical parameters (e.g., damping or oscillation).
 */
export function useParameterAnimationSync(
  time: number,
  frequency: number = 1.0,
  damping: number = 0.0
) {
  return useMemo(() => {
    const t = time;
    const decay = Math.exp(-damping * t);
    const phase = 2 * Math.PI * frequency * t;
    const sinVal = Math.sin(phase) * decay;
    const cosVal = Math.cos(phase) * decay;

    return {
      t,
      decay,
      phase,
      sinVal,
      cosVal,
      amplitude: decay
    };
  }, [time, frequency, damping]);
}

// -------------------------------------------------------------
// 4. SVG Vector & Coordinate Visual Primitives
// -------------------------------------------------------------

/**
 * Reusable high-precision vector arrow with arrowheads, optional component projections, and labels.
 */
export function VectorArrowSvg({
  x1,
  y1,
  x2,
  y2,
  color = '#38bdf8',
  label,
  subLabel,
  strokeWidth = 2,
  dashed = false,
  headSize,
  showComponents = false,
  componentColor = '#64748b',
  className = ''
}: VectorArrowProps) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.sqrt(dx * dx + dy * dy);
  if (len < 1) return null;

  const angle = Math.atan2(dy, dx);
  const headLen = headSize ?? Math.min(8, Math.max(5, strokeWidth * 3));
  const arrowX1 = x2 - headLen * Math.cos(angle - Math.PI / 6);
  const arrowY1 = y2 - headLen * Math.sin(angle - Math.PI / 6);
  const arrowX2 = x2 - headLen * Math.cos(angle + Math.PI / 6);
  const arrowY2 = y2 - headLen * Math.sin(angle + Math.PI / 6);

  const midX = (x1 + x2) / 2;
  const midY = (y1 + y2) / 2;
  const offsetX = -Math.sin(angle) * 11;
  const offsetY = Math.cos(angle) * 11;

  return (
    <g className={`select-none ${className}`}>
      {/* Optional Orthogonal Vector Decomposition Components */}
      {showComponents && (
        <g opacity={0.65}>
          <line
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y1}
            stroke={componentColor}
            strokeWidth={1}
            strokeDasharray="2 2"
          />
          <line
            x1={x2}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke={componentColor}
            strokeWidth={1}
            strokeDasharray="2 2"
          />
        </g>
      )}

      {/* Main Vector Shaft */}
      <line
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        stroke={color}
        strokeWidth={strokeWidth}
        strokeDasharray={dashed ? '3 3' : undefined}
      />

      {/* Arrowhead Polygon */}
      <polygon
        points={`${x2},${y2} ${arrowX1},${arrowY1} ${arrowX2},${arrowY2}`}
        fill={color}
      />

      {/* Primary Mathematical Vector Label */}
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

      {/* Sub-label for Units or Values */}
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

/**
 * Coordinate System Grid and Axes Renderer.
 */
export function SvgCoordinateSystem({
  config = {}
}: {
  config?: CoordinateSystemConfig;
}) {
  const merged = { ...DEFAULT_COORD_CONFIG, ...config };
  const {
    viewBoxWidth,
    viewBoxHeight,
    originX,
    originY,
    gridStep,
    showGrid,
    showAxes,
    showTicks,
    showLabels,
    xAxisLabel,
    yAxisLabel
  } = merged;

  const gridId = useMemo(
    () => `coordGrid_${Math.random().toString(36).substr(2, 9)}`,
    []
  );

  return (
    <g className="select-none">
      <defs>
        <pattern
          id={gridId}
          width={gridStep}
          height={gridStep}
          patternUnits="userSpaceOnUse"
        >
          <path
            d={`M ${gridStep} 0 L 0 0 0 ${gridStep}`}
            fill="none"
            stroke="#1e293b"
            strokeWidth="0.6"
            opacity="0.65"
          />
        </pattern>
      </defs>

      {/* Background Grid */}
      {showGrid && (
        <rect
          width={viewBoxWidth}
          height={viewBoxHeight}
          fill={`url(#${gridId})`}
          rx="8"
        />
      )}

      {/* Main Coordinate Axes */}
      {showAxes && (
        <g>
          {/* X Axis */}
          <line
            x1="15"
            y1={originY}
            x2={viewBoxWidth - 15}
            y2={originY}
            stroke="#475569"
            strokeWidth="1.5"
          />
          {/* Y Axis */}
          <line
            x1={originX}
            y1="15"
            x2={originX}
            y2={viewBoxHeight - 15}
            stroke="#475569"
            strokeWidth="1.5"
          />

          {/* Origin Indicator Marker */}
          <circle cx={originX} cy={originY} r="3" fill="#38bdf8" opacity={0.6} />

          {/* Tick Marks along X and Y */}
          {showTicks && (
            <g stroke="#64748b" strokeWidth="1" opacity={0.7}>
              {/* X Ticks */}
              {Array.from({
                length: Math.floor((viewBoxWidth - 30) / (gridStep * 2))
              }).map((_, i) => {
                const px = originX + (i + 1) * gridStep * 2;
                const nx = originX - (i + 1) * gridStep * 2;
                return (
                  <React.Fragment key={`xtick_${i}`}>
                    {px < viewBoxWidth - 20 && (
                      <line x1={px} y1={originY - 3} x2={px} y2={originY + 3} />
                    )}
                    {nx > 20 && (
                      <line x1={nx} y1={originY - 3} x2={nx} y2={originY + 3} />
                    )}
                  </React.Fragment>
                );
              })}

              {/* Y Ticks */}
              {Array.from({
                length: Math.floor((viewBoxHeight - 30) / (gridStep * 2))
              }).map((_, i) => {
                const py = originY + (i + 1) * gridStep * 2;
                const ny = originY - (i + 1) * gridStep * 2;
                return (
                  <React.Fragment key={`ytick_${i}`}>
                    {py < viewBoxHeight - 20 && (
                      <line x1={originX - 3} y1={py} x2={originX + 3} y2={py} />
                    )}
                    {ny > 20 && (
                      <line x1={originX - 3} y1={ny} x2={originX + 3} y2={ny} />
                    )}
                  </React.Fragment>
                );
              })}
            </g>
          )}

          {/* Axis Labels */}
          {showLabels && (
            <g fill="#94a3b8" fontSize="8" fontFamily="monospace">
              <text x={viewBoxWidth - 24} y={originY + 13} textAnchor="middle">
                {xAxisLabel}
              </text>
              <text x={originX - 12} y="22" textAnchor="middle">
                {yAxisLabel}
              </text>
              <text
                x={originX + 6}
                y={originY - 6}
                fill="#64748b"
                fontSize="7"
              >
                (0,0)
              </text>
            </g>
          )}
        </g>
      )}
    </g>
  );
}

/**
 * Geometric Angle Arc Indicator between baseline and vector.
 */
export function AngleArcSvg({
  cx,
  cy,
  radius = 30,
  startAngleDeg = 0,
  endAngleDeg = 45,
  color = '#38bdf8',
  label = 'θ'
}: {
  cx: number;
  cy: number;
  radius?: number;
  startAngleDeg?: number;
  endAngleDeg?: number;
  color?: string;
  label?: string;
}) {
  const startRad = (startAngleDeg * Math.PI) / 180;
  const endRad = (endAngleDeg * Math.PI) / 180;
  const midRad = ((startAngleDeg + endAngleDeg) / 2 * Math.PI) / 180;

  const x1 = cx + radius * Math.cos(startRad);
  const y1 = cy - radius * Math.sin(startRad);
  const x2 = cx + radius * Math.cos(endRad);
  const y2 = cy - radius * Math.sin(endRad);

  const largeArcFlag = Math.abs(endAngleDeg - startAngleDeg) > 180 ? 1 : 0;
  const sweepFlag = endAngleDeg > startAngleDeg ? 0 : 1;

  const labelX = cx + (radius + 12) * Math.cos(midRad);
  const labelY = cy - (radius + 12) * Math.sin(midRad);

  return (
    <g className="select-none">
      <path
        d={`M ${x1} ${y1} A ${radius} ${radius} 0 ${largeArcFlag} ${sweepFlag} ${x2} ${y2}`}
        fill="none"
        stroke={color}
        strokeWidth="1.5"
      />
      {label && (
        <text
          x={labelX}
          y={labelY}
          fill={color}
          fontSize="9"
          fontWeight="bold"
          fontFamily="monospace"
          textAnchor="middle"
        >
          {label}
        </text>
      )}
    </g>
  );
}

// -------------------------------------------------------------
// 5. Base SimulationControlDiagram Component
// -------------------------------------------------------------

export function SimulationControlDiagram({
  title = 'SIMULATION CONTROL DIAGRAM',
  subtitle = 'Live Interactive Vector Schematic & Mathematical Coordinates',
  activeSim,
  params = {},
  time = 0,
  coordConfig = {},
  children,
  className = '',
  showControls = true,
  showLegend = true,
  headerRight
}: SimulationControlDiagramProps) {
  const [showGrid, setShowGrid] = useState(coordConfig.showGrid ?? true);
  const [showAxes, setShowAxes] = useState(coordConfig.showAxes ?? true);
  const [showVectors, setShowVectors] = useState(true);
  const [showCoordinatesHUD, setShowCoordinatesHUD] = useState(true);
  const [isExpanded, setIsExpanded] = useState(false);

  const mergedCoordConfig = useMemo(() => {
    return {
      ...DEFAULT_COORD_CONFIG,
      ...coordConfig,
      showGrid,
      showAxes
    };
  }, [coordConfig, showGrid, showAxes]);

  const { toSvg, toWorld, scaleDist } = useSimulationCoordinates(mergedCoordConfig);

  const helpers: SimulationDiagramHelpers = useMemo(() => {
    return {
      toSvg,
      toWorld,
      scaleDist,
      config: mergedCoordConfig,
      time,
      params,
      isGridVisible: showGrid,
      isAxesVisible: showAxes,
      isVectorsVisible: showVectors
    };
  }, [toSvg, toWorld, scaleDist, mergedCoordConfig, time, params, showGrid, showAxes, showVectors]);

  return (
    <div
      className={`p-3 sm:p-4 rounded-xl bg-slate-900/90 border border-indigo-500/30 space-y-3 shadow-md transition-all ${
        isExpanded ? 'ring-2 ring-indigo-500/50' : ''
      } ${className}`}
    >
      {/* Control Diagram Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400">
            <Compass className="w-3.5 h-3.5" />
          </div>
          <div>
            <h4 className="text-xs font-display font-bold text-white uppercase tracking-wider">
              {title}
            </h4>
            <p className="text-[9px] text-slate-400 font-mono">
              {subtitle}
            </p>
          </div>
        </div>

        {/* Header Right Actions */}
        <div className="flex items-center gap-1.5">
          {headerRight}

          {showControls && (
            <div className="flex items-center gap-1 bg-slate-800/80 p-1 rounded-lg border border-slate-700">
              <button
                type="button"
                onClick={() => setShowGrid(prev => !prev)}
                title={showGrid ? 'Hide Coordinate Grid' : 'Show Coordinate Grid'}
                className={`p-1 rounded text-xs transition-colors ${
                  showGrid
                    ? 'bg-indigo-600/40 text-indigo-300 border border-indigo-500/40'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Grid className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={() => setShowAxes(prev => !prev)}
                title={showAxes ? 'Hide Coordinate Axes' : 'Show Coordinate Axes'}
                className={`p-1 rounded text-xs transition-colors ${
                  showAxes
                    ? 'bg-indigo-600/40 text-indigo-300 border border-indigo-500/40'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Crosshair className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={() => setShowCoordinatesHUD(prev => !prev)}
                title={showCoordinatesHUD ? 'Hide HUD Details' : 'Show HUD Details'}
                className={`p-1 rounded text-xs transition-colors ${
                  showCoordinatesHUD
                    ? 'bg-indigo-600/40 text-indigo-300 border border-indigo-500/40'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {showCoordinatesHUD ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
              </button>

              <button
                type="button"
                onClick={() => setIsExpanded(prev => !prev)}
                title={isExpanded ? 'Normal View' : 'Expand View'}
                className={`p-1 rounded text-xs transition-colors ${
                  isExpanded
                    ? 'bg-indigo-600/40 text-indigo-300 border border-indigo-500/40'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {isExpanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
              </button>
            </div>
          )}

          <div className="hidden sm:flex items-center gap-1 text-[9px] font-mono text-indigo-300 bg-indigo-500/10 px-2 py-1 rounded border border-indigo-500/20">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
            STATE SYNCED
          </div>
        </div>
      </div>

      {/* Dynamic SVG Diagram Viewport */}
      <div className={`bg-[#070a14] rounded-lg border border-slate-800 p-2 overflow-hidden shadow-inner flex items-center justify-center relative ${
        isExpanded ? 'min-h-[320px]' : ''
      }`}>
        {typeof children === 'function' ? (
          children(helpers)
        ) : children ? (
          children
        ) : (
          /* Default Fallback Cartesian Coordinate View */
          <svg
            viewBox={`0 0 ${mergedCoordConfig.viewBoxWidth} ${mergedCoordConfig.viewBoxHeight}`}
            className="w-full h-auto select-none"
          >
            <SvgCoordinateSystem config={mergedCoordConfig} />
            <text
              x={mergedCoordConfig.originX}
              y={mergedCoordConfig.originY - 15}
              fill="#38bdf8"
              fontSize="10"
              fontWeight="bold"
              textAnchor="middle"
              fontFamily="monospace"
            >
              PHYSICS VECTOR COORDINATE ENGINE
            </text>
          </svg>
        )}
      </div>

      {/* Variable Distinctions & Mathematical Color Legend Bar */}
      {showLegend && showCoordinatesHUD && (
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
