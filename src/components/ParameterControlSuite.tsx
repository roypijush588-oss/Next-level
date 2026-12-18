import React from 'react';
import { LucideIcon, RotateCcw, Minus, Plus, Check, Sparkles, Sliders } from 'lucide-react';
import { playSound } from '../utils/audio';

export type ParameterColorScheme = 'indigo' | 'sky' | 'emerald' | 'amber' | 'rose' | 'purple' | 'cyan';

export interface ParameterPreset<T = number> {
  label: string;
  value: T;
  sub?: string;
  icon?: LucideIcon;
  badge?: string;
}

export interface ParameterSliderProps {
  id?: string;
  label: string;
  symbol?: string;
  subLabel?: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  colorScheme?: ParameterColorScheme;
  onChange: (value: number) => void;
  presets?: ParameterPreset<number>[];
  quickTicks?: Array<{ value: number; label: string }>;
  icon?: LucideIcon;
  disabled?: boolean;
  precision?: number;
  showNudgeButtons?: boolean;
}

export interface ParameterToggleProps {
  id?: string;
  label: string;
  subLabel?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  colorScheme?: ParameterColorScheme;
  icon?: LucideIcon;
  badgeText?: string;
  disabled?: boolean;
}

export interface ParameterSegmentedOption<T extends string | number> {
  label: string;
  value: T;
  subLabel?: string;
  icon?: LucideIcon;
  badge?: string;
}

export interface ParameterSegmentedProps<T extends string | number> {
  id?: string;
  label: string;
  symbol?: string;
  value: T;
  options: ParameterSegmentedOption<T>[];
  onChange: (value: T) => void;
  colorScheme?: ParameterColorScheme;
  icon?: LucideIcon;
}

export interface ParameterGroupProps {
  title: string;
  subtitle?: string;
  icon?: LucideIcon;
  badge?: string;
  onReset?: () => void;
  children: React.ReactNode;
  className?: string;
}

const colorMap: Record<ParameterColorScheme, {
  accent: string;
  text: string;
  bgActive: string;
  borderActive: string;
  gradient: string;
  ring: string;
}> = {
  indigo: {
    accent: 'accent-indigo-500',
    text: 'text-indigo-400',
    bgActive: 'bg-indigo-600 text-white border-indigo-500',
    borderActive: 'border-indigo-500/40',
    gradient: 'from-indigo-500 to-purple-500',
    ring: 'focus:ring-indigo-500/40',
  },
  sky: {
    accent: 'accent-sky-500',
    text: 'text-sky-400',
    bgActive: 'bg-sky-600 text-white border-sky-500',
    borderActive: 'border-sky-500/40',
    gradient: 'from-sky-500 to-blue-500',
    ring: 'focus:ring-sky-500/40',
  },
  emerald: {
    accent: 'accent-emerald-500',
    text: 'text-emerald-400',
    bgActive: 'bg-emerald-600 text-white border-emerald-500',
    borderActive: 'border-emerald-500/40',
    gradient: 'from-emerald-500 to-teal-500',
    ring: 'focus:ring-emerald-500/40',
  },
  amber: {
    accent: 'accent-amber-500',
    text: 'text-amber-400',
    bgActive: 'bg-amber-600 text-slate-950 font-bold border-amber-500',
    borderActive: 'border-amber-500/40',
    gradient: 'from-amber-500 to-orange-500',
    ring: 'focus:ring-amber-500/40',
  },
  rose: {
    accent: 'accent-rose-500',
    text: 'text-rose-400',
    bgActive: 'bg-rose-600 text-white border-rose-500',
    borderActive: 'border-rose-500/40',
    gradient: 'from-rose-500 to-pink-500',
    ring: 'focus:ring-rose-500/40',
  },
  purple: {
    accent: 'accent-purple-500',
    text: 'text-purple-400',
    bgActive: 'bg-purple-600 text-white border-purple-500',
    borderActive: 'border-purple-500/40',
    gradient: 'from-purple-500 to-indigo-500',
    ring: 'focus:ring-purple-500/40',
  },
  cyan: {
    accent: 'accent-cyan-500',
    text: 'text-cyan-400',
    bgActive: 'bg-cyan-600 text-slate-950 font-bold border-cyan-500',
    borderActive: 'border-cyan-500/40',
    gradient: 'from-cyan-500 to-teal-500',
    ring: 'focus:ring-cyan-500/40',
  },
};

/**
 * ParameterSlider: Precision Slider with live feedback, +/- steppers, and preset chips.
 */
