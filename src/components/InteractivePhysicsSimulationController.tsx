import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { 
  Play, Pause, RotateCcw, Sliders, Activity, Zap, Compass, 
  Eye, Waves, Flame, Gauge, Sparkles, Check, ChevronDown, RefreshCw,
  Box, Scale, MoveRight, ArrowDownCircle, Wind, Layers,
  CheckCircle2, ArrowUpRight, Magnet, Thermometer, Binary, Radio, Cpu
} from 'lucide-react';
import { playSound } from '../utils/audio';
import { 
  ParameterSlider, 
  ParameterToggle, 
  ParameterSegmented, 
  ParameterGroup 
} from './ParameterControlSuite';
import { SimulationControlDiagram } from './SimulationControlDiagram';

export type PhysicsSimType = 
  | 'mechanics_friction_incline'
  | 'projectile_motion'
  | 'newtons_laws_friction'
  | 'pendulum_gravity_damping'
  | 'optics_refraction_tir'
  | 'optics_prism_dispersion'
  | 'lens_ray_optics'
  | 'wave_superposition'
  | 'doppler_effect'
  | 'circuits_ohms_law'
  | 'motor_lorentz_force'
  | 'faradays_induction'
  | 'thermal_bimetal_expansion'
  | 'gas_laws_thermo'
  | 'nuclear_rutherford_scattering';

export interface PhysicsSimConfig {
  type?: PhysicsSimType;
  titleBn?: string;
  titleEn?: string;
  initialParams?: Record<string, number>;
}

// -------------------------------------------------------------
// Reusable Diagram & Measurement UI Components
// -------------------------------------------------------------

export function MeasurementLabel({
  name,
  symbol,
  value,
  unit,
  type = 'user'
}: {
  name: string;
  symbol: string;
  value: string | number;
  unit?: string;
  type?: 'user' | 'calc' | 'status';
}) {
  const badgeStyle = 
    type === 'user'
      ? 'bg-sky-500/15 text-sky-300 border-sky-500/30'
      : type === 'calc'
      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
      : 'bg-amber-500/15 text-amber-300 border-amber-500/30';

  const typeLabel = type === 'user' ? 'USER CTRL' : type === 'calc' ? 'CALCULATED' : 'STATE';

  return (
    <div className={`px-2 py-1 rounded-lg border text-[10px] font-mono flex items-center justify-between gap-1.5 ${badgeStyle}`}>
      <div className="flex items-center gap-1 min-w-0">
        <span className="text-[8px] opacity-75 font-sans uppercase font-bold tracking-wider">{typeLabel}</span>
        <span className="font-bold text-slate-200">{symbol}</span>
        <span className="truncate text-slate-300 font-sans">({name}):</span>
      </div>
      <span className="font-bold whitespace-nowrap">
        {value} {unit}
      </span>
    </div>
  );
}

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
          fontFamily="monospace"
          textAnchor="middle"
        >
          {label}
        </text>
      )}
      {subLabel && (
        <text
          x={midX + offsetX}
          y={midY + offsetY + 9}
          fill="#cbd5e1"
          fontSize="7.5"
          fontFamily="monospace"
          textAnchor="middle"
        >
          {subLabel}
        </text>
      )}
    </g>
  );
}

