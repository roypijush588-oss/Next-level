import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, Play, FlaskConical, Maximize2, Zap, Radio, Waves, MoveRight, Eye } from 'lucide-react';
import { InteractivePhysicsSimulationController, PhysicsSimType } from './InteractivePhysicsSimulationController';

interface SandboxProps {
  onBack: () => void;
}

const simCategories = [
  {
    title: 'Mechanics & Motion',
    icon: MoveRight,
    color: 'text-blue-500',
    bg: 'bg-blue-50',
    sims: [
      { id: 'mechanics_friction_incline', name: 'Inclined Plane Friction' },
      { id: 'projectile_motion', name: 'Projectile Trajectory' },
      { id: 'newtons_laws_friction', name: "Newton's 2nd Law" },
      { id: 'pendulum_gravity_damping', name: 'Damped Pendulum' },
    ]
  },
  {
    title: 'Optics & Light',
    icon: Eye,
    color: 'text-violet-500',
    bg: 'bg-violet-50',
    sims: [
      { id: 'optics_refraction_tir', name: 'Refraction & TIR' },
      { id: 'optics_prism_dispersion', name: 'Prism Dispersion' },
      { id: 'lens_ray_optics', name: 'Lens Ray Optics' },
    ]
  },
  {
    title: 'Waves & Sound',
    icon: Waves,
    color: 'text-teal-500',
    bg: 'bg-teal-50',
    sims: [
      { id: 'wave_superposition', name: 'Wave Superposition' },
      { id: 'doppler_effect', name: 'Doppler Effect' },
    ]
  },
  {
    title: 'Electromagnetism',
    icon: Zap,
    color: 'text-amber-500',
    bg: 'bg-amber-50',
    sims: [
      { id: 'circuits_ohms_law', name: "Ohm's Law Circuit" },
      { id: 'motor_lorentz_force', name: 'DC Motor & Lorentz Force' },
      { id: 'faradays_induction', name: "Faraday's Induction" },
    ]
  },
  {
    title: 'Modern Physics & Thermo',
    icon: Radio,
    color: 'text-rose-500',
    bg: 'bg-rose-50',
    sims: [
      { id: 'gas_laws_thermo', name: 'Ideal Gas Thermodynamics' },
      { id: 'thermal_bimetal_expansion', name: 'Bimetallic Expansion' },
      { id: 'nuclear_rutherford_scattering', name: 'Rutherford Scattering' }
    ]
  }
];