export function ParameterSlider({
  id,
  label,
  symbol,
  subLabel,
  value,
  min,
  max,
  step = 1,
  unit = '',
  colorScheme = 'indigo',
  onChange,
  presets,
  quickTicks,
  icon: Icon,
  disabled = false,
  precision,
  showNudgeButtons = true,
}: ParameterSliderProps) {
  const scheme = colorMap[colorScheme] || colorMap.indigo;
  const pct = Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100));

  const displayVal =
    precision !== undefined
      ? value.toFixed(precision)
      : step < 1
      ? value.toFixed(Math.max(1, (step.toString().split('.')[1] || '').length))
      : value.toString();

  const handleNudge = (delta: number) => {
    if (disabled) return;
    const newVal = Math.min(max, Math.max(min, Number((value + delta).toFixed(4))));
    onChange(newVal);
    playSound('click');
  };

  const handlePreset = (presetVal: number) => {
    if (disabled) return;
    onChange(presetVal);
    playSound('click');
  };

  return (
    <div id={id} className="group/param space-y-1.5 transition-all">
      {/* Label Row */}
      <div className="flex items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-1.5 min-w-0">
          {Icon && <Icon className={`w-3.5 h-3.5 ${scheme.text} shrink-0`} />}
          <label className="text-slate-200 font-medium truncate cursor-pointer select-none">
            {label}
            {symbol && <span className={`ml-1 font-mono font-bold ${scheme.text}`}>({symbol})</span>}
          </label>
        </div>

        {/* Value Display with optional Nudge Steppers */}
        <div className="flex items-center gap-1 shrink-0">
          {showNudgeButtons && (
            <button
              type="button"
              onClick={() => handleNudge(-step)}
              disabled={disabled || value <= min}
              title="Decrease value"
              aria-label={`Decrease ${label}`}
              className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white border border-slate-700/80 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              <Minus className="w-2.5 h-2.5" />
            </button>
          )}

          <div
            className={`px-2 py-0.5 rounded-md bg-slate-950/80 border ${scheme.borderActive} font-mono font-bold text-xs ${scheme.text} min-w-[54px] text-center shadow-inner`}
          >
            {displayVal} <span className="text-[10px] opacity-75">{unit}</span>
          </div>

          {showNudgeButtons && (
            <button
              type="button"
              onClick={() => handleNudge(step)}
              disabled={disabled || value >= max}
              title="Increase value"
              aria-label={`Increase ${label}`}
              className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white border border-slate-700/80 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              <Plus className="w-2.5 h-2.5" />
            </button>
          )}
        </div>
      </div>

      {subLabel && (
        <p className="text-[10px] text-slate-400/90 leading-tight select-none">
          {subLabel}
        </p>
      )}

      {/* Slider Track with Dynamic Visual Fill */}
      <div className="relative py-1 flex items-center">
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          disabled={disabled}
          onChange={(e) => {
            onChange(Number(e.target.value));
          }}
          className={`w-full ${scheme.accent} bg-slate-800/90 h-2 rounded-lg cursor-pointer transition-all disabled:opacity-40 disabled:cursor-not-allowed`}
          style={{
            background: `linear-gradient(to right, rgba(99, 102, 241, 0.45) 0%, rgba(56, 189, 248, 0.6) ${pct}%, #1e293b ${pct}%, #1e293b 100%)`,
          }}
        />
      </div>

      {/* Quick Ticks Row (if provided) */}
      {quickTicks && quickTicks.length > 0 && (
        <div className="flex justify-between text-[9px] text-slate-500 font-mono select-none px-0.5">
          {quickTicks.map((tick, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handlePreset(tick.value)}
              className="hover:text-slate-300 transition-colors"
            >
              {tick.label}
            </button>
          ))}
        </div>
      )}

      {/* Preset Chips (if provided) */}
      {presets && presets.length > 0 && (
        <div className="flex flex-wrap gap-1.5 pt-1">
          {presets.map((preset, idx) => {
            const isSelected = Math.abs(preset.value - value) < step * 0.5;
            const PresetIcon = preset.icon;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => handlePreset(preset.value)}
                disabled={disabled}
                className={`px-2 py-0.5 rounded text-[9px] font-mono border transition-all flex items-center gap-1 ${
                  isSelected
                    ? scheme.bgActive
                    : 'bg-slate-800/80 text-slate-400 hover:text-slate-200 border-slate-700 hover:bg-slate-700/80'
                }`}
              >
                {PresetIcon && <PresetIcon className="w-2.5 h-2.5 shrink-0" />}
                <span>{preset.label}</span>
                {preset.sub && <span className="opacity-70 text-[8px]">({preset.sub})</span>}
                {isSelected && <Check className="w-2.5 h-2.5 ml-0.5 shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

/**
 * ParameterToggle: Interactive Switch with active glowing indicator
 */
export function ParameterToggle({
  id,
  label,
  subLabel,
  checked,
  onChange,
  colorScheme = 'indigo',
  icon: Icon,
  badgeText,
  disabled = false,
}: ParameterToggleProps) {
  const scheme = colorMap[colorScheme] || colorMap.indigo;

  const handleToggle = () => {
    if (disabled) return;
    onChange(!checked);
    playSound('click');
  };

  return (
    <div
      id={id}
      onClick={handleToggle}
      className={`flex items-center justify-between p-2 rounded-lg border transition-all cursor-pointer select-none ${
        checked
          ? 'bg-slate-800/90 border-slate-700 shadow-sm'
          : 'bg-slate-900/60 border-slate-800/80 hover:bg-slate-850'
      } ${disabled ? 'opacity-40 cursor-not-allowed' : ''}`}
    >
      <div className="flex items-center gap-2 min-w-0">
        {Icon && (
          <div
            className={`p-1 rounded-md ${
              checked ? `${scheme.text} bg-white/5` : 'text-slate-500 bg-slate-800'
            }`}
          >
            <Icon className="w-3.5 h-3.5 shrink-0" />
          </div>
        )}
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-medium text-slate-200 truncate">{label}</span>
            {badgeText && (
              <span className="px-1.5 py-0.2 rounded text-[8px] font-mono font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                {badgeText}
              </span>
            )}
          </div>
          {subLabel && <p className="text-[10px] text-slate-400 leading-tight truncate">{subLabel}</p>}
        </div>
      </div>

      {/* Switch Component */}
      <div
        className={`w-9 h-5 rounded-full p-0.5 transition-colors relative shrink-0 ${
          checked ? (colorScheme === 'emerald' ? 'bg-emerald-500' : 'bg-indigo-600') : 'bg-slate-700'
        }`}
      >
        <div
          className={`w-4 h-4 rounded-full bg-white transition-transform transform shadow-md ${
            checked ? 'translate-x-4' : 'translate-x-0'
          }`}
        />
      </div>
    </div>
  );
}

/**
 * ParameterSegmented: Clean multi-choice tab selector
 */
export function ParameterSegmented<T extends string | number>({
  id,
  label,
  symbol,
  value,
  options,
  onChange,
  colorScheme = 'indigo',
  icon: Icon,
}: ParameterSegmentedProps<T>) {
  const scheme = colorMap[colorScheme] || colorMap.indigo;

  return (
    <div id={id} className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <div className="flex items-center gap-1.5">
          {Icon && <Icon className={`w-3.5 h-3.5 ${scheme.text}`} />}
          <span className="text-slate-200 font-medium">{label}</span>
          {symbol && <span className={`font-mono font-bold ${scheme.text}`}>({symbol})</span>}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-950/80 rounded-lg border border-slate-800">
        {options.map((opt) => {
          const isSelected = opt.value === value;
          const OptIcon = opt.icon;
          return (
            <button
              key={String(opt.value)}
              type="button"
              onClick={() => {
                onChange(opt.value);
                playSound('click');
              }}
              className={`px-2.5 py-1.5 rounded-md text-xs font-mono font-bold flex items-center justify-center gap-1.5 transition-all ${
                isSelected
                  ? scheme.bgActive + ' shadow-md'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              {OptIcon && <OptIcon className="w-3.5 h-3.5 shrink-0" />}
              <span>{opt.label}</span>
              {opt.badge && (
                <span className="text-[9px] opacity-75 font-sans uppercase font-normal">
                  [{opt.badge}]
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/**
 * ParameterGroup: Card container for related simulation parameters
 */
export function ParameterGroup({
  title,
  subtitle,
  icon: Icon = Sliders,
  badge,
  onReset,
  children,
  className = '',
}: ParameterGroupProps) {
  return (
    <div className={`p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 space-y-4 shadow-sm ${className}`}>
      <div className="flex items-center justify-between border-b border-slate-800 pb-2">
        <div className="flex items-center gap-2">
          <Icon className="w-4 h-4 text-indigo-400 shrink-0" />
          <div>
            <h4 className="text-xs font-display font-bold text-indigo-200 uppercase tracking-wider">
              {title}
            </h4>
            {subtitle && <p className="text-[10px] text-slate-400">{subtitle}</p>}
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {badge && (
            <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20 flex items-center gap-1">
              <Sparkles className="w-2.5 h-2.5" /> {badge}
            </span>
          )}
          {onReset && (
            <button
              type="button"
              onClick={() => {
                onReset();
                playSound('click');
              }}
              title="Reset parameters to defaults"
              className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-700/60 transition-colors"
            >
              <RotateCcw className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      <div className="space-y-4">{children}</div>
    </div>
  );
}