export function ResultCard({
  title,
  formula,
  steps,
  observations,
  statusBadge
}: {
  title: string;
  formula: string;
  steps: { label: string; equation: string; result: string; unit?: string }[];
  observations: string[];
  statusBadge?: { label: string; isPositive: boolean };
}) {
  return (
    <div className="p-3.5 rounded-xl bg-slate-900/90 border border-indigo-500/30 space-y-2.5">
      <div className="flex items-center justify-between border-b border-slate-800 pb-2">
        <div className="flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
          <h4 className="text-xs font-display font-bold text-indigo-200 uppercase tracking-wider">{title}</h4>
        </div>
        {statusBadge && (
          <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold border ${
            statusBadge.isPositive 
              ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' 
              : 'bg-amber-500/20 text-amber-300 border-amber-500/40'
          }`}>
            {statusBadge.label}
          </span>
        )}
      </div>

      <div className="text-[10px] font-mono text-amber-300 bg-black/40 px-2.5 py-1 rounded border border-white/5 truncate">
        {formula}
      </div>

      {/* Step-by-Step Substituted Equations */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-mono">
        {steps.map((s, idx) => (
          <div key={idx} className="p-2 rounded bg-white/5 border border-white/5 space-y-0.5">
            <div className="text-[9px] text-slate-400 font-sans">{s.label}:</div>
            <div className="text-[10px] text-slate-300 truncate">{s.equation}</div>
            <div className="text-xs font-bold text-emerald-400">{s.result} {s.unit}</div>
          </div>
        ))}
      </div>

      {/* Observations & Physical Insights */}
      {observations.length > 0 && (
        <div className="pt-2 border-t border-slate-800/80 space-y-1">
          <div className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">🔬 Physical Observations:</div>
          <ul className="space-y-0.5 text-[10px] text-slate-300">
            {observations.map((obs, idx) => (
              <li key={idx} className="flex items-start gap-1.5">
                <span className="text-indigo-400 shrink-0">•</span>
                <span>{obs}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export function InteractivePhysicsSimulationController({
  type = 'mechanics_friction_incline',
  titleBn,
  titleEn,
  initialParams
}: PhysicsSimConfig) {
  const [activeSim, setActiveSim] = useState<PhysicsSimType>(type);
  const [isPlaying, setIsPlaying] = useState(true);
  const [simSpeed, setSimSpeed] = useState(1);
  const [time, setTime] = useState(0);

  // --- Universal Mechanics Parameters (Gravity, Friction, Mass) ---
  const [gravity, setGravity] = useState(initialParams?.gravity ?? 9.8); // m/s^2 (Earth: 9.8, Moon: 1.62, Mars: 3.72, Jupiter: 24.79)
  const [frictionCoeff, setFrictionCoeff] = useState(initialParams?.frictionCoeff ?? 0.35); // kinetic / static mu
  const [mass, setMass] = useState(initialParams?.mass ?? 5); // kg (0.5 to 100 kg)
  
  // 1. Inclined Plane Mechanics (Incline angle, Normal force, FBD vectors)
  const [inclineAngle, setInclineAngle] = useState(initialParams?.inclineAngle ?? 30); // degrees
  
  // 2. Projectile Motion (Launch velocity, Angle, Air resistance drag)
  const [launchVelocity, setLaunchVelocity] = useState(initialParams?.launchVelocity ?? 45); // m/s
  const [launchAngle, setLaunchAngle] = useState(initialParams?.launchAngle ?? 45); // deg
  const [airDragCoeff, setAirDragCoeff] = useState(initialParams?.airDragCoeff ?? 0.05); // air friction

  // 3. Newton's 2nd Law & Horizontal Push
  const [appliedForce, setAppliedForce] = useState(initialParams?.appliedForce ?? 35); // Newtons

  // 4. Pendulum with Gravity, Mass & Damping
  const [pendulumLength, setPendulumLength] = useState(initialParams?.pendulumLength ?? 1.5); // meters
  const [pendulumAngle0, setPendulumAngle0] = useState(initialParams?.pendulumAngle0 ?? 40); // degrees initial release
  const [dampingCoeff, setDampingCoeff] = useState(initialParams?.dampingCoeff ?? 0.15); // damping/friction

  // 5. Optics & TIR
  const [incidentAngle, setIncidentAngle] = useState(initialParams?.incidentAngle ?? 35); // degrees
  const [refractiveIndex, setRefractiveIndex] = useState(initialParams?.refractiveIndex ?? 1.5); // glass approx 1.5
  const [prismAngle, setPrismAngle] = useState(initialParams?.prismAngle ?? 60); // degrees

  // 6. Lens Ray Optics
  const [focalLength, setFocalLength] = useState(initialParams?.focalLength ?? 80); // px
  const [objectDistance, setObjectDistance] = useState(initialParams?.objectDistance ?? 140); // px
  const [objectHeight, setObjectHeight] = useState(initialParams?.objectHeight ?? 50); // px
  const [lensType, setLensType] = useState<'convex' | 'concave'>('convex');

  // 7. Waves & Superposition
  const [frequency1, setFrequency1] = useState(initialParams?.frequency1 ?? 2);
  const [wavelength1, setWavelength1] = useState(initialParams?.wavelength1 ?? 80);
  const [amplitude1, setAmplitude1] = useState(initialParams?.amplitude1 ?? 30);
  const [phaseShift, setPhaseShift] = useState(initialParams?.phaseShift ?? 0); // degrees

  // 8. Doppler Effect
  const [sourceSpeed, setSourceSpeed] = useState(initialParams?.sourceSpeed ?? 40); // % of wave speed
  const [waveSpeed] = useState(100);

  // 9. Ohm's Law & Circuit
  const [voltage, setVoltage] = useState(initialParams?.voltage ?? 12); // Volts
  const [resistance, setResistance] = useState(initialParams?.resistance ?? 6); // Ohms

  // 10. Motor & Lorentz Force
  const [magneticField, setMagneticField] = useState(initialParams?.magneticField ?? 1.2); // Tesla
  const [motorCurrent, setMotorCurrent] = useState(initialParams?.motorCurrent ?? 4.5); // Amperes

  // 11. Faraday's Induction
  const [magnetPos, setMagnetPos] = useState(initialParams?.magnetPos ?? 0); // -100 to 100
  const [coilTurns, setCoilTurns] = useState(initialParams?.coilTurns ?? 6);

  // 12. Thermodynamics & Gas Law
  const [gasTemp, setGasTemp] = useState(initialParams?.gasTemp ?? 300); // Kelvin
  const [gasVolume, setGasVolume] = useState(initialParams?.gasVolume ?? 50); // relative %

  // 13. Rutherford Scattering
  const [rutherfordImpact, setRutherfordImpact] = useState(initialParams?.rutherfordImpact ?? 25);
  const [rutherfordEnergy, setRutherfordEnergy] = useState(initialParams?.rutherfordEnergy ?? 5.5);

  // Sync state when props change
  useEffect(() => {
    if (type) {
      setActiveSim(type);
    }
    if (initialParams) {
      if (initialParams.gravity !== undefined) setGravity(initialParams.gravity);
      if (initialParams.frictionCoeff !== undefined) setFrictionCoeff(initialParams.frictionCoeff);
      if (initialParams.mass !== undefined) setMass(initialParams.mass);
      if (initialParams.inclineAngle !== undefined) setInclineAngle(initialParams.inclineAngle);
      if (initialParams.launchVelocity !== undefined) setLaunchVelocity(initialParams.launchVelocity);
      if (initialParams.launchAngle !== undefined) setLaunchAngle(initialParams.launchAngle);
      if (initialParams.airDragCoeff !== undefined) setAirDragCoeff(initialParams.airDragCoeff);
      if (initialParams.appliedForce !== undefined) setAppliedForce(initialParams.appliedForce);
      if (initialParams.pendulumLength !== undefined) setPendulumLength(initialParams.pendulumLength);
      if (initialParams.pendulumAngle0 !== undefined) setPendulumAngle0(initialParams.pendulumAngle0);
      if (initialParams.dampingCoeff !== undefined) setDampingCoeff(initialParams.dampingCoeff);
      if (initialParams.incidentAngle !== undefined) setIncidentAngle(initialParams.incidentAngle);
      if (initialParams.refractiveIndex !== undefined) setRefractiveIndex(initialParams.refractiveIndex);
      if (initialParams.prismAngle !== undefined) setPrismAngle(initialParams.prismAngle);
      if (initialParams.focalLength !== undefined) setFocalLength(initialParams.focalLength);
      if (initialParams.objectDistance !== undefined) setObjectDistance(initialParams.objectDistance);
      if (initialParams.objectHeight !== undefined) setObjectHeight(initialParams.objectHeight);
      if (initialParams.frequency1 !== undefined) setFrequency1(initialParams.frequency1);
      if (initialParams.wavelength1 !== undefined) setWavelength1(initialParams.wavelength1);
      if (initialParams.amplitude1 !== undefined) setAmplitude1(initialParams.amplitude1);
      if (initialParams.phaseShift !== undefined) setPhaseShift(initialParams.phaseShift);
      if (initialParams.sourceSpeed !== undefined) setSourceSpeed(initialParams.sourceSpeed);
      if (initialParams.voltage !== undefined) setVoltage(initialParams.voltage);
      if (initialParams.resistance !== undefined) setResistance(initialParams.resistance);
      if (initialParams.magneticField !== undefined) setMagneticField(initialParams.magneticField);
      if (initialParams.motorCurrent !== undefined) setMotorCurrent(initialParams.motorCurrent);
      if (initialParams.magnetPos !== undefined) setMagnetPos(initialParams.magnetPos);
      if (initialParams.coilTurns !== undefined) setCoilTurns(initialParams.coilTurns);
      if (initialParams.gasTemp !== undefined) setGasTemp(initialParams.gasTemp);
      if (initialParams.gasVolume !== undefined) setGasVolume(initialParams.gasVolume);
      if (initialParams.rutherfordImpact !== undefined) setRutherfordImpact(initialParams.rutherfordImpact);
      if (initialParams.rutherfordEnergy !== undefined) setRutherfordEnergy(initialParams.rutherfordEnergy);
    }
  }, [type, initialParams]);

  // Vector display toggles
  const [showVectors, setShowVectors] = useState(true);
  const [showEnergy, setShowEnergy] = useState(true);

  const animRef = useRef<number | null>(null);

  // Animation Loop
  useEffect(() => {
    let lastTimestamp = performance.now();
    const update = (now: number) => {
      const delta = (now - lastTimestamp) / 1000;
      lastTimestamp = now;

      if (isPlaying) {
        setTime((prev) => prev + delta * simSpeed);
      }
      animRef.current = requestAnimationFrame(update);
    };

    animRef.current = requestAnimationFrame(update);
    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [isPlaying, simSpeed]);

  const handleReset = () => {
    setTime(0);
    setGravity(9.8);
    setFrictionCoeff(0.35);
    setMass(5);
    setInclineAngle(30);
    setLaunchVelocity(45);
    setLaunchAngle(45);
    setAirDragCoeff(0.05);
    setAppliedForce(35);
    setPendulumLength(1.5);
    setPendulumAngle0(40);
    setDampingCoeff(0.15);
    setIncidentAngle(35);
    setRefractiveIndex(1.5);
    setFocalLength(80);
    setObjectDistance(140);
    setObjectHeight(50);
    setVoltage(12);
    setResistance(6);
    setGasTemp(300);
    setGasVolume(50);
    playSound('click');
  };

  // Sim Selection Metadata
  const simTitles: Record<PhysicsSimType, { bn: string; en: string; icon: any; formula: string; category: string }> = {
    mechanics_friction_incline: {
      bn: 'নততলে ঘর্ষণ বল, ভর ও অভিকর্ষজ ত্বরণ (Inclined Plane & FBD)',
      en: 'Inclined Plane Friction, Gravity, Mass & Vector FBD',
      icon: Scale,
      formula: 'a = g(\\sin\\theta - \\mu_k \\cos\\theta), \\quad N = mg\\cos\\theta, \\quad f_k = \\mu_k N',
      category: 'MECHANICS'
    },
    projectile_motion: {
      bn: 'প্রাসের গতিপথ: অভিকর্ষ, ভর ও বায়ু ঘর্ষণ (Air Drag & Trajectory)',
      en: 'Projectile Trajectory with Gravity, Mass & Air Drag',
      icon: Activity,
      formula: 'm\\frac{d\\vec{v}}{dt} = m\\vec{g} - k\\vec{v}, \\quad R = \\frac{v_0^2 \\sin 2\\theta}{g}',
      category: 'MECHANICS'
    },
    newtons_laws_friction: {
      bn: 'নিউটনের ২য় গতিসূত্র ও অনুভূমিক ঘর্ষণ (F = ma - f_k)',
      en: "Newton's 2nd Law, Applied Force & Surface Friction",
      icon: Box,
      formula: 'F_{net} = F_{applied} - \\mu_k mg = ma \\implies a = \\frac{F - \\mu_k mg}{m}',
      category: 'MECHANICS'
    },
    pendulum_gravity_damping: {
      bn: 'সরল দোলক: অভিকর্ষজ ত্বরণ, ভর ও ড্যাম্পিং ঘর্ষণ (Damped Pendulum)',
      en: 'Damped Pendulum with Mass, Gravity & Energy Oscillation',
      icon: Compass,
      formula: 'T = 2\\pi \\sqrt{\\frac{L}{g}}, \\quad \\theta(t) = \\theta_0 e^{-\\gamma t} \\cos(\\omega t)',
      category: 'MECHANICS'
    },
    optics_refraction_tir: {
      bn: 'প্রতিসরণ, সংকট কোণ ও পূর্ণ অভ্যন্তরীণ প্রতিফলন (TIR)',
      en: "Snell's Law, Critical Angle & Total Internal Reflection",
      icon: Eye,
      formula: '\\mu_1 \\sin i = \\mu_2 \\sin r, \\quad \\sin \\theta_c = \\frac{1}{\\mu}',
      category: 'OPTICS'
    },
    optics_prism_dispersion: {
      bn: 'প্রিজমে আলোর প্রতিসরণ, চ্যুতি কোণ ও বিচ্ছুরণ (Prism Dispersion)',
      en: 'Prism Refraction, Minimum Deviation & Dispersion',
      icon: Eye,
      formula: '\\delta = i_1 + i_2 - A, \\quad \\mu = \\frac{\\sin((A+\\delta_m)/2)}{\\sin(A/2)}',
      category: 'OPTICS'
    },
    lens_ray_optics: {
      bn: 'উত্তল ও অবতল লেন্সের রশ্মি চিত্র ও বিম্ব গঠন (Lens Ray Tracing)',
      en: 'Convex & Concave Lens Ray Tracing & Image Formation',
      icon: Compass,
      formula: '\\frac{1}{v} - \\frac{1}{u} = \\frac{1}{f}, \\quad m = \\frac{v}{u}',
      category: 'OPTICS'
    },
    wave_superposition: {
      bn: 'তরঙ্গের উপরিপাতন, গঠনমূলক ও ধ্বংসাত্মক ব্যতিচার (Wave Superposition)',
      en: 'Wave Superposition & Constructive/Destructive Interference',
      icon: Waves,
      formula: 'y(x,t) = A_1 \\sin(kx - \\omega t) + A_2 \\sin(kx - \\omega t + \\phi)',
      category: 'WAVES'
    },
    doppler_effect: {
      bn: 'শব্দ ও আলোর ডপলার প্রভাব (Doppler Frequency Shift)',
      en: 'Doppler Effect & Wavefront Compression',
      icon: Activity,
      formula: "f' = f \\left( \\frac{v \\pm v_o}{v \\mp v_s} \\right)",
      category: 'WAVES'
    },
    circuits_ohms_law: {
      bn: "ওহমের সূত্র, রোধ ও তড়িৎ বর্তনী অ্যানিমেশন (Ohm's Law)",
      en: "Ohm's Law, Dynamic DC Circuit & Joule Heating",
      icon: Zap,
      formula: 'V = IR, \\quad P = VI = I^2 R = \\frac{V^2}{R}',
      category: 'ELECTROMAGNETISM'
    },
    motor_lorentz_force: {
      bn: 'ফ্লেমিং-এর বামহস্ত নিয়ম ও বৈদ্যুতিক ডিসি মোটর (DC Motor)',
      en: "Fleming's Left Hand Rule & DC Electric Motor",
      icon: RotateCcw,
      formula: '\\vec{F} = I(\\vec{L} \\times \\vec{B}), \\quad \\tau = NIAB \\sin\\theta',
      category: 'ELECTROMAGNETISM'
    },
    faradays_induction: {
      bn: "ফ্যারাডের তড়িৎচৌম্বকীয় আবেশ ও লেঞ্জের সূত্র (Faraday & Lenz)",
      en: "Faraday's Electromagnetic Induction & Induced EMF",
      icon: Gauge,
      formula: '\\mathcal{E} = -N \\frac{d\\Phi_B}{dt}',
      category: 'ELECTROMAGNETISM'
    },
    thermal_bimetal_expansion: {
      bn: 'দ্বি-ধাতব পাতের তাপীয় প্রসারণ ও থার্মোস্ট্যাট সুইচ',
      en: 'Thermal Bimetallic Expansion & Electric Thermostat',
      icon: Flame,
      formula: '\\Delta L = L_0 \\alpha \\Delta T, \\quad R = \\frac{d}{(\\alpha_2 - \\alpha_1)\\Delta T}',
      category: 'THERMAL PHYSICS'
    },
    gas_laws_thermo: {
      bn: 'আদর্শ গ্যাস সূত্র ও তাপগতিবিদ্যা পিস্টন (PV = nRT)',
      en: 'Ideal Gas Law & Thermodynamic Piston Dynamics',
      icon: Flame,
      formula: 'PV = nRT, \\quad P \\propto \\frac{T}{V}',
      category: 'THERMODYNAMICS'
    },
    nuclear_rutherford_scattering: {
      bn: 'রাদারফোর্ডের পরমাণু মডেল ও আলফা-কণা বিচ্ছুরণ',
      en: 'Rutherford Alpha Particle Scattering Trajectory',
      icon: Sparkles,
      formula: 'N(t) = N_0 e^{-\\lambda t}, \\quad \\cot(\\theta/2) = \\frac{2b}{d}',
      category: 'NUCLEAR PHYSICS'
    }
  };

  const currentInfo = simTitles[activeSim] || simTitles['mechanics_friction_incline'];

  // Quick Preset Handlers for Gravity & Friction
  const setGravityPreset = (val: number, name: string) => {
    setGravity(val);
    playSound('click');
  };

  const setFrictionPreset = (val: number, name: string) => {
    setFrictionCoeff(val);
    playSound('click');
  };

  const currentParams = {
    mass,
    gravity,
    frictionCoeff,
    inclineAngle,
    launchVelocity,
    launchAngle,
    airDragCoeff,
    appliedForce,
    pendulumLength,
    pendulumAngle0,
    dampingCoeff,
    incidentAngle,
    refractiveIndex,
    prismAngle,
    focalLength,
    objectDistance,
    objectHeight,
    lensType,
    frequency1,
    wavelength1,
    amplitude1,
    phaseShift,
    sourceSpeed,
    voltage,
    resistance,
    magneticField,
    motorCurrent,
    magnetPos,
    coilTurns,
    gasTemp,
    gasVolume,
    rutherfordImpact,
    rutherfordEnergy,
  };

  return (
    <div className="my-5 rounded-2xl bg-gradient-to-b from-[#090b14] via-[#0d1224] to-[#070913] border-2 border-indigo-500/40 shadow-[0_0_35px_rgba(99,102,241,0.2)] overflow-hidden text-white font-sans max-w-full">
      {/* Header Controller Bar */}
      <div className="p-3.5 sm:p-4 bg-slate-900/90 border-b border-indigo-500/30 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-indigo-600/30 border border-indigo-400/50 flex items-center justify-center text-indigo-400 shadow-[0_0_15px_rgba(99,102,241,0.4)] shrink-0">
            <Sliders className="w-5 h-5 animate-pulse" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded-full text-[9px] font-mono font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 uppercase">
                PHYSICS SIMULATION CONTROLLER
              </span>
              <span className="hidden sm:inline-flex items-center gap-1 text-[9px] font-mono text-emerald-400">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" /> REAL-TIME ENGINE
              </span>
            </div>
            <h3 className="text-xs sm:text-sm font-display font-bold text-white truncate mt-0.5">
              {titleBn || currentInfo.bn}
            </h3>
            <p className="text-[10px] text-slate-400 font-mono truncate">
              {titleEn || currentInfo.en}
            </p>
          </div>
        </div>

        {/* Global Controls: Play/Pause/Speed/Reset/Vectors */}
        <div className="flex items-center gap-2 shrink-0 ml-auto">
          <button
            onClick={() => {
              setIsPlaying(!isPlaying);
              playSound('click');
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold font-mono flex items-center gap-1.5 transition-all shadow-md active:scale-95 ${
              isPlaying
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 hover:bg-amber-500/30'
                : 'bg-indigo-600 text-white hover:bg-indigo-500 shadow-[0_0_15px_rgba(99,102,241,0.5)]'
            }`}
            title={isPlaying ? 'Pause Simulation' : 'Run Simulation'}
          >
            {isPlaying ? <><Pause className="w-3.5 h-3.5" /> PAUSE</> : <><Play className="w-3.5 h-3.5" /> RUN</>}
          </button>

          <button
            onClick={() => {
              setSimSpeed((s) => (s === 1 ? 2 : s === 2 ? 0.5 : 1));
              playSound('click');
            }}
            className="px-2.5 py-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-300 border border-slate-700 text-xs font-mono font-bold"
            title="Toggle Simulation Speed"
          >
            {simSpeed}x
          </button>

          <button
            onClick={() => setShowVectors(!showVectors)}
            className={`px-2.5 py-1.5 rounded-lg border text-xs font-mono font-bold transition-all ${
              showVectors 
                ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40' 
                : 'bg-slate-800/80 text-slate-400 border-slate-700'
            }`}
            title="Toggle Force & Velocity Vectors"
          >
            VECTORS
          </button>

          <button
            onClick={handleReset}
            className="p-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-300 border border-slate-700"
            title="Reset Simulation Parameters"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Simulation Selector Ribbon */}
      <div className="px-3 py-2 bg-slate-950/70 border-b border-white/5 flex items-center gap-1.5 overflow-x-auto scrollbar-thin">
        {(Object.keys(simTitles) as PhysicsSimType[]).map((key) => {
          const item = simTitles[key];
          const Icon = item.icon;
          const isSelected = activeSim === key;
          return (
            <button
              key={key}
              onClick={() => {
                setActiveSim(key);
                playSound('click');
              }}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-medium whitespace-nowrap flex items-center gap-1.5 transition-all shrink-0 ${
                isSelected
                  ? 'bg-indigo-600/40 text-indigo-200 border border-indigo-400/60 shadow-[0_0_10px_rgba(99,102,241,0.3)] font-bold'
                  : 'bg-white/5 text-slate-400 hover:bg-white/10 hover:text-slate-200 border border-white/5'
              }`}
            >
              <Icon className="w-3 h-3" />
              <span>{item.bn.split(' ')[0]} {item.bn.split(' ')[1] || ''}</span>
            </button>
          );
        })}
      </div>

      {/* Main Interactive Stage & Educational Control-Diagram Workflow */}
      <div className="p-3 sm:p-5 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left: Dynamic Visual Canvas Stage & Live Simulation Control Diagram (7 cols on lg) */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <div className="bg-[#050711] rounded-xl border border-slate-800 relative overflow-hidden flex flex-col items-center justify-center min-h-[300px] p-2 shadow-inner">
            
            {/* Active Sim Canvas Renderer */}
            {activeSim === 'mechanics_friction_incline' && (
              <InclinedPlaneFrictionCanvas
                mass={mass}
                gravity={gravity}
                friction={frictionCoeff}
                angle={inclineAngle}
                time={time}
                showVectors={showVectors}
              />
            )}

            {activeSim === 'projectile_motion' && (
              <ProjectileMotionCanvas
                v0={launchVelocity}
                theta={launchAngle}
                g={gravity}
                m={mass}
                k={airDragCoeff}
                time={time}
                showVectors={showVectors}
              />
            )}

            {activeSim === 'newtons_laws_friction' && (
              <NewtonsLawFrictionCanvas
                force={appliedForce}
                mass={mass}
                gravity={gravity}
                friction={frictionCoeff}
                time={time}
                showVectors={showVectors}
              />
            )}

            {activeSim === 'pendulum_gravity_damping' && (
              <PendulumGravityDampingCanvas
                mass={mass}
                g={gravity}
                length={pendulumLength}
                theta0={pendulumAngle0}
                damping={dampingCoeff}
                time={time}
                showVectors={showVectors}
              />
            )}

            {activeSim === 'optics_refraction_tir' && (
              <OpticsRefractionTIRCanvas
                angle={incidentAngle}
                mu={refractiveIndex}
                time={time}
              />
            )}

            {activeSim === 'optics_prism_dispersion' && (
              <PrismDispersionCanvas
                angle={incidentAngle}
                prismAngle={prismAngle}
                mu={refractiveIndex}
                time={time}
              />
            )}

            {activeSim === 'lens_ray_optics' && (
              <LensRayOpticsCanvas
                f={focalLength}
                u={objectDistance}
                h={objectHeight}
                lensType={lensType}
              />
            )}

            {activeSim === 'wave_superposition' && (
              <WaveSuperpositionCanvas
                f1={frequency1}
                lambda1={wavelength1}
                a1={amplitude1}
                phase={phaseShift}
                time={time}
              />
            )}

            {activeSim === 'doppler_effect' && (
              <DopplerEffectCanvas
                sourceSpeed={sourceSpeed}
                time={time}
              />
            )}

            {activeSim === 'circuits_ohms_law' && (
              <CircuitsOhmsLawCanvas
                v={voltage}
                r={resistance}
                time={time}
              />
            )}

            {activeSim === 'motor_lorentz_force' && (
              <MotorLorentzForceCanvas
                b={magneticField}
                i={motorCurrent}
                time={time}
              />
            )}

            {activeSim === 'faradays_induction' && (
              <FaradaysInductionCanvas
                pos={magnetPos}
                turns={coilTurns}
                time={time}
              />
            )}

            {activeSim === 'thermal_bimetal_expansion' && (
              <BimetalThermalExpansionCanvas
                temp={gasTemp}
                time={time}
              />
            )}

            {activeSim === 'gas_laws_thermo' && (
              <GasLawsThermoCanvas
                temp={gasTemp}
                vol={gasVolume}
                time={time}
              />
            )}

            {activeSim === 'nuclear_rutherford_scattering' && (
              <RutherfordScatteringCanvas
                impact={rutherfordImpact}
                energy={rutherfordEnergy}
                time={time}
              />
            )}

            {/* Mathematical Status Strip */}
            <div className="w-full mt-2 pt-2 border-t border-slate-800/80 flex flex-wrap items-center justify-between text-[10px] font-mono text-slate-400 px-2 gap-2">
              <span className="px-1.5 py-0.5 rounded bg-white/5 border border-white/10 text-indigo-300 font-bold">
                CATEGORY: {currentInfo.category}
              </span>
              <span className="text-amber-300 font-bold tracking-wider">{currentInfo.formula}</span>
            </div>
          </div>

          {/* Connected Live Simulation Control Diagram */}
          <SimulationControlDiagram
            activeSim={activeSim}
            params={currentParams}
            time={time}
          />
        </div>

        {/* Right: Real-time Control Sliders & Dynamic Parameter Dashboard (5 cols on lg) */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          {/* 1. Inclined Plane Mechanics Sliders */}
          {activeSim === 'mechanics_friction_incline' && (
            <ParameterGroup
              title="নতি তল ও ঘর্ষণ বল নিয়ন্ত্রণ"
              subtitle="Inclined Plane & Friction Dynamics"
              icon={Sliders}
              badge="LIVE LINKED"
              onReset={() => {
                setInclineAngle(30);
                setMass(5);
                setFrictionCoeff(0.25);
                setGravity(9.8);
              }}
            >
              <ParameterSlider
                label="নতি কোণ"
                symbol="θ"
                subLabel="তলের অনুভূমিক নতি কোণ (Incline Angle)"
                value={inclineAngle}
                min={0}
                max={75}
                step={1}
                unit="°"
                colorScheme="indigo"
                onChange={setInclineAngle}
                presets={[
                  { label: 'সমতল (0°)', value: 0 },
                  { label: '30°', value: 30 },
                  { label: '45°', value: 45 },
                  { label: 'খাড়া (60°)', value: 60 },
                  { label: 'চরম (75°)', value: 75 },
                ]}
              />

              <ParameterSlider
                label="বস্তুর ভর"
                symbol="m"
                subLabel="ব্লকের ভর (Mass of the Block)"
                value={mass}
                min={0.5}
                max={50}
                step={0.5}
                unit="kg"
                colorScheme="amber"
                icon={Scale}
                onChange={setMass}
                presets={[
                  { label: '1 kg', value: 1 },
                  { label: '5 kg', value: 5 },
                  { label: '20 kg', value: 20 },
                  { label: '50 kg', value: 50 },
                ]}
              />

              <ParameterSlider
                label="ঘর্ষণ গুণাঙ্ক"
                symbol="μ"
                subLabel="তলের ঘর্ষণ সহগ (Coefficient of Friction)"
                value={frictionCoeff}
                min={0.0}
                max={1.2}
                step={0.05}
                colorScheme="rose"
                icon={Layers}
                onChange={setFrictionCoeff}
                presets={[
                  { label: 'বরফ', value: 0.04, sub: '0.04' },
                  { label: 'কাঠ', value: 0.30, sub: '0.30' },
                  { label: 'রাবার', value: 0.70, sub: '0.70' },
                  { label: 'মসৃণ', value: 0.00, sub: '0.00' },
                ]}
              />

              <ParameterSlider
                label="অভিকর্ষজ ত্বরণ"
                symbol="g"
                subLabel="গ্রহের মহাকর্ষীয় ক্ষেত্র (Gravitational Field)"
                value={gravity}
                min={0}
                max={25}
                step={0.1}
                unit="m/s²"
                colorScheme="emerald"
                icon={ArrowDownCircle}
                onChange={setGravity}
                presets={[
                  { label: 'পৃথিবী', value: 9.8, sub: '9.8' },
                  { label: 'চাঁদ', value: 1.62, sub: '1.6' },
                  { label: 'মঙ্গল', value: 3.72, sub: '3.7' },
                  { label: 'বৃহস্পতি', value: 24.8, sub: '24.8' },
                ]}
              />

              <ParameterToggle
                label="ভেক্টর ও বল তীরচিহ্ন প্রদর্শন"
                subLabel="Normal Force, Friction & Gravity vectors"
                checked={showVectors}
                onChange={setShowVectors}
                colorScheme="sky"
                badgeText="VECTOR HUD"
              />
            </ParameterGroup>
          )}

          {/* 2. Projectile Motion Sliders */}
          {activeSim === 'projectile_motion' && (
            <ParameterGroup
              title="প্রক্ষেপক গতি ও পাল্লা প্যারামিটার"
              subtitle="Projectile Motion & Trajectory"
              icon={ArrowUpRight}
              badge="TRAJECTORY"
              onReset={() => {
                setLaunchVelocity(35);
                setLaunchAngle(45);
                setMass(2);
                setAirDragCoeff(0.02);
                setGravity(9.8);
              }}
            >
              <ParameterSlider
                label="নিক্ষেপ বেগ"
                symbol="v₀"
                subLabel="প্রক্ষেপক প্রাথমিক বেগ (Launch Velocity)"
                value={launchVelocity}
                min={10}
                max={100}
                step={1}
                unit="m/s"
                colorScheme="indigo"
                icon={ArrowUpRight}
                onChange={setLaunchVelocity}
                presets={[
                  { label: '20 m/s', value: 20 },
                  { label: '35 m/s', value: 35 },
                  { label: '60 m/s', value: 60 },
                  { label: '100 m/s', value: 100 },
                ]}
              />

              <ParameterSlider
                label="প্রক্ষেপ কোণ"
                symbol="θ"
                subLabel="অনুভূমিকের সাথে কোণ (Launch Angle)"
                value={launchAngle}
                min={10}
                max={85}
                step={1}
                unit="°"
                colorScheme="purple"
                onChange={setLaunchAngle}
                presets={[
                  { label: '30°', value: 30 },
                  { label: '45° (R_max)', value: 45 },
                  { label: '60°', value: 60 },
                  { label: '75°', value: 75 },
                ]}
              />

              <ParameterSlider
                label="বস্তুর ভর"
                symbol="m"
                subLabel="প্রক্ষেপকের ভর (Projectile Mass)"
                value={mass}
                min={0.5}
                max={30}
                step={0.5}
                unit="kg"
                colorScheme="amber"
                icon={Scale}
                onChange={setMass}
                presets={[
                  { label: '1 kg', value: 1 },
                  { label: '2 kg', value: 2 },
                  { label: '10 kg', value: 10 },
                  { label: '30 kg', value: 30 },
                ]}
              />

              <ParameterSlider
                label="বায়ু ঘর্ষণ / বাধা গুণাঙ্ক"
                symbol="k"
                subLabel="বাতাসের সান্দ্র প্রতিরোধ (Air Drag)"
                value={airDragCoeff}
                min={0}
                max={0.3}
                step={0.01}
                colorScheme="rose"
                icon={Wind}
                onChange={setAirDragCoeff}
                presets={[
                  { label: 'শূন্য মাধ্যম (0.0)', value: 0.0 },
                  { label: 'স্বাভাবিক বায়ু (0.02)', value: 0.02 },
                  { label: 'প্রচণ্ড বাধা (0.15)', value: 0.15 },
                ]}
              />

              <ParameterSlider
                label="অভিকর্ষজ ত্বরণ"
                symbol="g"
                subLabel="মহাকর্ষীয় ত্বরণ (Gravity)"
                value={gravity}
                min={1}
                max={25}
                step={0.1}
                unit="m/s²"
                colorScheme="emerald"
                icon={ArrowDownCircle}
                onChange={setGravity}
                presets={[
                  { label: 'পৃথিবী (9.8)', value: 9.8 },
                  { label: 'চাঁদ (1.62)', value: 1.62 },
                  { label: 'মঙ্গল (3.72)', value: 3.72 },
                ]}
              />

              <ParameterToggle
                label="বেগ ভেক্টর ও গতিপথ প্রদর্শন"
                subLabel="Velocity component vectors & trajectory path"
                checked={showVectors}
                onChange={setShowVectors}
                colorScheme="sky"
                badgeText="VECTORS"
              />
            </ParameterGroup>
          )}

          {/* 3. Newton's 2nd Law Sliders */}
          {activeSim === 'newtons_laws_friction' && (
            <ParameterGroup
              title="নিউটনের ২য় সূত্র ও ঘর্ষণ গতিবিদ্যা"
              subtitle="Newton's Second Law (F = ma)"
              icon={Sliders}
              badge="DYNAMICS"
              onReset={() => {
                setAppliedForce(30);
                setMass(5);
                setFrictionCoeff(0.3);
                setGravity(9.8);
              }}
            >
              <ParameterSlider
                label="প্রযুক্ত বল"
                symbol="F"
                subLabel="বাহ্যিক বল প্রয়োগ (Applied Force)"
                value={appliedForce}
                min={0}
                max={100}
                step={1}
                unit="N"
                colorScheme="indigo"
                onChange={setAppliedForce}
                presets={[
                  { label: '10 N', value: 10 },
                  { label: '30 N', value: 30 },
                  { label: '60 N', value: 60 },
                  { label: '100 N', value: 100 },
                ]}
              />

              <ParameterSlider
                label="বস্তুর ভর"
                symbol="m"
                subLabel="জড়তার পরিমাপ (Mass of the Body)"
                value={mass}
                min={1}
                max={50}
                step={1}
                unit="kg"
                colorScheme="amber"
                icon={Scale}
                onChange={setMass}
                presets={[
                  { label: '2 kg', value: 2 },
                  { label: '5 kg', value: 5 },
                  { label: '15 kg', value: 15 },
                  { label: '50 kg', value: 50 },
                ]}
              />

              <ParameterSlider
                label="ঘর্ষণ গুণাঙ্ক"
                symbol="μ_k"
                subLabel="পৃষ্ঠের ঘর্ষণ গুণাঙ্ক (Coefficient of Friction)"
                value={frictionCoeff}
                min={0}
                max={1}
                step={0.05}
                colorScheme="rose"
                icon={Layers}
                onChange={setFrictionCoeff}
                presets={[
                  { label: 'পিচ্ছিল (0.05)', value: 0.05 },
                  { label: 'স্বাভাবিক (0.30)', value: 0.30 },
                  { label: 'উচ্চ ঘর্ষণ (0.70)', value: 0.70 },
                ]}
              />

              <ParameterSlider
                label="অভিকর্ষজ ত্বরণ"
                symbol="g"
                subLabel="অভিকর্ষজ ক্ষেত্র (Gravity)"
                value={gravity}
                min={0}
                max={25}
                step={0.5}
                unit="m/s²"
                colorScheme="emerald"
                icon={ArrowDownCircle}
                onChange={setGravity}
                presets={[
                  { label: 'চাঁদ (1.62)', value: 1.62 },
                  { label: 'পৃথিবী (9.8)', value: 9.8 },
                  { label: 'বৃহস্পতি (24.8)', value: 24.8 },
                ]}
              />

              <ParameterToggle
                label="বল ভেক্টর ও ডায়াগ্রাম লেবেল"
                subLabel="F_net, Normal & Friction vectors"
                checked={showVectors}
                onChange={setShowVectors}
                colorScheme="sky"
              />
            </ParameterGroup>
          )}

          {/* 4. Damped Pendulum Sliders */}
          {activeSim === 'pendulum_gravity_damping' && (
            <ParameterGroup
              title="সরল দোলক ও ড্যাম্পিং কম্পন"
              subtitle="Simple Pendulum & Damped Oscillation"
              icon={Activity}
              badge="OSCILLATION"
              onReset={() => {
                setPendulumLength(2.0);
                setPendulumAngle0(30);
                setMass(2);
                setDampingCoeff(0.04);
                setGravity(9.8);
              }}
            >
              <ParameterSlider
                label="দোলকের দৈর্ঘ্য"
                symbol="L"
                subLabel="সূতার কার্যকর দৈর্ঘ্য (Pendulum String Length)"
                value={pendulumLength}
                min={0.5}
                max={5.0}
                step={0.1}
                unit="m"
                colorScheme="indigo"
                onChange={setPendulumLength}
                presets={[
                  { label: '0.5 m', value: 0.5 },
                  { label: '1.0 m', value: 1.0 },
                  { label: '2.0 m', value: 2.0 },
                  { label: '4.0 m', value: 4.0 },
                ]}
              />

              <ParameterSlider
                label="প্রাথমিক কৌণিক বিস্তার"
                symbol="θ₀"
                subLabel="প্রাথমিক কোণ (Initial Angular Amplitude)"
                value={pendulumAngle0}
                min={5}
                max={60}
                step={1}
                unit="°"
                colorScheme="purple"
                onChange={setPendulumAngle0}
                presets={[
                  { label: 'সরল দোলন (10°)', value: 10 },
                  { label: '30°', value: 30 },
                  { label: '45°', value: 45 },
                  { label: '60°', value: 60 },
                ]}
              />

              <ParameterSlider
                label="ববের ভর"
                symbol="m"
                subLabel="দোলক ববের ভর (Pendulum Bob Mass)"
                value={mass}
                min={0.5}
                max={20}
                step={0.5}
                unit="kg"
                colorScheme="amber"
                icon={Scale}
                onChange={setMass}
                presets={[
                  { label: '1 kg', value: 1 },
                  { label: '2 kg', value: 2 },
                  { label: '5 kg', value: 5 },
                  { label: '15 kg', value: 15 },
                ]}
              />

              <ParameterSlider
                label="ড্যাম্পিং / ঘর্ষণ বল"
                symbol="b"
                subLabel="বাতাসের সান্দ্র মন্দন সহগ (Damping Coefficient)"
                value={dampingCoeff}
                min={0}
                max={0.5}
                step={0.02}
                colorScheme="rose"
                icon={Wind}
                onChange={setDampingCoeff}
                presets={[
                  { label: 'অবিচল (0.00)', value: 0.0 },
                  { label: 'মৃদু (0.04)', value: 0.04 },
                  { label: 'তীব্র মন্দন (0.25)', value: 0.25 },
                ]}
              />

              <ParameterSlider
                label="অভিকর্ষজ ত্বরণ"
                symbol="g"
                subLabel="মহাকর্ষীয় ত্বরণ (Gravity)"
                value={gravity}
                min={1}
                max={25}
                step={0.5}
                unit="m/s²"
                colorScheme="emerald"
                icon={ArrowDownCircle}
                onChange={setGravity}
                presets={[
                  { label: 'চাঁদ (1.62)', value: 1.62 },
                  { label: 'পৃথিবী (9.8)', value: 9.8 },
                  { label: 'বৃহস্পতি (24.8)', value: 24.8 },
                ]}
              />

              <ParameterToggle
                label="গতি ভেক্টর ও স্পর্শীয় ত্বরণ প্রদর্শন"
                subLabel="Tangential acceleration & tension vectors"
                checked={showVectors}
                onChange={setShowVectors}
                colorScheme="sky"
              />
            </ParameterGroup>
          )}

          {/* 5. Optics Sliders */}
          {activeSim === 'optics_refraction_tir' && (
            <ParameterGroup
              title="আলোর প্রতিসরণ ও পূর্ণ অভ্যন্তরীণ প্রতিফলন"
              subtitle="Snell's Law & Total Internal Reflection"
              icon={Eye}
              badge="OPTICS"
              onReset={() => {
                setIncidentAngle(45);
                setRefractiveIndex(1.50);
              }}
            >
              <ParameterSlider
                label="আপতন কোণ"
                symbol="i"
                subLabel="ঘন মাধ্যম থেকে আপাতন কোণ (Angle of Incidence)"
                value={incidentAngle}
                min={0}
                max={85}
                step={1}
                unit="°"
                colorScheme="indigo"
                icon={Eye}
                onChange={setIncidentAngle}
                presets={[
                  { label: 'লঘু আপাতন (20°)', value: 20 },
                  { label: 'কাচের সংকট কোণ (41.8°)', value: 42 },
                  { label: 'পানির সংকট কোণ (48.6°)', value: 49 },
                  { label: 'TIR প্রতিফলন (65°)', value: 65 },
                ]}
              />

              <ParameterSlider
                label="ঘন মাধ্যমের প্রতিসরাঙ্ক"
                symbol="μ"
                subLabel="দ্বিতীয় মাধ্যমের প্রতিসরণ সূচক (Refractive Index)"
                value={refractiveIndex}
                min={1.1}
                max={2.42}
                step={0.01}
                colorScheme="cyan"
                icon={Sparkles}
                onChange={setRefractiveIndex}
                presets={[
                  { label: 'পানি (1.33)', value: 1.33 },
                  { label: 'কাচ (1.50)', value: 1.50 },
                  { label: 'ফ্লিন্ট কাচ (1.66)', value: 1.66 },
                  { label: 'হীরা (2.42)', value: 2.42 },
                ]}
              />
            </ParameterGroup>
          )}

          {/* 5b. Prism Dispersion Sliders */}
          {activeSim === 'optics_prism_dispersion' && (
            <ParameterGroup
              title="প্রিজমে আলোর বিচ্ছুরণ ও ন্যূনতম বিচ্যুতি"
              subtitle="Prism Apex & Angular Dispersion (δ)"
              icon={Layers}
              badge="DISPERSION"
              onReset={() => {
                setIncidentAngle(48);
                setPrismAngle(60);
                setRefractiveIndex(1.52);
              }}
            >
              <ParameterSlider
                label="আপতন কোণ"
                symbol="i₁"
                subLabel="প্রথম তলে আপাতন কোণ (Angle of Incidence)"
                value={incidentAngle}
                min={20}
                max={75}
                step={1}
                unit="°"
                colorScheme="indigo"
                icon={Eye}
                onChange={setIncidentAngle}
                presets={[
                  { label: '30°', value: 30 },
                  { label: '48° (Min Dev δ_m)', value: 48 },
                  { label: '60°', value: 60 },
                  { label: '70°', value: 70 },
                ]}
              />

              <ParameterSlider
                label="প্রিজম কোণ"
                symbol="A"
                subLabel="প্রিজমের শীর্ষ কোণ (Prism Apex Angle)"
                value={prismAngle}
                min={30}
                max={75}
                step={1}
                unit="°"
                colorScheme="amber"
                onChange={setPrismAngle}
                presets={[
                  { label: '45°', value: 45 },
                  { label: 'সমবাহু (60°)', value: 60 },
                  { label: '75°', value: 75 },
                ]}
              />

              <ParameterSlider
                label="কাচের গড় প্রতিসরাঙ্ক"
                symbol="μ_yellow"
                subLabel="প্রিজম মাধ্যমের প্রতিসরাঙ্ক (Refractive Index)"
                value={refractiveIndex}
                min={1.30}
                max={1.85}
                step={0.01}
                colorScheme="cyan"
                icon={Sparkles}
                onChange={setRefractiveIndex}
                presets={[
                  { label: 'ক্রাউন কাচ (1.52)', value: 1.52 },
                  { label: 'ফ্লিন্ট কাচ (1.66)', value: 1.66 },
                  { label: 'ঘন প্রিজম (1.80)', value: 1.80 },
                ]}
              />
            </ParameterGroup>
          )}

          {/* 6. Lens Ray Optics Sliders */}
          {activeSim === 'lens_ray_optics' && (
            <ParameterGroup
              title="লেন্স রশ্মি চিত্র ও বিম্ব গঠন"
              subtitle="Thin Lens Formula: 1/f = 1/v - 1/u"
              icon={Eye}
              badge="RAY OPTICS"
              onReset={() => {
                setLensType('convex');
                setObjectDistance(130);
                setFocalLength(70);
                setObjectHeight(45);
              }}
            >
              <ParameterSegmented
                label="লেন্স প্রকারভেদ"
                symbol="Lens Type"
                value={lensType}
                options={[
                  { label: 'উত্তল লেন্স (Convex)', value: 'convex', badge: 'অভিসারী +f' },
                  { label: 'অবতল লেন্স (Concave)', value: 'concave', badge: 'অপসারী -f' },
                ]}
                onChange={(val) => setLensType(val as 'convex' | 'concave')}
                colorScheme="indigo"
              />

              <ParameterSlider
                label="বস্তুর দূরত্ব"
                symbol="u"
                subLabel="আলোক কেন্দ্র থেকে দূরত্ব (Object Distance)"
                value={objectDistance}
                min={30}
                max={220}
                step={5}
                unit="px"
                colorScheme="indigo"
                onChange={setObjectDistance}
                presets={[
                  { label: 'u < f (50px)', value: 50 },
                  { label: 'u = f (70px)', value: 70 },
                  { label: 'f < u < 2f (100px)', value: 100 },
                  { label: 'u = 2f (140px)', value: 140 },
                  { label: 'u > 2f (190px)', value: 190 },
                ]}
              />

              <ParameterSlider
                label="ফোকাস দূরত্ব"
                symbol="f"
                subLabel="লেন্সের প্রধান ফোকাস দূরত্ব (Focal Length)"
                value={focalLength}
                min={40}
                max={120}
                step={5}
                unit="px"
                colorScheme="purple"
                icon={Eye}
                onChange={setFocalLength}
                presets={[
                  { label: '50 px', value: 50 },
                  { label: '70 px', value: 70 },
                  { label: '100 px', value: 100 },
                ]}
              />

              <ParameterSlider
                label="বস্তুর উচ্চতা"
                symbol="h"
                subLabel="লক্ষ্যবস্তুর উচ্চতা (Object Height)"
                value={objectHeight}
                min={20}
                max={90}
                step={5}
                unit="px"
                colorScheme="amber"
                icon={Scale}
                onChange={setObjectHeight}
                presets={[
                  { label: '30 px', value: 30 },
                  { label: '45 px', value: 45 },
                  { label: '70 px', value: 70 },
                ]}
              />
            </ParameterGroup>
          )}

          {/* 7. Wave Superposition Sliders */}
          {activeSim === 'wave_superposition' && (
            <ParameterGroup
              title="তরঙ্গ উপরিপাতন ও ব্যতিচার"
              subtitle="Constructive & Destructive Interference"
              icon={Waves}
              badge="INTERFERENCE"
              onReset={() => {
                setPhaseShift(0);
                setAmplitude1(30);
                setFrequency1(1.2);
                setWavelength1(80);
              }}
            >
              <ParameterSlider
                label="দশা পার্থক্য"
                symbol="φ"
                subLabel="দুই তরঙ্গের মধ্যকার দশা কোণ (Phase Difference)"
                value={phaseShift}
                min={0}
                max={360}
                step={15}
                unit="°"
                colorScheme="indigo"
                icon={Waves}
                onChange={setPhaseShift}
                presets={[
                  { label: 'গঠনমূলক (0°)', value: 0 },
                  { label: '90°', value: 90 },
                  { label: 'ধ্বংসাত্মক (180°)', value: 180 },
                  { label: '270°', value: 270 },
                  { label: 'সমদশা (360°)', value: 360 },
                ]}
              />

              <ParameterSlider
                label="তরঙ্গ বিস্তার"
                symbol="A"
                subLabel="তরঙ্গের শীর্ষ বিস্তার (Wave Amplitude)"
                value={amplitude1}
                min={10}
                max={50}
                step={2}
                unit="px"
                colorScheme="purple"
                icon={Activity}
                onChange={setAmplitude1}
                presets={[
                  { label: '15 px', value: 15 },
                  { label: '30 px', value: 30 },
                  { label: '45 px', value: 45 },
                ]}
              />

              <ParameterSlider
                label="কম্পাঙ্ক"
                symbol="f"
                subLabel="তরঙ্গের ফ্রিকোয়েন্সি (Frequency)"
                value={frequency1}
                min={0.5}
                max={3.0}
                step={0.1}
                unit="Hz"
                colorScheme="cyan"
                icon={Radio}
                onChange={setFrequency1}
                presets={[
                  { label: '0.8 Hz', value: 0.8 },
                  { label: '1.2 Hz', value: 1.2 },
                  { label: '2.0 Hz', value: 2.0 },
                ]}
              />

              <ParameterSlider
                label="তরঙ্গদৈর্ঘ্য"
                symbol="λ"
                subLabel="স্থানিক তরঙ্গদৈর্ঘ্য (Wavelength)"
                value={wavelength1}
                min={40}
                max={160}
                step={5}
                unit="px"
                colorScheme="emerald"
                icon={Waves}
                onChange={setWavelength1}
                presets={[
                  { label: '60 px', value: 60 },
                  { label: '80 px', value: 80 },
                  { label: '120 px', value: 120 },
                ]}
              />
            </ParameterGroup>
          )}

          {/* 8. Doppler Effect Sliders */}
          {activeSim === 'doppler_effect' && (
            <ParameterGroup
              title="ডপলার প্রভাব ও কম্পাঙ্ক পরিবর্তন"
              subtitle="Doppler Frequency Shift: f' = f * v / (v ∓ v_s)"
              icon={Activity}
              badge="DOPPLER"
              onReset={() => {
                setSourceSpeed(40);
              }}
            >
              <ParameterSlider
                label="উৎস বেগ"
                symbol="v_s"
                subLabel="শব্দ তরঙ্গের বেগের শতকরা হার (Source Velocity / Sound Speed)"
                value={sourceSpeed}
                min={0}
                max={90}
                step={5}
                unit="%"
                colorScheme="indigo"
                icon={Activity}
                onChange={setSourceSpeed}
                presets={[
                  { label: 'স্থির উৎস (0%)', value: 0 },
                  { label: 'ধীর গতি (25%)', value: 25 },
                  { label: 'মাঝারি (50%)', value: 50 },
                  { label: 'উচ্চ ডপলার (80%)', value: 80 },
                ]}
              />
            </ParameterGroup>
          )}

          {/* 9. Ohm's Law Sliders */}
          {activeSim === 'circuits_ohms_law' && (
            <ParameterGroup
              title="ওহমের সূত্র ও ডিসি বর্তনী অ্যানিমেশন"
              subtitle="Ohm's Law: V = IR, Joule Heating P = VI"
              icon={Zap}
              badge="CIRCUITS"
              onReset={() => {
                setVoltage(12);
                setResistance(4);
              }}
            >
              <ParameterSlider
                label="ভোল্টেজ"
                symbol="V"
                subLabel="উৎস বিভব পার্থক্য (DC Source Voltage)"
                value={voltage}
                min={1}
                max={24}
                step={1}
                unit="V"
                colorScheme="amber"
                icon={Zap}
                onChange={setVoltage}
                presets={[
                  { label: '3V (পেন্সিল ব্যাটারি)', value: 3 },
                  { label: '6V', value: 6 },
                  { label: '12V (গাড়ির ব্যাটারি)', value: 12 },
                  { label: '24V (পাওয়ার সাপ্লাই)', value: 24 },
                ]}
              />

              <ParameterSlider
                label="রোধ"
                symbol="R"
                subLabel="বর্তনী লোড রোধ (Circuit Resistance)"
                value={resistance}
                min={1}
                max={20}
                step={1}
                unit="Ω"
                colorScheme="rose"
                icon={Layers}
                onChange={setResistance}
                presets={[
                  { label: '2 Ω (উচ্চ কারেন্ট)', value: 2 },
                  { label: '4 Ω', value: 4 },
                  { label: '8 Ω', value: 8 },
                  { label: '16 Ω (কম কারেন্ট)', value: 16 },
                ]}
              />
            </ParameterGroup>
          )}

          {/* 9b. Motor & Lorentz Force Sliders */}
          {activeSim === 'motor_lorentz_force' && (
            <ParameterGroup
              title="ডিসি মোটর ও লরেন্টজ বল গতিবিদ্যা"
              subtitle="Fleming's Left Hand Rule & Motor Torque"
              icon={RotateCcw}
              badge="LORENTZ"
              onReset={() => {
                setMagneticField(1.5);
                setMotorCurrent(5.0);
              }}
            >
              <ParameterSlider
                label="চৌম্বক ক্ষেত্র প্রাবল্য"
                symbol="B"
                subLabel="স্থায়ী চুম্বক ক্ষেত্র (Magnetic Field Flux Density)"
                value={magneticField}
                min={0.2}
                max={3.0}
                step={0.1}
                unit="Tesla"
                colorScheme="cyan"
                icon={Magnet}
                onChange={setMagneticField}
                presets={[
                  { label: '0.5 T', value: 0.5 },
                  { label: '1.5 T', value: 1.5 },
                  { label: '2.5 T', value: 2.5 },
                  { label: '3.0 T', value: 3.0 },
                ]}
              />

              <ParameterSlider
                label="আর্মেচার তড়িৎপ্রবাহ"
                symbol="I"
                subLabel="কুণ্ডলী প্রবাহ মাত্রা (Armature Current)"
                value={motorCurrent}
                min={0.5}
                max={15.0}
                step={0.5}
                unit="A"
                colorScheme="amber"
                icon={Zap}
                onChange={setMotorCurrent}
                presets={[
                  { label: '1.0 A', value: 1.0 },
                  { label: '5.0 A', value: 5.0 },
                  { label: '10.0 A', value: 10.0 },
                  { label: '15.0 A', value: 15.0 },
                ]}
              />
            </ParameterGroup>
          )}

          {/* 10. Faraday's Induction Sliders */}
          {activeSim === 'faradays_induction' && (
            <ParameterGroup
              title="ফ্যারাডের তড়িৎচৌম্বকীয় আবেশ ও লেঞ্জের সূত্র"
              subtitle="Faraday's EMF: ε = -N (dΦ/dt)"
              icon={Gauge}
              badge="INDUCTION"
              onReset={() => {
                setCoilTurns(6);
                setMagnetPos(0);
              }}
            >
              <ParameterSlider
                label="কুণ্ডলীর পাকসংখ্যা"
                symbol="N"
                subLabel="সোলেনয়েড কুন্ডলীর পাক সংখ্যা (Coil Turns)"
                value={coilTurns}
                min={2}
                max={12}
                step={1}
                colorScheme="indigo"
                icon={RotateCcw}
                onChange={setCoilTurns}
                presets={[
                  { label: '3 পাক', value: 3 },
                  { label: '6 পাক', value: 6 },
                  { label: '9 পাক', value: 9 },
                  { label: '12 পাক', value: 12 },
                ]}
              />

              <ParameterSlider
                label="চুম্বকের অবস্থান"
                symbol="x_pos"
                subLabel="কুণ্ডলীর সাপেক্ষে চুম্বকের সরণ (Magnet Position)"
                value={magnetPos}
                min={-100}
                max={100}
                step={5}
                unit="mm"
                colorScheme="cyan"
                icon={Magnet}
                onChange={setMagnetPos}
                presets={[
                  { label: 'বামে (-70mm)', value: -70 },
                  { label: 'কেন্দ্রে (0mm)', value: 0 },
                  { label: 'ডানে (+70mm)', value: 70 },
                ]}
              />
            </ParameterGroup>
          )}

          {/* 10b. Thermal Bimetal Expansion Sliders */}
          {activeSim === 'thermal_bimetal_expansion' && (
            <ParameterGroup
              title="দ্বি-ধাতব পাতের তাপীয় প্রসারণ ও থার্মোস্ট্যাট সুইচ"
              subtitle="Differential Thermal Expansion (ΔL = L₀ α ΔT)"
              icon={Thermometer}
              badge="THERMAL"
              onReset={() => {
                setGasTemp(350);
              }}
            >
              <ParameterSlider
                label="তাপমাত্রা"
                symbol="T"
                subLabel="সিস্টেম তাপমাত্রা (Temperature in Kelvin / Celsius)"
                value={gasTemp}
                min={273}
                max={650}
                step={5}
                unit="K"
                colorScheme="rose"
                icon={Thermometer}
                onChange={setGasTemp}
                presets={[
                  { label: '0°C (273K)', value: 273 },
                  { label: '25°C কক্ষ (298K)', value: 298 },
                  { label: '77°C সুইচ (350K)', value: 350 },
                  { label: '150°C (423K)', value: 423 },
                  { label: '300°C চরম (573K)', value: 573 },
                ]}
              />
            </ParameterGroup>
          )}

          {/* 11. Gas Laws Sliders */}
          {activeSim === 'gas_laws_thermo' && (
            <ParameterGroup
              title="আদর্শ গ্যাস সূত্র ও তাপগতিবিদ্যা পিস্টন"
              subtitle="Ideal Gas Law: PV = nRT, Kinetic Pressure"
              icon={Flame}
              badge="THERMODYNAMICS"
              onReset={() => {
                setGasTemp(300);
                setGasVolume(50);
              }}
            >
              <ParameterSlider
                label="গ্যাস তাপমাত্রা"
                symbol="T"
                subLabel="চেম্বারের পরম তাপমাত্রা (Absolute Temperature)"
                value={gasTemp}
                min={100}
                max={600}
                step={10}
                unit="K"
                colorScheme="rose"
                icon={Flame}
                onChange={setGasTemp}
                presets={[
                  { label: 'শীতল (150 K)', value: 150 },
                  { label: 'কক্ষ তাপমাত্রা (300 K)', value: 300 },
                  { label: 'উত্তপ্ত (450 K)', value: 450 },
                  { label: 'চরম (600 K)', value: 600 },
                ]}
              />

              <ParameterSlider
                label="পিস্টন আয়তন"
                symbol="V"
                subLabel="সিলিন্ডারের অভ্যন্তরীণ আয়তন (Cylinder Volume)"
                value={gasVolume}
                min={20}
                max={90}
                step={5}
                unit="%"
                colorScheme="indigo"
                icon={Gauge}
                onChange={setGasVolume}
                presets={[
                  { label: 'উচ্চ চাপ (25%)', value: 25 },
                  { label: 'মাঝারি (50%)', value: 50 },
                  { label: 'প্রসারিত (80%)', value: 80 },
                ]}
              />
            </ParameterGroup>
          )}

          {/* 12. Nuclear Rutherford Alpha Scattering Sliders */}
          {activeSim === 'nuclear_rutherford_scattering' && (
            <ParameterGroup
              title="রাদারফোর্ডের পরমাণু মডেল ও আলফা-কণা বিচ্ছুরণ"
              subtitle="Rutherford Scattering: cot(θ/2) = 2b / d"
              icon={Binary}
              badge="NUCLEAR"
              onReset={() => {
                setRutherfordImpact(15);
                setRutherfordEnergy(5.5);
              }}
            >
              <ParameterSlider
                label="সংঘর্ষ প্যারামিটার"
                symbol="b"
                subLabel="সোনার নিউক্লিয়াস থেকে নিকটতম দূরত্ব (Impact Parameter)"
                value={rutherfordImpact}
                min={2}
                max={60}
                step={2}
                unit="fm"
                colorScheme="amber"
                icon={Binary}
                onChange={setRutherfordImpact}
                presets={[
                  { label: 'মস্তক সংঘর্ষ (4 fm)', value: 4 },
                  { label: 'বৃহৎ কোণ (14 fm)', value: 14 },
                  { label: 'মাঝারি বিচ্যুতি (28 fm)', value: 28 },
                  { label: 'দূরবর্তী (50 fm)', value: 50 },
                ]}
              />

              <ParameterSlider
                label="আলফা কণার গতিশক্তি"
                symbol="E_α"
                subLabel="আপতিত আলফা কণার শক্তি (Alpha Kinetic Energy)"
                value={rutherfordEnergy}
                min={2.0}
                max={10.0}
                step={0.5}
                unit="MeV"
                colorScheme="emerald"
                icon={Sparkles}
                onChange={setRutherfordEnergy}
                presets={[
                  { label: '3.0 MeV', value: 3.0 },
                  { label: '5.5 MeV (স্ট্যান্ডার্ড)', value: 5.5 },
                  { label: '8.0 MeV', value: 8.0 },
                  { label: '10.0 MeV', value: 10.0 },
                ]}
              />
            </ParameterGroup>
          )}

          {/* Educational Calculation & Physical Observation Card */}
          <SimulationResultObservation
            activeSim={activeSim}
            params={currentParams}
          />
        </div>
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// 15 Dynamic SVG Simulation Control Diagrams (Connected to React State)
// -------------------------------------------------------------

function InclineControlDiagramSvg({
  mass,
  gravity,
  friction,
  angle
}: {
  mass: number;
  gravity: number;
  friction: number;
  angle: number;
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
      {/* Background Grid Accent */}
      <defs>
        <pattern id="diagGrid" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#1e293b" strokeWidth="0.6" opacity="0.6" />
        </pattern>
        <linearGradient id="rampGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1e293b" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#0f172a" stopOpacity="0.7" />
        </linearGradient>
      </defs>
      <rect width="380" height="220" fill="url(#diagGrid)" rx="8" />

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

function ProjectileControlDiagramSvg({
  v0,
  theta,
  g,
  m,
  k
}: {
  v0: number;
  theta: number;
  g: number;
  m: number;
  k: number;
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

  // Scaled coordinates for SVG viewBox 0 0 380 220
  const originX = 40;
  const originY = 185;
  const maxPlotW = 290;
  const maxPlotH = 130;

  const scaleX = maxPlotW / Math.max(1, rangeReal * 1.15);
  const scaleY = maxPlotH / Math.max(1, maxHeight * 1.25);

  // Generate trajectory path points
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
        <pattern id="projGrid" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#1e293b" strokeWidth="0.6" opacity="0.6" />
        </pattern>
      </defs>
      <rect width="380" height="220" fill="url(#projGrid)" rx="8" />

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
      {/* Component dashed lines */}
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

      {/* Launch Angle Arc θ */}
      <path
        d={`M ${originX + 28} ${originY} A 28 28 0 0 0 ${originX + 28 * Math.cos(rad)} ${originY - 28 * Math.sin(rad)}`}
        fill="none"
        stroke="#f59e0b"
        strokeWidth="1.8"
      />
      <text x={originX + 32} y={originY - 6} fill="#f59e0b" fontSize="9" fontWeight="bold" fontFamily="monospace">
        θ={theta}°
      </text>

      {/* Peak Vertex Point & Max Height Dimension */}
      <circle cx={peakX} cy={peakY} r="3.5" fill="#f43f5e" />
      <line x1={peakX} y1={peakY} x2={peakX} y2={originY} stroke="#f43f5e" strokeWidth="1" strokeDasharray="3 3" />
      <text x={peakX + 4} y={peakY + 12} fill="#f43f5e" fontSize="8" fontWeight="bold" fontFamily="monospace">
        H_max = {maxHeight.toFixed(1)}m
      </text>

      {/* Landing Point & Range Dimension */}
      <circle cx={landX} cy={originY} r="3.5" fill="#10b981" />
      <text x={landX - 25} y={originY - 8} fill="#10b981" fontSize="8.5" fontWeight="bold" fontFamily="monospace">
        R = {rangeReal.toFixed(1)}m
      </text>

      {/* Gravity Vector & Drag Info */}
      <g transform="translate(260, 30)">
        <rect width="105" height="50" rx="5" fill="#0f172a" stroke="#334155" strokeWidth="1" />
        <text x="6" y="14" fill="#94a3b8" fontSize="7.5" fontWeight="bold">PROJECTILE SPECS</text>
        <text x="6" y="26" fill="#38bdf8" fontSize="8.5" fontFamily="monospace">T_flight = {tFlight.toFixed(2)} s</text>
        <text x="6" y="37" fill="#fbbf24" fontSize="8.5" fontFamily="monospace">g = {g.toFixed(1)} m/s² | k = {k}</text>
        <text x="6" y="47" fill="#a78bfa" fontSize="8" fontFamily="monospace">m = {m} kg</text>
      </g>
    </svg>
  );
}

function NewtonsLawControlDiagramSvg({
  force,
  mass,
  gravity,
  friction
}: {
  force: number;
  mass: number;
  gravity: number;
  friction: number;
}) {
  const mg = Math.max(0.1, mass * gravity);
  const normalForce = mg;
  const maxFriction = friction * normalForce;
  const willMove = force > maxFriction;
  const netForce = willMove ? force - maxFriction : 0;
  const acceleration = willMove ? netForce / Math.max(0.1, mass) : 0;

  const cx = 175;
  const cy = 130;
  const bw = 65;
  const bh = 45;

  return (
    <svg viewBox="0 0 380 220" className="w-full h-auto select-none">
      <defs>
        <pattern id="newtGrid" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#1e293b" strokeWidth="0.6" opacity="0.6" />
        </pattern>
      </defs>
      <rect width="380" height="220" fill="url(#newtGrid)" rx="8" />

      {/* Surface with Hatching */}
      <line x1="30" y1={cy + bh / 2} x2="350" y2={cy + bh / 2} stroke="#64748b" strokeWidth="2.5" />
      {Array.from({ length: 16 }).map((_, i) => (
        <line key={i} x1={40 + i * 19} y1={cy + bh / 2} x2={30 + i * 19} y2={cy + bh / 2 + 10} stroke="#334155" strokeWidth="1.5" />
      ))}

      {/* Mass Block */}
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

      {/* Applied Force F (Right) */}
      <VectorArrowSvg
        x1={cx + bw / 2}
        y1={cy}
        x2={cx + bw / 2 + Math.min(80, Math.max(20, force * 0.9))}
        y2={cy}
        color="#38bdf8"
        label={`F_app = ${force} N`}
        strokeWidth={2.5}
      />

      {/* Friction Force f_k (Left) */}
      <VectorArrowSvg
        x1={cx - bw / 2}
        y1={cy + 12}
        x2={cx - bw / 2 - Math.min(70, Math.max(15, maxFriction * 0.9))}
        y2={cy + 12}
        color="#c084fc"
        label={`f_k = ${maxFriction.toFixed(1)} N`}
        strokeWidth={2.2}
      />

      {/* Normal Force N (Up) */}
      <VectorArrowSvg
        x1={cx}
        y1={cy - bh / 2}
        x2={cx}
        y2={cy - bh / 2 - Math.min(60, normalForce * 0.65)}
        color="#34d399"
        label={`N = ${normalForce.toFixed(1)} N`}
        strokeWidth={2}
      />

      {/* Weight W = mg (Down) */}
      <VectorArrowSvg
        x1={cx}
        y1={cy + bh / 2}
        x2={cx}
        y2={cy + bh / 2 + Math.min(50, mg * 0.6)}
        color="#f59e0b"
        label={`W = mg = ${mg.toFixed(1)} N`}
        strokeWidth={2}
      />

      {/* Acceleration Vector a (Top Right) */}
      {willMove && (
        <VectorArrowSvg
          x1={cx}
          y1={cy - bh / 2 - 35}
          x2={cx + Math.min(70, acceleration * 8)}
          y2={cy - bh / 2 - 35}
          color="#10b981"
          label={`a = ${acceleration.toFixed(2)} m/s²`}
          strokeWidth={2.8}
        />
      )}

      {/* State Badge */}
      <g transform="translate(15, 18)">
        <rect width="135" height="42" rx="5" fill="#0f172a" stroke="#334155" strokeWidth="1" />
        <text x="8" y="14" fill="#94a3b8" fontSize="7.5" fontWeight="bold">NEWTON 2ND LAW FBD</text>
        <text x="8" y="26" fill={willMove ? '#34d399' : '#f59e0b'} fontSize="9" fontWeight="bold" fontFamily="monospace">
          {willMove ? '⚡ ACCELERATING RIGHT' : '🛑 STATIC REST'}
        </text>
        <text x="8" y="37" fill="#38bdf8" fontSize="8" fontFamily="monospace">
          F_net = {netForce.toFixed(1)} N | μ = {friction.toFixed(2)}
        </text>
      </g>
    </svg>
  );
}

function PendulumControlDiagramSvg({
  mass,
  g,
  length,
  theta0,
  damping,
  time
}: {
  mass: number;
  g: number;
  length: number;
  theta0: number;
  damping: number;
  time: number;
}) {
  const safeG = Math.max(0.1, g);
  const safeL = Math.max(0.2, length);
  const omega = Math.sqrt(safeG / safeL);
  const period = 2 * Math.PI * Math.sqrt(safeL / safeG);
  const currentAngleRad = ((theta0 * Math.PI) / 180) * Math.exp(-damping * (time % 10)) * Math.cos(omega * time);
  const currentAngleDeg = (currentAngleRad * 180) / Math.PI;

  const px = 190;
  const py = 35;
  const drawLength = 120 * (safeL / 2);

  const bobX = px + drawLength * Math.sin(currentAngleRad);
  const bobY = py + drawLength * Math.cos(currentAngleRad);
  const mg = Math.max(0.1, mass * safeG);

  return (
    <svg viewBox="0 0 380 220" className="w-full h-auto select-none">
      <defs>
        <pattern id="pendGrid" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#1e293b" strokeWidth="0.6" opacity="0.6" />
        </pattern>
      </defs>
      <rect width="380" height="220" fill="url(#pendGrid)" rx="8" />

      {/* Ceiling Stand */}
      <line x1={px - 50} y1={py} x2={px + 50} y2={py} stroke="#64748b" strokeWidth="3" />
      {Array.from({ length: 6 }).map((_, i) => (
        <line key={i} x1={px - 40 + i * 16} y1={py} x2={px - 48 + i * 16} y2={py - 8} stroke="#475569" strokeWidth="1.5" />
      ))}
      <circle cx={px} cy={py} r="4" fill="#cbd5e1" />

      {/* Vertical Dashed Reference */}
      <line x1={px} y1={py} x2={px} y2={py + drawLength + 25} stroke="#334155" strokeWidth="1.5" strokeDasharray="3 3" />

      {/* Pendulum String & Bob */}
      <line x1={px} y1={py} x2={bobX} y2={bobY} stroke="#94a3b8" strokeWidth="2" />
      <circle cx={bobX} cy={bobY} r={12 + mass * 0.4} fill="#f59e0b" stroke="#fbbf24" strokeWidth="2" />
      <text x={bobX} y={bobY + 3.5} fill="#000" fontSize="8" fontWeight="bold" textAnchor="middle" fontFamily="monospace">
        {mass}kg
      </text>

      {/* Angle Arc */}
      <path
        d={`M ${px} ${py + 35} A 35 35 0 0 ${currentAngleRad > 0 ? 1 : 0} ${px + 35 * Math.sin(currentAngleRad)} ${py + 35 * Math.cos(currentAngleRad)}`}
        fill="none"
        stroke="#38bdf8"
        strokeWidth="1.8"
      />
      <text x={px + (currentAngleRad >= 0 ? 12 : -32)} y={py + 48} fill="#38bdf8" fontSize="8.5" fontWeight="bold" fontFamily="monospace">
        θ={currentAngleDeg.toFixed(1)}°
      </text>

      {/* Force Vectors: Tension T and Weight W */}
      <VectorArrowSvg
        x1={bobX}
        y1={bobY}
        x2={bobX}
        y2={bobY + Math.min(45, mg * 0.6)}
        color="#f59e0b"
        label="W=mg"
        strokeWidth={2}
      />
      <VectorArrowSvg
        x1={bobX}
        y1={bobY}
        x2={bobX - 35 * Math.sin(currentAngleRad)}
        y2={bobY - 35 * Math.cos(currentAngleRad)}
        color="#38bdf8"
        label="T"
        strokeWidth={2}
      />

      {/* Specs Panel */}
      <g transform="translate(15, 140)">
        <rect width="130" height="58" rx="5" fill="#0f172a" stroke="#334155" strokeWidth="1" />
        <text x="8" y="14" fill="#94a3b8" fontSize="7.5" fontWeight="bold">DAMPED OSCILLATOR</text>
        <text x="8" y="27" fill="#10b981" fontSize="9" fontWeight="bold" fontFamily="monospace">
          T = {period.toFixed(2)} s (f = {(1 / period).toFixed(2)} Hz)
        </text>
        <text x="8" y="39" fill="#38bdf8" fontSize="8" fontFamily="monospace">
          L = {length} m | θ₀ = {theta0}°
        </text>
        <text x="8" y="50" fill="#f43f5e" fontSize="8" fontFamily="monospace">
          Damping γ = {damping}
        </text>
      </g>
    </svg>
  );
}

function OpticsRefractionTIRControlDiagramSvg({
  angle,
  mu
}: {
  angle: number;
  mu: number;
}) {
  const iRad = (angle * Math.PI) / 180;
  const safeMu = Math.max(1.01, mu);
  const criticalRad = Math.asin(1 / safeMu);
  const criticalDeg = (criticalRad * 180) / Math.PI;
  const isTIR = angle >= criticalDeg;

  const rRad = isTIR ? iRad : Math.asin(Math.min(0.9999, safeMu * Math.sin(iRad)));
  const rDeg = (rRad * 180) / Math.PI;

  const cx = 190;
  const cy = 110;
  const rayLen = 95;

  const incX = cx - rayLen * Math.sin(iRad);
  const incY = cy + rayLen * Math.cos(iRad);

  const outX = isTIR ? cx + rayLen * Math.sin(iRad) : cx + rayLen * Math.sin(rRad);
  const outY = isTIR ? cy + rayLen * Math.cos(iRad) : cy - rayLen * Math.cos(rRad);

  return (
    <svg viewBox="0 0 380 220" className="w-full h-auto select-none">
      <defs>
        <pattern id="optGrid" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#1e293b" strokeWidth="0.6" opacity="0.6" />
        </pattern>
        <linearGradient id="denseMediumGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0284c7" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#0369a1" stopOpacity="0.1" />
        </linearGradient>
      </defs>
      <rect width="380" height="220" fill="url(#optGrid)" rx="8" />

      {/* Denser Medium Fill (Bottom) */}
      <rect x="0" y={cy} width="380" height={220 - cy} fill="url(#denseMediumGrad)" />

      {/* Boundary & Medium Labels */}
      <line x1="20" y1={cy} x2="360" y2={cy} stroke="#38bdf8" strokeWidth="2" />
      <text x="30" y={cy - 12} fill="#94a3b8" fontSize="8.5" fontWeight="bold" fontFamily="monospace">
        লঘু মাধ্যম: বায়ু (Air, n₁ = 1.00)
      </text>
      <text x="30" y={cy + 20} fill="#38bdf8" fontSize="8.5" fontWeight="bold" fontFamily="monospace">
        ঘন মাধ্যম: কাচ/পানি (Medium, n₂ = {mu.toFixed(2)})
      </text>

      {/* Normal Line (Vertical Dashed) */}
      <line x1={cx} y1="20" x2={cx} y2="200" stroke="#cbd5e1" strokeWidth="1.5" strokeDasharray="4 3" />
      <text x={cx + 5} y="32" fill="#cbd5e1" fontSize="7.5" fontFamily="monospace">অভিলম্ব (Normal)</text>

      {/* Critical Angle Reference Cone */}
      <line
        x1={cx}
        y1={cy}
        x2={cx - rayLen * Math.sin(criticalRad)}
        y2={cy + rayLen * Math.cos(criticalRad)}
        stroke="#f59e0b"
        strokeWidth="1"
        strokeDasharray="2 2"
        opacity="0.6"
      />
      <text x={cx - rayLen * Math.sin(criticalRad) - 10} y={cy + rayLen * Math.cos(criticalRad) + 12} fill="#f59e0b" fontSize="7.5" fontFamily="monospace">
        θ_c = {criticalDeg.toFixed(1)}°
      </text>

      {/* Incident Ray (From Dense Medium) */}
      <VectorArrowSvg
        x1={incX}
        y1={incY}
        x2={cx}
        y2={cy}
        color="#ffffff"
        label={`i = ${angle}°`}
        strokeWidth={2.5}
      />

      {/* Refracted or Reflected Ray */}
      <VectorArrowSvg
        x1={cx}
        y1={cy}
        x2={outX}
        y2={outY}
        color={isTIR ? '#f59e0b' : '#34d399'}
        label={isTIR ? `TIR r = ${angle}°` : `r = ${rDeg.toFixed(1)}°`}
        strokeWidth={2.8}
      />

      {/* Incident Angle Arc */}
      <path
        d={`M ${cx} ${cy + 30} A 30 30 0 0 1 ${cx - 30 * Math.sin(iRad)} ${cy + 30 * Math.cos(iRad)}`}
        fill="none"
        stroke="#38bdf8"
        strokeWidth="1.8"
      />

      {/* Status Panel */}
      <g transform="translate(240, 20)">
        <rect width="125" height="52" rx="5" fill="#0f172a" stroke="#334155" strokeWidth="1" />
        <text x="6" y="14" fill="#94a3b8" fontSize="7.5" fontWeight="bold">SNELL / TIR STATUS</text>
        <text x="6" y="27" fill={isTIR ? '#f59e0b' : '#34d399'} fontSize="8.5" fontWeight="bold" fontFamily="monospace">
          {isTIR ? '⚡ পূর্ণ অভ্যন্তরীণ প্রতিফলন (TIR)' : '✨ প্রতিসরণ (REFRACTION)'}
        </text>
        <text x="6" y="39" fill="#38bdf8" fontSize="8" fontFamily="monospace">
          সংকট কোণ θ_c = {criticalDeg.toFixed(1)}°
        </text>
        <text x="6" y="49" fill="#a78bfa" fontSize="8" fontFamily="monospace">
          i = {angle}° {isTIR ? '> θ_c' : '< θ_c'}
        </text>
      </g>
    </svg>
  );
}

function PrismDispersionControlDiagramSvg({
  angle,
  prismAngle,
  mu
}: {
  angle: number;
  prismAngle: number;
  mu: number;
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
        <pattern id="prismGrid" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#1e293b" strokeWidth="0.6" opacity="0.6" />
        </pattern>
        <linearGradient id="pGlassGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#818cf8" stopOpacity="0.08" />
        </linearGradient>
      </defs>
      <rect width="380" height="220" fill="url(#prismGrid)" rx="8" />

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

function LensRayOpticsControlDiagramSvg({
  f,
  u,
  h,
  lensType
}: {
  f: number;
  u: number;
  h: number;
  lensType: 'convex' | 'concave';
}) {
  const isConvex = lensType === 'convex';
  const signedF = isConvex ? f : -f;
  const signedU = -Math.max(10, u); // object in front (negative)
  
  // 1/v - 1/u = 1/f => 1/v = 1/f + 1/u => v = (f * u) / (u + f)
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
        <pattern id="lensGrid" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#1e293b" strokeWidth="0.6" opacity="0.6" />
        </pattern>
      </defs>
      <rect width="380" height="220" fill="url(#lensGrid)" rx="8" />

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

      {/* 3 Principal Rays */}
      {/* Ray 1: Parallel to Axis -> through focus F2 */}
      <line x1={objX} y1={objY} x2={cx} y2={objY} stroke="#34d399" strokeWidth="1.5" />
      <line x1={cx} y1={objY} x2={f2X} y2={cy} stroke="#34d399" strokeWidth="1.5" />
      {!isAtFocus && <line x1={f2X} y1={cy} x2={imgX} y2={imgY} stroke="#34d399" strokeWidth="1.5" strokeDasharray={signedV < 0 ? '3 3' : undefined} />}

      {/* Ray 2: Straight through Optical Center O */}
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

      {/* Lens Calculation Card */}
      <g transform="translate(15, 145)">
        <rect width="145" height="58" rx="5" fill="#0f172a" stroke="#334155" strokeWidth="1" />
        <text x="8" y="14" fill="#94a3b8" fontSize="7.5" fontWeight="bold">LENS FORMULA (1/v - 1/u = 1/f)</text>
        <text x="8" y="27" fill={isReal ? '#f43f5e' : '#c084fc'} fontSize="9" fontWeight="bold" fontFamily="monospace">
          {isAtFocus ? 'অসীমে প্রতিবিম্ব (Image at ∞)' : isReal ? 'বাস্তব ও অবশীর্ষ (Real & Inverted)' : 'অসৎ ও সমশীর্ষ (Virtual & Upright)'}
        </text>
        <text x="8" y="39" fill="#38bdf8" fontSize="8" fontFamily="monospace">
          বিবর্ধন m = {isAtFocus ? '∞' : magnification.toFixed(2)}x
        </text>
        <text x="8" y="50" fill="#f59e0b" fontSize="8" fontFamily="monospace">
          f = {f} px | u = {u} px | v = {isAtFocus ? '∞' : signedV.toFixed(1)} px
        </text>
      </g>
    </svg>
  );
}

function WaveSuperpositionControlDiagramSvg({
  f1,
  lambda1,
  a1,
  phase
}: {
  f1: number;
  lambda1: number;
  a1: number;
  phase: number;
}) {
  const pRad = (phase * Math.PI) / 180;
  const resAmplitude = 2 * a1 * Math.abs(Math.cos(pRad / 2));
  const isConstructive = Math.abs(phase % 360) < 30 || Math.abs(phase % 360) > 330;
  const isDestructive = Math.abs((phase % 360) - 180) < 30;

  const cx = 30;
  const cy = 110;
  const totalW = 320;
  const k = (2 * Math.PI) / Math.max(20, lambda1);

  // Wave paths
  const pts = 60;
  const wave1D = Array.from({ length: pts }).map((_, i) => {
    const x = (i / pts) * totalW;
    const y = cy - a1 * 0.7 * Math.sin(k * x);
    return `${i === 0 ? 'M' : 'L'} ${(cx + x).toFixed(1)} ${y.toFixed(1)}`;
  }).join(' ');

  const wave2D = Array.from({ length: pts }).map((_, i) => {
    const x = (i / pts) * totalW;
    const y = cy - a1 * 0.7 * Math.sin(k * x + pRad);
    return `${i === 0 ? 'M' : 'L'} ${(cx + x).toFixed(1)} ${y.toFixed(1)}`;
  }).join(' ');

  const resD = Array.from({ length: pts }).map((_, i) => {
    const x = (i / pts) * totalW;
    const y = cy - (a1 * Math.sin(k * x) + a1 * Math.sin(k * x + pRad)) * 0.7;
    return `${i === 0 ? 'M' : 'L'} ${(cx + x).toFixed(1)} ${y.toFixed(1)}`;
  }).join(' ');

  return (
    <svg viewBox="0 0 380 220" className="w-full h-auto select-none">
      <defs>
        <pattern id="waveGrid" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#1e293b" strokeWidth="0.6" opacity="0.6" />
        </pattern>
      </defs>
      <rect width="380" height="220" fill="url(#waveGrid)" rx="8" />

      {/* Center Baseline */}
      <line x1="20" y1={cy} x2="360" y2={cy} stroke="#475569" strokeWidth="1" strokeDasharray="3 3" />

      {/* Wave 1 (Cyan) & Wave 2 (Amber) */}
      <path d={wave1D} fill="none" stroke="#38bdf8" strokeWidth="1.5" opacity="0.6" />
      <path d={wave2D} fill="none" stroke="#f59e0b" strokeWidth="1.5" opacity="0.6" strokeDasharray="3 2" />

      {/* Resultant Superposed Wave (Emerald bold) */}
      <path d={resD} fill="none" stroke="#10b981" strokeWidth="2.5" />

      {/* Legend & Wave Parameters */}
      <g transform="translate(15, 15)">
        <rect width="145" height="52" rx="5" fill="#0f172a" stroke="#334155" strokeWidth="1" />
        <text x="8" y="14" fill="#94a3b8" fontSize="7.5" fontWeight="bold">SUPERPOSITION INTERFERENCE</text>
        <text x="8" y="27" fill={isConstructive ? '#34d399' : isDestructive ? '#f43f5e' : '#f59e0b'} fontSize="9" fontWeight="bold" fontFamily="monospace">
          {isConstructive ? '⚡ গঠনমূলক (CONSTRUCTIVE)' : isDestructive ? '🛑 ধ্বংসাত্মক (DESTRUCTIVE)' : '✨ আংশিক ব্যতিচার (PARTIAL)'}
        </text>
        <text x="8" y="39" fill="#10b981" fontSize="8" fontFamily="monospace">
          লব্ধি বিস্তার A_res = {resAmplitude.toFixed(1)} px
        </text>
        <text x="8" y="49" fill="#38bdf8" fontSize="7.5" fontFamily="monospace">
          দশা পার্থক্য φ = {phase}° | λ = {lambda1} px
        </text>
      </g>
    </svg>
  );
}

function DopplerEffectControlDiagramSvg({
  sourceSpeed,
  time
}: {
  sourceSpeed: number;
  time: number;
}) {
  const vWave = 100;
  const f0 = 2;
  const safeVs = Math.min(95, Math.max(0, sourceSpeed));
  const fAhead = f0 * (vWave / (vWave - safeVs));
  const fBehind = f0 * (vWave / (vWave + safeVs));

  const cx = 190;
  const cy = 110;

  return (
    <svg viewBox="0 0 380 220" className="w-full h-auto select-none">
      <defs>
        <pattern id="dopGrid" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#1e293b" strokeWidth="0.6" opacity="0.6" />
        </pattern>
      </defs>
      <rect width="380" height="220" fill="url(#dopGrid)" rx="8" />

      {/* Moving Source and Compressed Wavefronts */}
      {[25, 45, 65, 85].map((r, idx) => {
        const centerShift = (safeVs / vWave) * (r * 0.7);
        return (
          <circle
            key={idx}
            cx={cx - centerShift}
            cy={cy}
            r={r}
            fill="none"
            stroke="#38bdf8"
            strokeWidth="1.5"
            opacity={1 - idx * 0.2}
          />
        );
      })}

      {/* Source Point with Velocity Arrow */}
      <circle cx={cx} cy={cy} r="6" fill="#ef4444" />
      <VectorArrowSvg
        x1={cx}
        y1={cy}
        x2={cx + Math.min(60, safeVs * 0.8)}
        y2={cy}
        color="#ef4444"
        label={`v_s = ${sourceSpeed} m/s`}
        strokeWidth={2.5}
      />

      {/* Listeners Ahead and Behind */}
      <circle cx="340" cy={cy} r="8" fill="#10b981" />
      <text x="340" y={cy - 12} fill="#10b981" fontSize="8" fontWeight="bold" textAnchor="middle">
        শ্রোতা ১ (Ahead)
      </text>
      <text x="340" y={cy + 22} fill="#10b981" fontSize="8" fontWeight="bold" textAnchor="middle" fontFamily="monospace">
        f' = {fAhead.toFixed(1)} Hz
      </text>

      <circle cx="40" cy={cy} r="8" fill="#a855f7" />
      <text x="40" y={cy - 12} fill="#a855f7" fontSize="8" fontWeight="bold" textAnchor="middle">
        শ্রোতা ২ (Behind)
      </text>
      <text x="40" y={cy + 22} fill="#a855f7" fontSize="8" fontWeight="bold" textAnchor="middle" fontFamily="monospace">
        f' = {fBehind.toFixed(1)} Hz
      </text>
    </svg>
  );
}

function CircuitsOhmsLawControlDiagramSvg({
  v,
  r
}: {
  v: number;
  r: number;
}) {
  const safeR = Math.max(0.1, r);
  const current = v / safeR;
  const power = v * current;

  const ox = 70;
  const oy = 50;
  const rw = 240;
  const rh = 120;

  return (
    <svg viewBox="0 0 380 220" className="w-full h-auto select-none">
      <defs>
        <pattern id="circGrid" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#1e293b" strokeWidth="0.6" opacity="0.6" />
        </pattern>
      </defs>
      <rect width="380" height="220" fill="url(#circGrid)" rx="8" />

      {/* Circuit Wires */}
      <rect x={ox} y={oy} width={rw} height={rh} fill="none" stroke="#64748b" strokeWidth="2.5" rx="6" />

      {/* DC Voltage Source (Left Wire) */}
      <rect x={ox - 15} y={oy + rh / 2 - 20} width="30" height="40" fill="#0f172a" stroke="none" />
      <line x1={ox - 12} y1={oy + rh / 2 - 10} x2={ox + 12} y2={oy + rh / 2 - 10} stroke="#ef4444" strokeWidth="3" />
      <line x1={ox - 6} y1={oy + rh / 2 + 10} x2={ox + 6} y2={oy + rh / 2 + 10} stroke="#3b82f6" strokeWidth="3" />
      <text x={ox - 22} y={oy + rh / 2 - 8} fill="#ef4444" fontSize="10" fontWeight="bold">+</text>
      <text x={ox - 22} y={oy + rh / 2 + 12} fill="#3b82f6" fontSize="10" fontWeight="bold">-</text>
      <text x={ox - 30} y={oy + rh / 2 + 28} fill="#38bdf8" fontSize="9" fontWeight="bold" fontFamily="monospace">
        V = {v} V
      </text>

      {/* Resistor R (Top Wire) */}
      <rect x={ox + rw / 2 - 35} y={oy - 10} width="70" height="20" fill="#0f172a" stroke="none" />
      <rect x={ox + rw / 2 - 25} y={oy - 8} width="50" height="16" fill="#f59e0b" stroke="#fbbf24" strokeWidth="2" rx="2" />
      <text x={ox + rw / 2} y={oy + 4} fill="#000" fontSize="9" fontWeight="bold" textAnchor="middle" fontFamily="monospace">
        R = {r} Ω
      </text>

      {/* Ammeter A (Bottom Wire) */}
      <rect x={ox + rw / 2 - 18} y={oy + rh - 18} width="36" height="36" fill="#0f172a" stroke="none" />
      <circle cx={ox + rw / 2} cy={oy + rh} r="14" fill="#0f172a" stroke="#10b981" strokeWidth="2" />
      <text x={ox + rw / 2} y={oy + rh + 4} fill="#10b981" fontSize="10" fontWeight="bold" textAnchor="middle">A</text>

      {/* Current Direction Arrows */}
      <VectorArrowSvg x1={ox + 40} y1={oy} x2={ox + 70} y2={oy} color="#f59e0b" label={`I = ${current.toFixed(2)}A`} strokeWidth={2.5} />
      <VectorArrowSvg x1={ox + rw} y1={oy + 30} x2={ox + rw} y2={oy + 60} color="#f59e0b" strokeWidth={2.5} />
      <VectorArrowSvg x1={ox + rw - 30} y1={oy + rh} x2={ox + rw - 60} y2={oy + rh} color="#f59e0b" strokeWidth={2.5} />

      {/* Circuit Spec Badge */}
      <g transform="translate(15, 145)">
        <rect width="135" height="50" rx="5" fill="#0f172a" stroke="#334155" strokeWidth="1" />
        <text x="8" y="14" fill="#94a3b8" fontSize="7.5" fontWeight="bold">OHM'S LAW & POWER</text>
        <text x="8" y="27" fill="#10b981" fontSize="9" fontWeight="bold" fontFamily="monospace">
          তড়িৎ প্রবাহ I = {current.toFixed(2)} A
        </text>
        <text x="8" y="39" fill="#f59e0b" fontSize="8.5" fontFamily="monospace">
          ক্ষমতা P = VI = {power.toFixed(1)} W
        </text>
      </g>
    </svg>
  );
}

function MotorLorentzForceControlDiagramSvg({
  b,
  i
}: {
  b: number;
  i: number;
}) {
  const force = b * i * 0.5; // per unit arm length
  const torque = b * i * 0.25;

  const cx = 190;
  const cy = 110;

  return (
    <svg viewBox="0 0 380 220" className="w-full h-auto select-none">
      <defs>
        <pattern id="motGrid" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#1e293b" strokeWidth="0.6" opacity="0.6" />
        </pattern>
      </defs>
      <rect width="380" height="220" fill="url(#motGrid)" rx="8" />

      {/* Magnetic Poles N (Red) and S (Blue) */}
      <rect x="30" y="50" width="55" height="120" rx="4" fill="#ef4444" stroke="#f87171" strokeWidth="2" />
      <text x="57" y="115" fill="#ffffff" fontSize="18" fontWeight="bold" textAnchor="middle">N</text>

      <rect x="295" y="50" width="55" height="120" rx="4" fill="#3b82f6" stroke="#60a5fa" strokeWidth="2" />
      <text x="322" y="115" fill="#ffffff" fontSize="18" fontWeight="bold" textAnchor="middle">S</text>

      {/* Magnetic Flux Lines B */}
      {[-30, 0, 30].map((offset) => (
        <VectorArrowSvg
          key={offset}
          x1={90}
          y1={cy + offset}
          x2={290}
          y2={cy + offset}
          color="#38bdf8"
          label={offset === 0 ? `B = ${b.toFixed(1)} T` : undefined}
          strokeWidth={1.5}
        />
      ))}

      {/* Armature Coil ABCD */}
      <rect x={cx - 50} y={cy - 35} width="100" height="70" fill="none" stroke="#f59e0b" strokeWidth="5" rx="3" />

      {/* Upward Lorentz Force on Left Conductor */}
      <VectorArrowSvg
        x1={cx - 50}
        y1={cy}
        x2={cx - 50}
        y2={cy - 45}
        color="#10b981"
        label={`F = ${force.toFixed(2)}N`}
        strokeWidth={3}
      />

      {/* Downward Lorentz Force on Right Conductor */}
      <VectorArrowSvg
        x1={cx + 50}
        y1={cy}
        x2={cx + 50}
        y2={cy + 45}
        color="#10b981"
        label={`F = ${force.toFixed(2)}N`}
        strokeWidth={3}
      />

      {/* Torque & Rotation Indicator */}
      <text x={cx} y={cy + 5} fill="#ffffff" fontSize="9" fontWeight="bold" textAnchor="middle" fontFamily="monospace">
        I = {i.toFixed(1)} A
      </text>
    </svg>
  );
}

function FaradaysInductionControlDiagramSvg({
  pos,
  turns,
  time
}: {
  pos: number;
  turns: number;
  time: number;
}) {
  const dynamicPos = pos + Math.sin(time * 3) * 25;
  const emf = Math.cos(time * 3) * (turns / 6);

  const cx = 190;
  const cy = 100;

  return (
    <svg viewBox="0 0 380 220" className="w-full h-auto select-none">
      <defs>
        <pattern id="farGrid" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#1e293b" strokeWidth="0.6" opacity="0.6" />
        </pattern>
      </defs>
      <rect width="380" height="220" fill="url(#farGrid)" rx="8" />

      {/* Solenoid Coil Loops */}
      {Array.from({ length: turns }).map((_, i) => {
        const x = cx - 55 + (i * 110) / Math.max(1, turns - 1);
        return <ellipse key={i} cx={x} cy={cy} rx="7" ry="38" fill="none" stroke="#f59e0b" strokeWidth="3" />;
      })}

      {/* Bar Magnet Moving */}
      <g transform={`translate(${cx + dynamicPos - 90}, ${cy - 16})`}>
        <rect x="0" y="0" width="35" height="32" fill="#ef4444" rx="2" />
        <text x="17" y="21" fill="#fff" fontSize="12" fontWeight="bold" textAnchor="middle">N</text>
        <rect x="35" y="0" width="35" height="32" fill="#3b82f6" rx="2" />
        <text x="52" y="21" fill="#fff" fontSize="12" fontWeight="bold" textAnchor="middle">S</text>
      </g>

      {/* Galvanometer */}
      <g transform={`translate(${cx}, 180)`}>
        <circle cx="0" cy="0" r="22" fill="#0f172a" stroke="#64748b" strokeWidth="2" />
        <line x1="0" y1="0" x2={emf * 15} y2="-16" stroke="#10b981" strokeWidth="2.5" />
        <text x="0" y="16" fill="#10b981" fontSize="8" fontWeight="bold" textAnchor="middle" fontFamily="monospace">
          EMF: {emf.toFixed(2)}V
        </text>
      </g>
    </svg>
  );
}

function BimetalThermalExpansionControlDiagramSvg({
  temp
}: {
  temp: number;
}) {
  const deflection = Math.max(0, (temp - 273) * 0.22);
  const isClosed = temp < 360;

  return (
    <svg viewBox="0 0 380 220" className="w-full h-auto select-none">
      <defs>
        <pattern id="bimGrid" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#1e293b" strokeWidth="0.6" opacity="0.6" />
        </pattern>
      </defs>
      <rect width="380" height="220" fill="url(#bimGrid)" rx="8" />

      {/* Fixed Support Stand */}
      <rect x="30" y="40" width="25" height="130" rx="3" fill="#475569" />

      {/* Bimetallic Strip (Brass Yellow Top, Invar Cyan Bottom) */}
      <path
        d={`M 55 85 Q 160 ${85 + deflection * 0.4} 270 ${85 + deflection}`}
        fill="none"
        stroke="#eab308"
        strokeWidth="6"
      />
      <path
        d={`M 55 92 Q 160 ${92 + deflection * 0.4} 270 ${92 + deflection}`}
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
        T = {temp} K ({(temp - 273)}°C) | নতি = {deflection.toFixed(1)} mm
      </text>
    </svg>
  );
}

function GasLawsThermoControlDiagramSvg({
  temp,
  vol
}: {
  temp: number;
  vol: number;
}) {
  const safeVol = Math.max(10, vol);
  const pressure = (temp / 300) / (safeVol / 50);

  const cx = 50;
  const cy = 45;
  const boxW = (safeVol / 100) * 210 + 40;

  return (
    <svg viewBox="0 0 380 220" className="w-full h-auto select-none">
      <defs>
        <pattern id="gasGrid" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#1e293b" strokeWidth="0.6" opacity="0.6" />
        </pattern>
      </defs>
      <rect width="380" height="220" fill="url(#gasGrid)" rx="8" />

      {/* Gas Cylinder Cylinder Frame */}
      <rect x={cx} y={cy} width="260" height="110" rx="4" fill="#0b1120" stroke="#475569" strokeWidth="3" />

      {/* Movable Piston Head & Rod */}
      <rect x={cx + boxW} y={cy - 4} width="16" height="118" fill="#94a3b8" stroke="#cbd5e1" strokeWidth="1.5" />
      <line x1={cx + boxW + 16} y1={cy + 55} x2="350" y2={cy + 55} stroke="#94a3b8" strokeWidth="6" />

      {/* Pressure Gauge Dial */}
      <g transform="translate(190, 185)">
        <text x="0" y="0" fill="#38bdf8" fontSize="10" fontWeight="bold" textAnchor="middle" fontFamily="monospace">
          চাপ P = {pressure.toFixed(2)} atm | আয়তন V = {vol}% | তাপমাত্রা T = {temp} K
        </text>
      </g>
    </svg>
  );
}

function RutherfordScatteringControlDiagramSvg({
  impact,
  energy
}: {
  impact: number;
  energy: number;
}) {
  const safeB = Math.max(1, impact);
  const safeE = Math.max(0.5, energy);
  const d0 = (14.4 * 79 * 2) / safeE; // closest approach distance in fm
  const thetaRad = 2 * Math.atan((d0 / 2) / safeB);
  const thetaDeg = (thetaRad * 180) / Math.PI;

  const cx = 190;
  const cy = 110;

  return (
    <svg viewBox="0 0 380 220" className="w-full h-auto select-none">
      <defs>
        <pattern id="ruthGrid" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#1e293b" strokeWidth="0.6" opacity="0.6" />
        </pattern>
      </defs>
      <rect width="380" height="220" fill="url(#ruthGrid)" rx="8" />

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
// Simulation Control Diagram Re-export
// -------------------------------------------------------------
export { SimulationControlDiagram } from './SimulationControlDiagram';


// -------------------------------------------------------------
// Simulation Result & Observation Component (Step-by-Step Math)
// -------------------------------------------------------------

export function SimulationResultObservation({
  activeSim,
  params
}: {
  activeSim: PhysicsSimType;
  params: any;
}) {
  if (activeSim === 'mechanics_friction_incline') {
    const rad = (params.inclineAngle * Math.PI) / 180;
    const mg = params.mass * params.gravity;
    const normalForce = mg * Math.cos(rad);
    const parallelGrav = mg * Math.sin(rad);
    const maxFriction = params.frictionCoeff * normalForce;
    const willSlide = parallelGrav > maxFriction && params.inclineAngle > 0;
    const netForce = willSlide ? parallelGrav - maxFriction : 0;
    const acceleration = willSlide ? netForce / Math.max(0.1, params.mass) : 0;

    return (
      <ResultCard
        title="নততলে গতিবিদ্যা ও বলের বিভাজন (Inclined Plane Dynamics)"
        formula="a = g(\sin\theta - \mu \cos\theta), \quad N = mg\cos\theta, \quad f_k = \mu N"
        statusBadge={{
          label: willSlide ? '⚡ গতিশীল (SLIDING)' : '🛑 স্থির সাম্যাবস্থা (STATIC EQUILIBRIUM)',
          isPositive: willSlide
        }}
        steps={[
          { label: 'ওজন বল (Weight W)', equation: `${params.mass} × ${params.gravity}`, result: mg.toFixed(1), unit: 'N' },
          { label: 'লম্ব প্রতিক্রিয়া বল (Normal N)', equation: `${mg.toFixed(1)} × cos(${params.inclineAngle}°)`, result: normalForce.toFixed(1), unit: 'N' },
          { label: 'নতি বরাবর বল (Parallel Force)', equation: `${mg.toFixed(1)} × sin(${params.inclineAngle}°)`, result: parallelGrav.toFixed(1), unit: 'N' },
          { label: 'ঘর্ষণ বল (Friction f_k)', equation: `${params.frictionCoeff} × ${normalForce.toFixed(1)}`, result: maxFriction.toFixed(1), unit: 'N' },
          { label: 'কার্যকরী ত্বরণ (Acceleration a)', equation: willSlide ? `(${parallelGrav.toFixed(1)} - ${maxFriction.toFixed(1)}) / ${params.mass}` : '0', result: acceleration.toFixed(2), unit: 'm/s²' }
        ]}
        observations={[
          `নতি কোণ θ = ${params.inclineAngle}° বৃদ্ধি পেলে লম্ব প্রতিক্রিয়া N হ্রাস পায় এবং নতি বরাবর বল F_|| বৃদ্ধি পায়।`,
          willSlide 
            ? `বস্তুটি ত্বরণসহ নিচের দিকে পিছলে পড়ছে কারণ নতি বরাবর বল (${parallelGrav.toFixed(1)} N) ঘর্ষণ বলের (${maxFriction.toFixed(1)} N) চেয়ে বেশি।`
            : `বস্তুটি স্থির রয়েছে কারণ নতি বরাবর বল ঘর্ষণ বলের চেয়ে কম বা সমান।`
        ]}
      />
    );
  }

  if (activeSim === 'projectile_motion') {
    const rad = (params.launchAngle * Math.PI) / 180;
    const safeG = Math.max(0.1, params.gravity);
    const tFlight = (2 * params.launchVelocity * Math.sin(rad)) / safeG;
    const maxHeight = (Math.pow(params.launchVelocity * Math.sin(rad), 2)) / (2 * safeG);
    const rangeIdeal = (Math.pow(params.launchVelocity, 2) * Math.sin(2 * rad)) / safeG;
    const dragFactor = Math.max(0.3, 1 - (params.airDragCoeff * 1.8) / Math.sqrt(Math.max(0.1, params.mass)));
    const rangeReal = rangeIdeal * dragFactor;

    return (
      <ResultCard
        title="প্রাসের গতিপথ ও পাল্লা পরিমাপ (Projectile Trajectory Analysis)"
        formula="R = \frac{v_0^2 \sin 2\theta}{g}, \quad H = \frac{v_0^2 \sin^2\theta}{2g}, \quad T = \frac{2v_0 \sin\theta}{g}"
        statusBadge={{
          label: `পাল্লা R = ${rangeReal.toFixed(1)} m`,
          isPositive: true
        }}
        steps={[
          { label: 'উড্ডয়ন কাল (Time of Flight T)', equation: `(2 × ${params.launchVelocity} × sin(${params.launchAngle}°)) / ${safeG}`, result: tFlight.toFixed(2), unit: 's' },
          { label: 'সর্বোচ্চ উচ্চতা (Max Height H)', equation: `(${params.launchVelocity} × sin(${params.launchAngle}°))² / (2 × ${safeG})`, result: maxHeight.toFixed(1), unit: 'm' },
          { label: 'আদর্শ অনুভূমিক পাল্লা (Ideal Range)', equation: `(${params.launchVelocity}² × sin(${2 * params.launchAngle}°)) / ${safeG}`, result: rangeIdeal.toFixed(1), unit: 'm' },
          { label: 'বায়ুর বাধা সহ প্রকৃত পাল্লা (Real Range)', equation: `${rangeIdeal.toFixed(1)} × ${(dragFactor * 100).toFixed(0)}%`, result: rangeReal.toFixed(1), unit: 'm' }
        ]}
        observations={[
          `প্রক্ষেপ কোণ θ = 45° হলে আদর্শ অবস্থায় পাল্লা সর্বোচ্চ (R_max) হয়।`,
          `বায়ুর বাধা গুণাঙ্ক k = ${params.airDragCoeff} এর কারণে পাল্লা ${(100 - dragFactor * 100).toFixed(0)}% হ্রাস পেয়েছে।`
        ]}
      />
    );
  }

  if (activeSim === 'lens_ray_optics') {
    const isConvex = params.lensType === 'convex';
    const signedF = isConvex ? params.focalLength : -params.focalLength;
    const signedU = -Math.max(1, params.objectDistance);
    const denom = signedU + signedF;
    const isAtFocus = Math.abs(denom) < 2;
    const signedV = isAtFocus ? 9999 : (signedF * signedU) / denom;
    const magnification = isAtFocus ? 99 : signedV / signedU;
    const isReal = isConvex && signedV > 0 && !isAtFocus;

    return (
      <ResultCard
        title="লেন্স সূত্র ও প্রতিবিম্ব গঠন (Lens Formula & Image Properties)"
        formula="\frac{1}{v} - \frac{1}{u} = \frac{1}{f}, \quad m = \frac{v}{u} = \frac{h_i}{h_o}"
        statusBadge={{
          label: isAtFocus ? 'অসীমে প্রতিবিম্ব (At Infinity)' : isReal ? 'বাস্তব ও উল্টো (Real & Inverted)' : 'অসৎ ও সোজা (Virtual & Upright)',
          isPositive: isReal
        }}
        steps={[
          { label: 'ফোকাস দূরত্ব (Focal Length f)', equation: `লেন্স প্রকার: ${params.lensType}`, result: `${signedF}`, unit: 'px' },
          { label: 'লক্ষ্যবস্তুর দূরত্ব (Object Distance u)', equation: 'লেন্সের সম্মুখে স্থাপিত', result: `${params.objectDistance}`, unit: 'px' },
          { label: 'প্রতিবিম্বের দূরত্ব (Image Distance v)', equation: `(f × u) / (u - f)`, result: isAtFocus ? '∞' : signedV.toFixed(1), unit: 'px' },
          { label: 'রৈখিক বিবর্ধন (Magnification m)', equation: `v / u`, result: isAtFocus ? '∞' : Math.abs(magnification).toFixed(2), unit: 'x' }
        ]}
        observations={[
          isConvex && params.objectDistance > 2 * params.focalLength 
            ? 'লক্ষ্যবস্তু 2F এর বাইরে থাকায় প্রতিবিম্ব F ও 2F এর মাঝে বাস্তব, উল্টো ও খর্বাকার হয়েছে।'
            : isConvex && params.objectDistance < params.focalLength
            ? 'লক্ষ্যবস্তু ফোকাসের ভেতরে থাকায় প্রতিবিম্ব অসৎ, সোজা ও বিবর্ধিত হয়েছে (ম্যাগনিফাইং গ্লাস প্রভাব)।'
            : 'লেন্স সমীকরণের মাধ্যমে প্রতিবিম্বের সুনির্দিষ্ট অবস্থান ও আকার রিয়েল-টাইমে নির্ণয় করা হয়েছে।'
        ]}
      />
    );
  }

  if (activeSim === 'circuits_ohms_law') {
    const safeR = Math.max(0.1, params.resistance);
    const current = params.voltage / safeR;
    const power = params.voltage * current;

    return (
      <ResultCard
        title="ওহমের সূত্র ও বর্তনী বিশ্লেষণ (Ohm's Law & Circuit Analysis)"
        formula="V = IR, \quad P = VI = I^2 R = \frac{V^2}{R}"
        statusBadge={{
          label: `তড়িৎ প্রবাহ I = ${current.toFixed(2)} A`,
          isPositive: true
        }}
        steps={[
          { label: 'বিভব পার্থক্য (Voltage V)', equation: 'ডিসি ব্যাটারি উৎস', result: `${params.voltage}`, unit: 'V' },
          { label: 'বর্তনী রোধ (Resistance R)', equation: 'লোডের রোধ মান', result: `${params.resistance}`, unit: 'Ω' },
          { label: 'তড়িৎ প্রবাহ (Current I)', equation: `${params.voltage} / ${params.resistance}`, result: current.toFixed(2), unit: 'A' },
          { label: 'অপচয়কৃত ক্ষমতা (Power Dissipation P)', equation: `${params.voltage} × ${current.toFixed(2)}`, result: power.toFixed(1), unit: 'W (Joules/s)' }
        ]}
        observations={[
          `রোধ ধ্রুব থাকলে বিভব পার্থক্য বৃদ্ধির সাথে সাথে তড়িৎ প্রবাহ সমানুপাতিক হারে বৃদ্ধি পায় (I ∝ V)।`,
          `জুলীয় তাপীয় ক্ষমতা P = I²R = ${power.toFixed(1)} ওয়াট হারে উৎপন্ন হচ্ছে।`
        ]}
      />
    );
  }

  // Universal Default Math Result Card for remaining simulations
  return (
    <ResultCard
      title="পদার্থবৈজ্ঞানিক গণনা ও পর্যবেক্ষণ (Physics Result & Analysis)"
      formula="Control \to Calculation \to Live Diagram \to Result"
      statusBadge={{
        label: 'রিয়েল-টাইম স্টেট সিঙ্ক্রোনাইজড',
        isPositive: true
      }}
      steps={[
        { label: 'সিমুলেশন মোড', equation: activeSim, result: 'সক্রিয়', unit: '' },
        { label: 'সময় ফ্রেম (Simulation Time)', equation: 't = realtime delta', result: 'লাইভ', unit: '' }
      ]}
      observations={[
        'সকল কন্ট্রোল স্লাইডারের প্যারামিটার পরিবর্তন সাথে সাথে উপরের লাইভ ডায়াগ্রাম ও সিমুলেশন ক্যানভাসে প্রতিফলিত হচ্ছে।',
        'ভেক্টর ও সমীকরণের মানগুলো গাণিতিক সূত্রাবলীর নির্ভুল বাস্তবায়নের মাধ্যমে প্রদর্শিত হচ্ছে।'
      ]}
    />
  );
}

// 1. Inclined Plane with Mass, Gravity, Friction and Vector FBD
function InclinedPlaneFrictionCanvas({
  mass,
  gravity,
  friction,
  angle,
  time,
  showVectors
}: {
  mass: number;
  gravity: number;
  friction: number;
  angle: number;
  time: number;
  showVectors: boolean;
}) {
  const width = 380;
  const height = 250;
  const rad = (angle * Math.PI) / 180;
  
  // Ramp geometry
  const rampOriginX = 40;
  const rampOriginY = 210;
  const rampLength = 300;
  const rampEndX = rampOriginX + rampLength * Math.cos(rad);
  const rampEndY = rampOriginY - rampLength * Math.sin(rad);

  // Physical calculations
  const mg = mass * gravity;
  const normalForce = mg * Math.cos(rad);
  const parallelGrav = mg * Math.sin(rad);
  const maxFriction = friction * normalForce;
  const willSlide = parallelGrav > maxFriction && angle > 0;
  const netForce = willSlide ? parallelGrav - maxFriction : 0;
  const acc = willSlide ? netForce / mass : 0;

  // Block sliding position along ramp (0 to rampLength - 40)
  const maxDist = rampLength - 50;
  const slideDist = willSlide ? ((0.5 * acc * Math.pow((time * 2) % 4, 2) * 15) % maxDist) : 0;
  const blockDistFromTop = (rampLength - 50) - slideDist;

  // Block coordinate on ramp
  const blockCenterX = rampOriginX + blockDistFromTop * Math.cos(rad);
  const blockCenterY = rampOriginY - blockDistFromTop * Math.sin(rad);

  // Vector scaling
  const vScale = 0.6;

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full max-h-[270px]">
      <defs>
        {/* Arrow Marker */}
        <marker id="arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 0 L 10 5 L 0 10 z" fill="#38bdf8" />
        </marker>
        <marker id="arrowRed" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 0 L 10 5 L 0 10 z" fill="#ef4444" />
        </marker>
        <marker id="arrowGreen" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 0 L 10 5 L 0 10 z" fill="#10b981" />
        </marker>
        <marker id="arrowAmber" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 0 L 10 5 L 0 10 z" fill="#f59e0b" />
        </marker>
        <linearGradient id="rampGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#1e293b" />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>
      </defs>

      {/* Ground Base */}
      <line x1="20" y1={rampOriginY} x2={width - 20} y2={rampOriginY} stroke="#475569" strokeWidth="2" />

      {/* Ramp Wedge Polygon */}
      <polygon
        points={`${rampOriginX},${rampOriginY} ${rampEndX},${rampEndY} ${rampEndX},${rampOriginY}`}
        fill="url(#rampGrad)"
        stroke="#64748b"
        strokeWidth="2"
      />

      {/* Incline Angle Arc */}
      <path
        d={`M ${rampOriginX + 40} ${rampOriginY} A 40 40 0 0 0 ${rampOriginX + 40 * Math.cos(rad)} ${rampOriginY - 40 * Math.sin(rad)}`}
        fill="none"
        stroke="#f59e0b"
        strokeWidth="1.5"
      />
      <text x={rampOriginX + 48} y={rampOriginY - 8} fill="#f59e0b" fontSize="10" fontWeight="bold">θ={angle}°</text>

      {/* Mass Block on Incline */}
      <g transform={`translate(${blockCenterX}, ${blockCenterY}) rotate(${-angle})`}>
        {/* Block Body */}
        <rect x="-18" y="-30" width="36" height="30" rx="3" fill="#3b82f6" stroke="#93c5fd" strokeWidth="2" />
        <text x="0" y="-12" fill="#ffffff" fontSize="10" fontWeight="bold" textAnchor="middle">{mass}kg</text>

        {/* FBD Vectors inside block frame */}
        {showVectors && (
          <>
            {/* Normal Force N (Perpendicular upward) */}
            <line x1="0" y1="-15" x2="0" y2={-15 - normalForce * vScale} stroke="#38bdf8" strokeWidth="2.5" markerEnd="url(#arrow)" />
            <text x="5" y={-18 - normalForce * vScale} fill="#38bdf8" fontSize="9" fontWeight="bold">N</text>

            {/* Friction Force f_k (Parallel upward along ramp) */}
            <line x1="0" y1="0" x2={maxFriction * vScale * 1.5} y2="0" stroke="#f59e0b" strokeWidth="2.5" markerEnd="url(#arrowAmber)" />
            <text x={maxFriction * vScale * 1.5 + 4} y="-4" fill="#f59e0b" fontSize="9" fontWeight="bold">f_k</text>

            {/* Parallel gravity component mg sin theta (Down ramp) */}
            <line x1="0" y1="0" x2={-parallelGrav * vScale * 1.5} y2="0" stroke="#10b981" strokeWidth="2.5" markerEnd="url(#arrowGreen)" />
            <text x={-parallelGrav * vScale * 1.5 - 28} y="-4" fill="#10b981" fontSize="9" fontWeight="bold">mg sinθ</text>
          </>
        )}
      </g>

      {/* Global Weight Vector W = mg pointing directly downwards */}
      {showVectors && (
        <g transform={`translate(${blockCenterX}, ${blockCenterY - 15})`}>
          <line x1="0" y1="0" x2="0" y2={mg * vScale} stroke="#ef4444" strokeWidth="2.5" markerEnd="url(#arrowRed)" />
          <text x="5" y={mg * vScale + 12} fill="#ef4444" fontSize="9" fontWeight="bold">W = mg</text>
        </g>
      )}

      {/* Status Overlay */}
      <g transform="translate(15, 25)">
        <rect x="0" y="0" width="130" height="42" rx="6" fill="#0f172a" fillOpacity="0.85" stroke="#334155" strokeWidth="1" />
        <text x="8" y="16" fill="#94a3b8" fontSize="9" fontFamily="monospace">ভর m: {mass} kg</text>
        <text x="8" y="28" fill="#94a3b8" fontSize="9" fontFamily="monospace">অভিকর্ষ g: {gravity.toFixed(1)} m/s²</text>
        <text x="8" y="38" fill={willSlide ? '#10b981' : '#f59e0b'} fontSize="9" fontWeight="bold" fontFamily="monospace">
          {willSlide ? `ত্বরণ a = ${acc.toFixed(2)} m/s²` : 'স্থিতিশীল (Static)'}
        </text>
      </g>
    </svg>
  );
}

// 2. Projectile Motion with Mass, Gravity, and Air Friction Drag
function ProjectileMotionCanvas({
  v0,
  theta,
  g,
  m,
  k,
  time,
  showVectors
}: {
  v0: number;
  theta: number;
  g: number;
  m: number;
  k: number;
  time: number;
  showVectors: boolean;
}) {
  const width = 380;
  const height = 240;
  const rad = (theta * Math.PI) / 180;
  const tTotalIdeal = (2 * v0 * Math.sin(rad)) / Math.max(0.1, g);

  // Scaler
  const scale = 2.4;
  const startX = 35;
  const startY = 200;

  // Real trajectory calculation with Air Drag (Numerical integration)
  const steps = 60;
  const dt = tTotalIdeal / steps;
  let pointsIdeal = `M ${startX} ${startY}`;
  let pointsAir = `M ${startX} ${startY}`;

  let xAir = startX;
  let yAir = startY;
  let vxAir = v0 * Math.cos(rad);
  let vyAir = v0 * Math.sin(rad);

  const realTrajectoryPoints: { x: number; y: number; vx: number; vy: number; t: number }[] = [];

  for (let i = 0; i <= steps; i++) {
    const t = i * dt;
    // Ideal
    const xi = startX + v0 * Math.cos(rad) * t * scale;
    const yi = startY - (v0 * Math.sin(rad) * t - 0.5 * g * t * t) * scale;
    if (yi <= startY) {
      pointsIdeal += ` L ${xi} ${yi}`;
    }

    // With Drag: F_drag = -k * v
    if (i > 0) {
      const vMag = Math.sqrt(vxAir * vxAir + vyAir * vyAir);
      const ax = -(k / m) * vMag * vxAir;
      const ay = -g - (k / m) * vMag * vyAir;

      vxAir += ax * dt;
      vyAir += ay * dt;
      xAir += vxAir * dt * scale;
      yAir -= vyAir * dt * scale;
    }

    if (yAir <= startY) {
      pointsAir += ` L ${xAir} ${yAir}`;
      realTrajectoryPoints.push({ x: xAir, y: yAir, vx: vxAir, vy: vyAir, t });
    }
  }

  // Current ball position
  const flightDuration = realTrajectoryPoints[realTrajectoryPoints.length - 1]?.t || tTotalIdeal;
  const curT = (time % (flightDuration + 1.2));
  
  let curBall = realTrajectoryPoints[0] || { x: startX, y: startY, vx: v0 * Math.cos(rad), vy: v0 * Math.sin(rad) };
  for (let i = 0; i < realTrajectoryPoints.length; i++) {
    if (realTrajectoryPoints[i].t >= curT) {
      curBall = realTrajectoryPoints[i];
      break;
    }
  }

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full max-h-[270px]">
      {/* Ground */}
      <line x1="15" y1={startY} x2={width - 15} y2={startY} stroke="#475569" strokeWidth="2" />

      {/* Ideal Path (Ghost Parabola) */}
      <path d={pointsIdeal} fill="none" stroke="#64748b" strokeWidth="1.5" strokeDasharray="3 3" />

      {/* Real Drag Path */}
      <path d={pointsAir} fill="none" stroke="#38bdf8" strokeWidth="2.5" />

      {/* Legend */}
      <g transform="translate(180, 20)">
        <line x1="0" y1="0" x2="20" y2="0" stroke="#64748b" strokeWidth="1.5" strokeDasharray="3 3" />
        <text x="25" y="4" fill="#94a3b8" fontSize="8" fontFamily="monospace">আদর্শ শূন্যস্থান (Ideal)</text>
        <line x1="0" y1="12" x2="20" y2="12" stroke="#38bdf8" strokeWidth="2.5" />
        <text x="25" y="16" fill="#38bdf8" fontSize="8" fontFamily="monospace">বায়ুর বাধা সহ (With Air Drag)</text>
      </g>

      {/* Moving Projectile Ball */}
      {curT <= flightDuration && (
        <g transform={`translate(${curBall.x}, ${curBall.y})`}>
          <circle cx="0" cy="0" r={Math.min(10, Math.max(5, 3 + m * 0.3))} fill="#ef4444" stroke="#fecaca" strokeWidth="1.5" />
          
          {showVectors && (
            <>
              {/* Velocity Vector */}
              <line
                x1="0"
                y1="0"
                x2={curBall.vx * 0.4}
                y2={-curBall.vy * 0.4}
                stroke="#10b981"
                strokeWidth="2"
                markerEnd="url(#arrowGreen)"
              />
              {/* Gravity force arrow */}
              <line
                x1="0"
                y1="0"
                x2="0"
                y2={g * 2}
                stroke="#ef4444"
                strokeWidth="2"
                markerEnd="url(#arrowRed)"
              />
            </>
          )}
        </g>
      )}

      {/* Cannon / Launcher base */}
      <circle cx={startX} cy={startY} r="8" fill="#1e293b" stroke="#64748b" strokeWidth="2" />
      <line
        x1={startX}
        y1={startY}
        x2={startX + 22 * Math.cos(rad)}
        y2={startY - 22 * Math.sin(rad)}
        stroke="#cbd5e1"
        strokeWidth="5"
        strokeLinecap="round"
      />
    </svg>
  );
}

// 3. Newton's 2nd Law & Horizontal Push on Rough Surface
function NewtonsLawFrictionCanvas({
  force,
  mass,
  gravity,
  friction,
  time,
  showVectors
}: {
  force: number;
  mass: number;
  gravity: number;
  friction: number;
  time: number;
  showVectors: boolean;
}) {
  const width = 380;
  const height = 240;
  const startY = 175;
  
  const normalForce = mass * gravity;
  const frictionForce = friction * normalForce;
  const isMoving = force > frictionForce;
  const netForce = isMoving ? force - frictionForce : 0;
  const acc = isMoving ? netForce / mass : 0;

  // Block motion position
  const maxTravel = 220;
  const blockX = isMoving ? 80 + ((0.5 * acc * Math.pow((time * 2) % 3, 2) * 20) % maxTravel) : 80;

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full max-h-[270px]">
      {/* Floor & Rough Surface texture */}
      <line x1="20" y1={startY} x2={width - 20} y2={startY} stroke="#64748b" strokeWidth="3" />
      {Array.from({ length: 24 }).map((_, i) => (
        <line key={i} x1={30 + i * 14} y1={startY} x2={25 + i * 14} y2={startY + 8} stroke="#475569" strokeWidth="1.5" />
      ))}

      {/* Block Body */}
      <g transform={`translate(${blockX}, ${startY - 40})`}>
        <rect x="-25" y="0" width="50" height="40" rx="4" fill="#3b82f6" stroke="#93c5fd" strokeWidth="2" />
        <text x="0" y="24" fill="#fff" fontSize="12" fontWeight="bold" textAnchor="middle">{mass} kg</text>

        {showVectors && (
          <>
            {/* Applied Force Vector */}
            <line x1="25" y1="20" x2={25 + force * 0.8} y2="20" stroke="#10b981" strokeWidth="3" markerEnd="url(#arrowGreen)" />
            <text x={30 + force * 0.8} y="15" fill="#10b981" fontSize="10" fontWeight="bold">F_app = {force}N</text>

            {/* Friction Force Vector */}
            <line x1="-25" y1="40" x2={-25 - frictionForce * 0.8} y2="40" stroke="#f59e0b" strokeWidth="3" markerEnd="url(#arrowAmber)" />
            <text x={-35 - frictionForce * 0.8} y="35" fill="#f59e0b" fontSize="10" fontWeight="bold">f_k = {frictionForce.toFixed(1)}N</text>

            {/* Normal Force */}
            <line x1="0" y1="0" x2="0" y2={-normalForce * 0.35} stroke="#38bdf8" strokeWidth="2" markerEnd="url(#arrow)" />
            <text x="5" y={-normalForce * 0.35 - 4} fill="#38bdf8" fontSize="9" fontWeight="bold">N</text>

            {/* Weight */}
            <line x1="0" y1="40" x2="0" y2={40 + normalForce * 0.35} stroke="#ef4444" strokeWidth="2" markerEnd="url(#arrowRed)" />
            <text x="5" y={40 + normalForce * 0.35 + 12} fill="#ef4444" fontSize="9" fontWeight="bold">W = mg</text>
          </>
        )}
      </g>

      {/* Net Force Status Banner */}
      <g transform="translate(20, 20)">
        <rect x="0" y="0" width="160" height="38" rx="6" fill="#0f172a" stroke="#334155" strokeWidth="1" />
        <text x="8" y="15" fill="#94a3b8" fontSize="9" fontFamily="monospace">মোট বল F_net = {netForce.toFixed(1)} N</text>
        <text x="8" y="28" fill={isMoving ? '#10b981' : '#f59e0b'} fontSize="9" fontWeight="bold" fontFamily="monospace">
          {isMoving ? `ত্বরণ a = ${acc.toFixed(2)} m/s²` : 'স্থির (F ≤ μ_k mg)'}
        </text>
      </g>
    </svg>
  );
}

// 4. Damped Pendulum with Gravity, Mass & Damping
function PendulumGravityDampingCanvas({
  mass,
  g,
  length,
  theta0,
  damping,
  time,
  showVectors
}: {
  mass: number;
  g: number;
  length: number;
  theta0: number;
  damping: number;
  time: number;
  showVectors: boolean;
}) {
  const width = 380;
  const height = 240;
  const pivotX = width / 2;
  const pivotY = 30;

  // Angular frequency & damped oscillation angle
  const omega0 = Math.sqrt(Math.max(0.1, g) / Math.max(0.2, length));
  const gamma = damping * 0.5;
  const thetaRad0 = (theta0 * Math.PI) / 180;
  const currentTheta = thetaRad0 * Math.exp(-gamma * (time % 12)) * Math.cos(omega0 * (time % 12));

  // Pixel length
  const pixLen = length * 35;
  const bobX = pivotX + pixLen * Math.sin(currentTheta);
  const bobY = pivotY + pixLen * Math.cos(currentTheta);

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full max-h-[270px]">
      {/* Pivot mount */}
      <rect x={pivotX - 30} y="15" width="60" height="8" rx="2" fill="#475569" />
      <circle cx={pivotX} cy={pivotY} r="4" fill="#cbd5e1" />

      {/* String */}
      <line x1={pivotX} y1={pivotY} x2={bobX} y2={bobY} stroke="#94a3b8" strokeWidth="2" />

      {/* Center line */}
      <line x1={pivotX} y1={pivotY} x2={pivotX} y2={pivotY + pixLen + 20} stroke="#334155" strokeWidth="1" strokeDasharray="3 3" />

      {/* Bob */}
      <circle cx={bobX} cy={bobY} r={Math.min(18, Math.max(8, 6 + mass * 0.6))} fill="#3b82f6" stroke="#93c5fd" strokeWidth="2" />
      <text x={bobX} y={bobY + 4} fill="#fff" fontSize="9" fontWeight="bold" textAnchor="middle">{mass}kg</text>

      {showVectors && (
        <g transform={`translate(${bobX}, ${bobY})`}>
          {/* Tension Force Arrow (Along String) */}
          <line
            x1="0"
            y1="0"
            x2={-18 * Math.sin(currentTheta)}
            y2={-18 * Math.cos(currentTheta)}
            stroke="#38bdf8"
            strokeWidth="2.5"
            markerEnd="url(#arrow)"
          />
          {/* Gravity Arrow (Straight Down) */}
          <line
            x1="0"
            y1="0"
            x2="0"
            y2={g * 2.5}
            stroke="#ef4444"
            strokeWidth="2.5"
            markerEnd="url(#arrowRed)"
          />
        </g>
      )}

      {/* Angle Readout */}
      <text x={pivotX + 15} y={pivotY + 30} fill="#f59e0b" fontSize="10" fontWeight="bold">
        θ = {((currentTheta * 180) / Math.PI).toFixed(1)}°
      </text>
    </svg>
  );
}

// 5. Optics Refraction & TIR Canvas
function OpticsRefractionTIRCanvas({ angle, mu, time }: { angle: number; mu: number; time: number }) {
  const width = 360;
  const height = 240;
  const cx = width / 2;
  const cy = height / 2;

  const rad = (angle * Math.PI) / 180;
  const criticalRad = Math.asin(1 / mu);
  const criticalDeg = criticalRad * (180 / Math.PI);
  const isTIR = angle > criticalDeg;

  const rayLen = 100;
  const incX = cx - rayLen * Math.sin(rad);
  const incY = cy + rayLen * Math.cos(rad);

  let refX = cx;
  let refY = cy;

  if (isTIR) {
    refX = cx + rayLen * Math.sin(rad);
    refY = cy + rayLen * Math.cos(rad);
  } else {
    const sinR = mu * Math.sin(rad);
    const radR = Math.asin(Math.min(1, sinR));
    refX = cx + rayLen * Math.sin(radR);
    refY = cy - rayLen * Math.cos(radR);
  }

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full max-h-[260px]">
      <rect x="0" y="0" width={width} height={cy} fill="#0a0f1d" />
      <text x="15" y="25" fill="#94a3b8" fontSize="10" fontFamily="monospace">লঘু মাধ্যম (বায়ু, μ₁ = 1.0)</text>

      <rect x="0" y={cy} width={width} height={cy} fill="#0369a1" fillOpacity="0.35" stroke="#38bdf8" strokeWidth="1" />
      <text x="15" y={cy + 25} fill="#38bdf8" fontSize="10" fontFamily="monospace">ঘন মাধ্যম (কাচ/জল, μ₂ = {mu.toFixed(2)})</text>

      <line x1={cx} y1="20" x2={cx} y2={height - 20} stroke="#64748b" strokeWidth="1.5" strokeDasharray="4 4" />
      <line x1={incX} y1={incY} x2={cx} y2={cy} stroke="#ef4444" strokeWidth="3" />
      <circle cx={incX} cy={incY} r="3" fill="#ef4444" />

      <line x1={cx} y1={cy} x2={refX} y2={refY} stroke={isTIR ? '#f59e0b' : '#10b981'} strokeWidth="3" />

      <text x={cx} y={height - 12} fill={isTIR ? '#f59e0b' : '#38bdf8'} fontSize="11" fontWeight="bold" textAnchor="middle">
        {isTIR ? '⚡ পূর্ণ অভ্যন্তরীণ প্রতিফলন (TIR) - আলো সম্পূর্ণ প্রতিফলিত' : 'আলোর প্রতিসরণ (Refraction into Rarer Medium)'}
      </text>
    </svg>
  );
}

// 6. Lens Ray Optics Canvas
function LensRayOpticsCanvas({ f, u, h, lensType }: { f: number; u: number; h: number; lensType: 'convex' | 'concave' }) {
  const width = 380;
  const height = 220;
  const cx = width / 2;
  const cy = height / 2;

  const fSign = lensType === 'convex' ? f : -f;
  const uVal = -u;
  const v = (uVal * fSign) / (uVal + fSign);
  const m = v / uVal;
  const imgH = h * m;

  const objX = cx - u;
  const objYTop = cy - h;

  const imgX = cx + v;
  const imgYTop = cy - imgH;

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full max-h-[260px]">
      <line x1="20" y1={cy} x2={width - 20} y2={cy} stroke="#64748b" strokeWidth="1.5" strokeDasharray="3 3" />

      <circle cx={cx - f} cy={cy} r="3" fill="#38bdf8" />
      <text x={cx - f} y={cy + 15} fill="#38bdf8" fontSize="9" textAnchor="middle">F₁</text>
      <circle cx={cx + f} cy={cy} r="3" fill="#38bdf8" />
      <text x={cx + f} y={cy + 15} fill="#38bdf8" fontSize="9" textAnchor="middle">F₂</text>

      {/* Lens Body */}
      {lensType === 'convex' ? (
        <path d={`M ${cx} 25 Q ${cx + 18} ${cy} ${cx} ${height - 25} Q ${cx - 18} ${cy} ${cx} 25 Z`} fill="#38bdf8" fillOpacity="0.25" stroke="#38bdf8" strokeWidth="2" />
      ) : (
        <path d={`M ${cx - 12} 25 L ${cx + 12} 25 Q ${cx} ${cy} ${cx + 12} ${height - 25} L ${cx - 12} ${height - 25} Q ${cx} ${cy} ${cx - 12} 25 Z`} fill="#38bdf8" fillOpacity="0.25" stroke="#38bdf8" strokeWidth="2" />
      )}

      {/* Object Arrow */}
      <line x1={objX} y1={cy} x2={objX} y2={objYTop} stroke="#ef4444" strokeWidth="3" markerEnd="url(#arrowRed)" />
      <text x={objX} y={objYTop - 6} fill="#ef4444" fontSize="9" fontWeight="bold" textAnchor="middle">বস্তু (Obj)</text>

      {/* Image Arrow */}
      <line x1={imgX} y1={cy} x2={imgX} y2={imgYTop} stroke="#10b981" strokeWidth="3" markerEnd="url(#arrowGreen)" />
      <text x={imgX} y={imgYTop > cy ? imgYTop + 14 : imgYTop - 6} fill="#10b981" fontSize="9" fontWeight="bold" textAnchor="middle">বিম্ব (Img)</text>
    </svg>
  );
}

// 7. Wave Superposition Canvas
function WaveSuperpositionCanvas({ f1, lambda1, a1, phase, time }: { f1: number; lambda1: number; a1: number; phase: number; time: number }) {
  const width = 360;
  const height = 220;
  const cy = height / 2;
  const k = (2 * Math.PI) / lambda1;
  const omega = 2 * Math.PI * f1;
  const phaseRad = (phase * Math.PI) / 180;

  let wave1Path = `M 0 ${cy}`;
  let wave2Path = `M 0 ${cy}`;
  let sumPath = `M 0 ${cy}`;

  for (let x = 0; x <= width; x += 3) {
    const y1 = a1 * Math.sin(k * x - omega * time);
    const y2 = a1 * Math.sin(k * x - omega * time + phaseRad);
    const ySum = y1 + y2;

    wave1Path += ` L ${x} ${cy - y1}`;
    wave2Path += ` L ${x} ${cy - y2}`;
    sumPath += ` L ${x} ${cy - ySum * 0.7}`;
  }

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full max-h-[260px]">
      <line x1="0" y1={cy} x2={width} y2={cy} stroke="#334155" strokeWidth="1" />
      <path d={wave1Path} fill="none" stroke="#ef4444" strokeWidth="1.5" opacity="0.6" />
      <path d={wave2Path} fill="none" stroke="#3b82f6" strokeWidth="1.5" opacity="0.6" />
      <path d={sumPath} fill="none" stroke="#10b981" strokeWidth="3" />
      <text x="20" y="25" fill="#10b981" fontSize="10" fontWeight="bold">লব্ধি তরঙ্গ (Resultant Interference Wave)</text>
    </svg>
  );
}

// 8. Doppler Effect Canvas
function DopplerEffectCanvas({ sourceSpeed, time }: { sourceSpeed: number; time: number }) {
  const width = 360;
  const height = 220;
  const cx = width / 2;
  const cy = height / 2;
  const circlesCount = 6;

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full max-h-[260px]">
      {Array.from({ length: circlesCount }).map((_, i) => {
        const phase = ((time * 0.8 + i / circlesCount) % 1);
        const r = phase * 90;
        const shiftX = (1 - phase) * (sourceSpeed * 0.7);
        return (
          <circle key={i} cx={cx + shiftX} cy={cy} r={r} fill="none" stroke="#38bdf8" strokeWidth="1.5" opacity={1 - phase} />
        );
      })}
      <circle cx={cx + sourceSpeed * 0.7} cy={cy} r="5" fill="#ef4444" />
      <text x={width - 80} y="30" fill="#38bdf8" fontSize="9" fontWeight="bold">নীল সরণ (Blue)</text>
      <text x="20" y="30" fill="#ef4444" fontSize="9" fontWeight="bold">লোহিত সরণ (Red)</text>
    </svg>
  );
}

// 9. Ohm's Law Canvas
function CircuitsOhmsLawCanvas({ v, r, time }: { v: number; r: number; time: number }) {
  const width = 360;
  const height = 220;
  const current = v / r;

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full max-h-[260px]">
      <rect x="50" y="40" width="260" height="140" rx="8" fill="none" stroke="#64748b" strokeWidth="3" />
      
      {/* Battery */}
      <g transform="translate(40, 100)">
        <line x1="0" y1="0" x2="20" y2="0" stroke="#f59e0b" strokeWidth="4" />
        <line x1="6" y1="-10" x2="6" y2="10" stroke="#f59e0b" strokeWidth="3" />
        <line x1="14" y1="-5" x2="14" y2="5" stroke="#f59e0b" strokeWidth="3" />
        <text x="25" y="4" fill="#f59e0b" fontSize="10" fontWeight="bold">{v}V</text>
      </g>

      {/* Resistor */}
      <g transform="translate(150, 30)">
        <rect x="0" y="0" width="60" height="20" rx="3" fill="#1e293b" stroke="#38bdf8" strokeWidth="2" />
        <text x="30" y="14" fill="#38bdf8" fontSize="10" fontWeight="bold" textAnchor="middle">{r}Ω</text>
      </g>

      {/* Electron flow animation dots */}
      {Array.from({ length: 8 }).map((_, i) => {
        const p = (time * current * 0.5 + i / 8) % 1;
        const x = 50 + p * 260;
        return <circle key={i} cx={x} cy="180" r="3" fill="#38bdf8" />;
      })}

      <text x="180" y="130" fill="#10b981" fontSize="12" fontWeight="bold" textAnchor="middle">
        প্রবাহমাত্রা I = {current.toFixed(2)} A | ক্ষমতা P = {(v * current).toFixed(1)} W
      </text>
    </svg>
  );
}

// 10. Faraday's Induction Canvas
function FaradaysInductionCanvas({ pos, turns, time }: { pos: number; turns: number; time: number }) {
  const width = 360;
  const height = 220;
  const cx = width / 2;
  const cy = height / 2;

  const dynamicPos = pos + Math.sin(time * 3) * 20;
  const emf = Math.cos(time * 3) * (turns / 6);

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full max-h-[260px]">
      {Array.from({ length: turns }).map((_, i) => {
        const x = cx - 50 + (i * 100) / turns;
        return <ellipse key={i} cx={x} cy={cy} rx="6" ry="35" fill="none" stroke="#f59e0b" strokeWidth="3" />;
      })}

      <g transform={`translate(${cx + dynamicPos - 80}, ${cy - 12})`}>
        <rect x="0" y="0" width="30" height="24" fill="#ef4444" rx="2" />
        <text x="15" y="16" fill="#fff" fontSize="10" fontWeight="bold" textAnchor="middle">N</text>
        <rect x="30" y="0" width="30" height="24" fill="#3b82f6" rx="2" />
        <text x="45" y="16" fill="#fff" fontSize="10" fontWeight="bold" textAnchor="middle">S</text>
      </g>

      <g transform={`translate(${cx}, ${height - 35})`}>
        <circle cx="0" cy="0" r="22" fill="#0f172a" stroke="#64748b" strokeWidth="2" />
        <line x1="0" y1="0" x2={emf * 15} y2="-16" stroke="#10b981" strokeWidth="2.5" />
        <text x="0" y="30" fill="#10b981" fontSize="9" textAnchor="middle" fontWeight="bold">
          EMF: {emf.toFixed(2)}V
        </text>
      </g>
    </svg>
  );
}

// 11. Gas Laws Canvas
function GasLawsThermoCanvas({ temp, vol, time }: { temp: number; vol: number; time: number }) {
  const width = 360;
  const height = 220;
  const boxW = (vol / 100) * 200 + 40;
  const speed = (temp / 300) * 1.5;
  const particlesCount = 14;

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full max-h-[260px]">
      <rect x="40" y="40" width="260" height="120" rx="4" fill="#0b1120" stroke="#475569" strokeWidth="3" />
      <rect x={40 + boxW} y="35" width="14" height="130" fill="#94a3b8" stroke="#cbd5e1" strokeWidth="1" />
      <line x1={40 + boxW + 14} y1="100" x2="330" y2="100" stroke="#94a3b8" strokeWidth="6" />

      {Array.from({ length: particlesCount }).map((_, i) => {
        const px = 50 + ((i * 37 + time * 50 * speed) % (boxW - 20));
        const py = 50 + ((i * 23 + time * 30 * speed) % 100);
        return <circle key={i} cx={px} cy={py} r="4" fill="#f43f5e" />;
      })}

      <text x={40 + boxW / 2} y="185" fill="#38bdf8" fontSize="10" textAnchor="middle" fontWeight="bold">
        আয়তন V = {vol}% | তাপমাত্রা T = {temp} K
      </text>
    </svg>
  );
}

// 12. Prism Dispersion Canvas
function PrismDispersionCanvas({ angle, prismAngle, mu, time }: { angle: number; prismAngle: number; mu: number; time: number }) {
  const width = 360;
  const height = 220;
  const cx = width / 2;
  const cy = height / 2 + 10;
  
  // Prism geometry (Equilateral or user apex angle)
  const pA = (prismAngle * Math.PI) / 180;
  const topX = cx;
  const topY = cy - 70;
  const leftX = cx - 65;
  const leftY = cy + 50;
  const rightX = cx + 65;
  const rightY = cy + 50;

  // Incident ray calculation
  const iRad = (angle * Math.PI) / 180;
  const hitX = cx - 35;
  const hitY = cy - 10;
  const rayStartX = hitX - 70 * Math.cos(iRad * 0.7);
  const rayStartY = hitY + 70 * Math.sin(iRad * 0.7);

  // VIBGYOR Dispersion paths
  const colors = [
    { name: 'Red', hex: '#ef4444', dev: 1.0 },
    { name: 'Orange', hex: '#f97316', dev: 1.08 },
    { name: 'Yellow', hex: '#eab308', dev: 1.15 },
    { name: 'Green', hex: '#22c55e', dev: 1.22 },
    { name: 'Blue', hex: '#06b6d4', dev: 1.30 },
    { name: 'Indigo', hex: '#3b82f6', dev: 1.38 },
    { name: 'Violet', hex: '#8b5cf6', dev: 1.48 }
  ];

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full max-h-[260px]">
      <defs>
        <linearGradient id="prismGlass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#818cf8" stopOpacity="0.1" />
        </linearGradient>
      </defs>

      {/* Triangular Prism */}
      <polygon
        points={`${topX},${topY} ${leftX},${leftY} ${rightX},${rightY}`}
        fill="url(#prismGlass)"
        stroke="#38bdf8"
        strokeWidth="2.5"
      />

      {/* Incident White Light Ray */}
      <line x1={rayStartX} y1={rayStartY} x2={hitX} y2={hitY} stroke="#ffffff" strokeWidth="3" />
      <text x={rayStartX - 5} y={rayStartY - 5} fill="#fff" fontSize="9" fontWeight="bold">শ্বেত আলো (White)</text>

      {/* Dispersed Rays inside and outside */}
      {colors.map((c, idx) => {
        const exitX = cx + 25 + idx * 2.5;
        const exitY = cy - 20 + idx * 6;
        const screenX = width - 20;
        const screenY = cy - 40 + idx * 14;

        return (
          <g key={c.name}>
            {/* Internal Ray */}
            <line x1={hitX} y1={hitY} x2={exitX} y2={exitY} stroke={c.hex} strokeWidth="1.5" opacity="0.8" />
            {/* Emergent Spectrum Ray */}
            <line x1={exitX} y1={exitY} x2={screenX} y2={screenY} stroke={c.hex} strokeWidth="2.5" />
          </g>
        );
      })}

      {/* Target Screen Strip */}
      <rect x={width - 15} y={cy - 45} width="6" height="100" rx="3" fill="#cbd5e1" />
      <text x={width - 12} y={cy + 70} fill="#94a3b8" fontSize="8" textAnchor="middle" fontWeight="bold">পর্দা (Screen)</text>

      <text x={cx} y={height - 12} fill="#38bdf8" fontSize="10" textAnchor="middle" fontWeight="bold">
        আপতন কোণ i₁ = {angle}° | প্রিজম কোণ A = {prismAngle}° | প্রতিসরাঙ্ক μ = {mu.toFixed(2)}
      </text>
    </svg>
  );
}

// 13. Motor & Lorentz Force Canvas
function MotorLorentzForceCanvas({ b, i, time }: { b: number; i: number; time: number }) {
  const width = 360;
  const height = 220;
  const cx = width / 2;
  const cy = height / 2;
  const rotationAngle = (time * (b * i * 35)) % 360;
  const rad = (rotationAngle * Math.PI) / 180;

  // Armature loop coordinates
  const loopW = 70;
  const loopH = 45;
  const x1 = cx - loopW * Math.cos(rad);
  const y1 = cy - loopH * Math.sin(rad);
  const x2 = cx + loopW * Math.cos(rad);
  const y2 = cy + loopH * Math.sin(rad);

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full max-h-[260px]">
      {/* North & South Magnetic Poles */}
      <path d="M 20 60 L 70 60 L 60 160 L 20 160 Z" fill="#ef4444" stroke="#f87171" strokeWidth="1.5" />
      <text x="45" y="115" fill="#fff" fontSize="16" fontWeight="bold" textAnchor="middle">N</text>

      <path d="M 340 60 L 290 60 L 300 160 L 340 160 Z" fill="#3b82f6" stroke="#60a5fa" strokeWidth="1.5" />
      <text x="315" y="115" fill="#fff" fontSize="16" fontWeight="bold" textAnchor="middle">S</text>

      {/* Magnetic Flux Lines B */}
      {[-25, 0, 25].map((offset) => (
        <line key={offset} x1="75" y1={cy + offset} x2="285" y2={cy + offset} stroke="#38bdf8" strokeWidth="1" strokeDasharray="4 4" opacity="0.4" />
      ))}

      {/* Rotating Armature Coil ABCD */}
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#f59e0b" strokeWidth="6" strokeLinecap="round" />
      
      {/* Force Vectors F */}
      <line x1={x1} y1={y1} x2={x1} y2={y1 - 30} stroke="#10b981" strokeWidth="3" markerEnd="url(#arrow)" />
      <text x={x1 - 10} y={y1 - 35} fill="#10b981" fontSize="9" fontWeight="bold">F (Up)</text>

      <line x1={x2} y1={y2} x2={x2} y2={y2 + 30} stroke="#10b981" strokeWidth="3" />
      <text x={x2 - 10} y={y2 + 42} fill="#10b981" fontSize="9" fontWeight="bold">F (Down)</text>

      {/* Center Commutator */}
      <circle cx={cx} cy={cy} r="14" fill="#1e293b" stroke="#f59e0b" strokeWidth="2" />
      
      <text x={cx} y={height - 10} fill="#10b981" fontSize="10" textAnchor="middle" fontWeight="bold">
        ঘূর্ণন বেগ (RPM) ∝ B({b.toFixed(1)}T) × I({i.toFixed(1)}A) | বল F = {(b * i * 0.5).toFixed(2)} N
      </text>
    </svg>
  );
}

// 14. Bimetallic Expansion Canvas
function BimetalThermalExpansionCanvas({ temp, time }: { temp: number; time: number }) {
  const width = 360;
  const height = 220;
  const deflection = Math.max(0, (temp - 273) * 0.18);
  const isCircuitClosed = temp < 360;

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full max-h-[260px]">
      {/* Fixed Support Stand on Left */}
      <rect x="25" y="40" width="20" height="120" rx="3" fill="#475569" />
      
      {/* Bimetallic Strip (Brass = Top yellow, Invar = Bottom blue) */}
      <path
        d={`M 45 80 Q 150 ${80 + deflection * 0.4} 260 ${80 + deflection}`}
        fill="none"
        stroke="#eab308"
        strokeWidth="6"
      />
      <path
        d={`M 45 86 Q 150 ${86 + deflection * 0.4} 260 ${86 + deflection}`}
        fill="none"
        stroke="#38bdf8"
        strokeWidth="6"
      />

      {/* Contact Screw Point */}
      <circle cx="260" cy="98" r="5" fill="#f43f5e" />
      <line x1="260" y1="100" x2="260" y2="135" stroke="#94a3b8" strokeWidth="3" />

      {/* Circuit Indicator Bulb */}
      <circle cx="310" cy="110" r="16" fill={isCircuitClosed ? '#facc15' : '#1e293b'} stroke="#f59e0b" strokeWidth="2" />
      <text x="310" y="114" fill={isCircuitClosed ? '#000' : '#64748b'} fontSize="8" textAnchor="middle" fontWeight="bold">
        {isCircuitClosed ? 'ON 💡' : 'OFF'}
      </text>

      {/* Heat Source Flame */}
      <g transform={`translate(140, 115)`}>
        <path d="M 10 20 Q 15 5 15 0 Q 15 5 20 20 Z" fill="#ef4444" opacity={temp > 290 ? "0.9" : "0.2"} />
        <path d="M 12 20 Q 15 10 15 5 Q 15 10 18 20 Z" fill="#facc15" opacity={temp > 290 ? "0.9" : "0.2"} />
      </g>

      <text x="180" y="185" fill="#38bdf8" fontSize="10" textAnchor="middle" fontWeight="bold">
        উষ্ণতা T = {temp} K ({(temp - 273)}°C) | পাত প্রসারণ নতি = {deflection.toFixed(1)} mm
      </text>
    </svg>
  );
}

// 15. Rutherford Alpha Scattering Canvas
function RutherfordScatteringCanvas({ impact, energy, time }: { impact: number; energy: number; time: number }) {
  const width = 360;
  const height = 220;
  const cx = width / 2;
  const cy = height / 2;

  // Scattering angle based on impact parameter b
  const bNormalized = impact / 60; // 0 to 1
  const thetaDeg = Math.min(170, (1 / (bNormalized + 0.15)) * 18);

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full max-h-[260px]">
      {/* Gold Nucleus (+79e) */}
      <circle cx={cx} cy={cy} r="18" fill="#eab308" stroke="#ca8a04" strokeWidth="3" />
      <text x={cx} y={cy + 4} fill="#000" fontSize="9" fontWeight="bold" textAnchor="middle">Au (+79e)</text>

      {/* Undeviated baseline */}
      <line x1="20" y1={cy - impact} x2={width - 20} y2={cy - impact} stroke="#334155" strokeWidth="1" strokeDasharray="3 3" />

      {/* Hyperbolic Deflection Path */}
      <path
        d={`M 20 ${cy - impact} Q ${cx - 20} ${cy - impact} ${cx + 30 * Math.cos((thetaDeg * Math.PI)/180)} ${cy - impact - 80 * Math.sin((thetaDeg * Math.PI)/180)}`}
        fill="none"
        stroke="#22c55e"
        strokeWidth="3"
      />

      {/* Animated Alpha Particle */}
      {Array.from({ length: 4 }).map((_, i) => {
        const p = ((time * 0.8 + i / 4) % 1);
        const px = 20 + p * 200;
        const py = cy - impact - (p > 0.5 ? Math.pow(p - 0.5, 2) * (thetaDeg * 1.5) : 0);
        return <circle key={i} cx={px} cy={py} r="4" fill="#ef4444" />;
      })}

      {/* Scattering Angle arc */}
      <text x={cx + 60} y={cy - 40} fill="#22c55e" fontSize="10" fontWeight="bold">
        বিক্ষেপণ কোণ θ = {thetaDeg.toFixed(1)}°
      </text>

      <text x={cx} y={height - 10} fill="#eab308" fontSize="10" textAnchor="middle" fontWeight="bold">
        ইমপ্যাক্ট প্যারামিটার b = {impact} fm | কণার গতিশক্তি E = {energy.toFixed(1)} MeV
      </text>
    </svg>
  );
}