export function PhysicsSandbox({ onBack }: SandboxProps) {
  const [activeSim, setActiveSim] = useState<PhysicsSimType | null>(null);

  if (activeSim) {
    return (
      <div className="h-full flex flex-col bg-[#07090E] relative z-50 text-white font-sans">
        <div className="flex-shrink-0 pt-12 pb-4 px-4 bg-[#0B1018]/95 backdrop-blur-md border-b border-cyan-500/20 flex items-center justify-between sticky top-0 z-10 shadow-lg">
          <button 
            onClick={() => setActiveSim(null)}
            className="w-10 h-10 rounded-xl bg-[#07090E] border border-cyan-500/30 flex justify-center items-center hover:bg-cyan-500/20 hover:border-cyan-400 transition-all text-cyan-400 shadow-[0_0_10px_rgba(0,217,255,0.1)] active:scale-95"
            title="Return to sandbox catalog"
          >
            <ArrowLeft className="w-5 h-5 text-cyan-400" />
          </button>
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-cyan-500/15 border border-cyan-500/40 flex items-center justify-center text-cyan-400 shadow-[0_0_12px_rgba(0,217,255,0.2)]">
              <FlaskConical className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-display font-bold text-white text-sm sm:text-base tracking-wide flex items-center gap-2">
                Tactical Physics Lab
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-500/20 border border-cyan-500/40 text-cyan-300 uppercase tracking-widest font-normal">
                  ACTIVE MATRIX
                </span>
              </h2>
            </div>
          </div>
          <div className="w-10" />
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-6">
           <InteractivePhysicsSimulationController type={activeSim} />
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-[#07090E] relative z-50 text-white font-sans">
      <div className="flex-shrink-0 pt-12 pb-4 px-4 bg-[#0B1018]/95 backdrop-blur-md border-b border-cyan-500/20 flex items-center justify-between sticky top-0 z-10 shadow-lg">
        <button 
          onClick={onBack}
          className="w-10 h-10 rounded-xl bg-[#07090E] border border-cyan-500/30 flex justify-center items-center hover:bg-cyan-500/20 hover:border-cyan-400 transition-all text-cyan-400 shadow-[0_0_10px_rgba(0,217,255,0.1)] active:scale-95"
          title="Return to previous screen"
        >
          <ArrowLeft className="w-5 h-5 text-cyan-400" />
        </button>
        <div className="flex items-center gap-2">
          <FlaskConical className="w-5 h-5 text-cyan-400 animate-pulse" />
          <h2 className="font-display font-bold text-white text-base tracking-wide">Physics Simulation Sandbox</h2>
        </div>
        <div className="w-10" />
      </div>

      <div className="flex-1 overflow-y-auto p-5">
        <div className="mb-6 bg-gradient-to-br from-[#0B1018] via-[#0F172A] to-[#0B1018] border border-cyan-500/30 rounded-2xl p-6 text-white shadow-[0_0_30px_rgba(0,217,255,0.12)] relative overflow-hidden">
           <div className="absolute top-0 right-0 p-4 opacity-15 pointer-events-none text-cyan-400">
             <FlaskConical className="w-36 h-36" />
           </div>
           <div className="flex items-center gap-2 mb-2">
             <span className="text-[10px] font-mono uppercase tracking-widest text-cyan-400 font-bold bg-cyan-500/10 border border-cyan-500/30 px-2 py-0.5 rounded">
               TACTICAL SIMULATION MATRIX // 15+ ENGINES
             </span>
           </div>
           <h1 className="text-2xl font-bold font-display tracking-tight text-white mb-2 relative z-10 flex items-center gap-2">
             Interactive Physics Labs
             <Zap className="w-5 h-5 text-cyan-400 fill-cyan-400/20" />
           </h1>
           <p className="text-slate-300 text-xs sm:text-sm leading-relaxed max-w-md relative z-10">
             Tactile computational physics engine. Adjust real-time parameters (gravity $g$, mass $m$, friction $\mu$, refractive index $n$, wavelength $\lambda$) to observe live vector mechanics, field dynamics, and numerical readouts.
           </p>
        </div>

        <div className="space-y-6">
          {simCategories.map((cat, i) => (
            <motion.div 
              key={cat.title}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <div className="flex items-center gap-2 mb-3 px-1">
                <cat.icon className={`w-4 h-4 ${cat.color}`} />
                <h3 className="font-mono text-cyan-400 text-xs font-bold tracking-widest uppercase">{cat.title}</h3>
                <span className="text-[10px] font-mono text-slate-500">[{cat.sims.length} SIMS]</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {cat.sims.map((sim) => (
                  <button
                    key={sim.id}
                    onClick={() => setActiveSim(sim.id as PhysicsSimType)}
                    className="flex flex-col text-left bg-[#0B1018]/90 p-4 rounded-xl border border-cyan-500/20 hover:border-cyan-400/60 hover:shadow-[0_0_20px_rgba(0,217,255,0.18)] transition-all active:scale-[0.98] group relative overflow-hidden"
                  >
                    <div className="flex items-center justify-between w-full mb-2">
                      <div className={`w-9 h-9 rounded-lg ${cat.bg.replace('bg-', 'bg-opacity-20 bg-')} ${cat.color} flex justify-center items-center border border-current/30 group-hover:scale-105 transition-transform`}>
                        <Maximize2 className="w-4 h-4" />
                      </div>
                      <span className="text-[10px] font-mono text-cyan-400/70 uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">
                        LAUNCH LAB →
                      </span>
                    </div>
                    <span className="text-xs font-bold text-white group-hover:text-cyan-300 transition-colors leading-tight">
                      {sim.name}
                    </span>
                    <span className="text-[11px] text-slate-400 font-mono mt-1">
                      Live coordinate vector simulation
                    </span>
                  </button>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
        <div className="h-16" />
      </div>
    </div>
  );
}
