// Academic & Scientific Vector Diagram Procedural Generator
// Generates clean, publication-grade SVG educational visuals when AI image quota is exhausted

export interface DiagramOptions {
  aspectRatio?: string;
  style?: string;
  theme?: 'light' | 'dark' | 'notebook';
}

export function generateProceduralDiagram(prompt: string, options: DiagramOptions = {}): { svg: string; title: string; category: string } {
  const p = (prompt || '').toLowerCase();
  const ar = options.aspectRatio || '1:1';
  const isDark = options.theme === 'dark';
  const isNotebook = options.theme === 'notebook';

  let width = 800;
  let height = 600;
  if (ar === '1:1') { width = 640; height = 640; }
  else if (ar === '16:9') { width = 800; height = 450; }
  else if (ar === '4:3') { width = 800; height = 600; }
  else if (ar === '9:16') { width = 450; height = 800; }
  else if (ar === '3:4') { width = 600; height = 800; }

  const bg = isDark ? '#0F172A' : (isNotebook ? '#FAF8F5' : '#FFFFFF');
  const cardBg = isDark ? '#1E293B' : (isNotebook ? '#F3EFEA' : '#F8FAFC');
  const borderCol = isDark ? '#334155' : (isNotebook ? '#E6DFD5' : '#E2E8F0');
  const textCol = isDark ? '#F8FAFC' : '#0F172A';
  const textMuted = isDark ? '#94A3B8' : '#64748B';
  const gridCol = isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)';

  // 1. SOUND WAVE / LONGITUDINAL WAVE
  if (p.includes('sound') || p.includes('wave') || p.includes('longitudinal') || p.includes('compression') || p.includes('tuning fork')) {
    const title = 'Longitudinal Sound Wave: Compressions & Rarefactions';
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="100%" height="100%">
      <rect width="${width}" height="${height}" fill="${bg}"/>
      <defs>
        <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="${gridCol}" stroke-width="1"/>
        </pattern>
        <linearGradient id="compGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#4F46E5" stop-opacity="0.2"/>
          <stop offset="50%" stop-color="#4F46E5" stop-opacity="0.8"/>
          <stop offset="100%" stop-color="#4F46E5" stop-opacity="0.2"/>
        </linearGradient>
        <linearGradient id="blueGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#38BDF8"/>
          <stop offset="100%" stop-color="#0284C7"/>
        </linearGradient>
      </defs>
      <rect width="${width}" height="${height}" fill="url(#grid)"/>
      
      <!-- Card Header -->
      <rect x="24" y="24" width="${width - 48}" height="70" rx="12" fill="${cardBg}" stroke="${borderCol}" stroke-width="1.5"/>
      <text x="44" y="52" font-family="system-ui, -apple-system, sans-serif" font-weight="bold" font-size="16" fill="${textCol}">PHYSICS DIAGRAM : ACOUSTIC & WAVE MECHANICS</text>
      <text x="44" y="74" font-family="system-ui, -apple-system, sans-serif" font-size="12" fill="${textMuted}">Particle Displacement, Pressure Fluctuations, and Wavelength (λ)</text>

      <!-- Tuning Fork Source -->
      <g transform="translate(60, 180)">
        <rect x="0" y="30" width="12" height="100" rx="4" fill="url(#blueGrad)"/>
        <path d="M 6 30 C 6 10, 40 10, 40 30 L 40 110" fill="none" stroke="#0284C7" stroke-width="8" stroke-linecap="round"/>
        <path d="M 6 30 C 6 10, -28 10, -28 30 L -28 110" fill="none" stroke="#0284C7" stroke-width="8" stroke-linecap="round"/>
        <rect x="2" y="110" width="8" height="60" rx="2" fill="#64748B"/>
        <!-- Vibration lines -->
        <path d="M -36 50 C -42 70, -42 90, -36 110" stroke="#38BDF8" stroke-width="2" stroke-dasharray="3,3" fill="none"/>
        <path d="M 48 50 C 54 70, 54 90, 48 110" stroke="#38BDF8" stroke-width="2" stroke-dasharray="3,3" fill="none"/>
        <text x="6" y="195" font-family="system-ui, -apple-system, sans-serif" font-size="11" font-weight="bold" fill="${textCol}" text-anchor="middle">Vibrating Fork</text>
      </g>

      <!-- Wave Medium & Compressions/Rarefactions -->
      <g transform="translate(180, 150)">
        <!-- Wave boundary box -->
        <rect x="0" y="0" width="${Math.max(width - 220, 380)}" height="130" rx="8" fill="${cardBg}" stroke="${borderCol}" stroke-width="1"/>
        
        <!-- Repeating Compressions and Rarefactions -->
        ${[0, 1, 2].map(i => {
          const offset = i * 160;
          return `
            <!-- Compression zone ${i + 1} -->
            <rect x="${offset + 20}" y="10" width="60" height="110" rx="4" fill="url(#compGrad)"/>
            <!-- Dense particle lines -->
            <line x1="${offset + 25}" y1="15" x2="${offset + 25}" y2="115" stroke="#4F46E5" stroke-width="3" opacity="0.9"/>
            <line x1="${offset + 35}" y1="15" x2="${offset + 35}" y2="115" stroke="#4F46E5" stroke-width="3" opacity="0.9"/>
            <line x1="${offset + 45}" y1="15" x2="${offset + 45}" y2="115" stroke="#4F46E5" stroke-width="3" opacity="0.9"/>
            <line x1="${offset + 55}" y1="15" x2="${offset + 55}" y2="115" stroke="#4F46E5" stroke-width="3" opacity="0.9"/>
            <line x1="${offset + 65}" y1="15" x2="${offset + 65}" y2="115" stroke="#4F46E5" stroke-width="3" opacity="0.9"/>
            <text x="${offset + 50}" y="145" font-family="system-ui, -apple-system, sans-serif" font-size="10" font-weight="bold" fill="#4F46E5" text-anchor="middle">Compression (C)</text>

            <!-- Rarefaction zone ${i + 1} -->
            <line x1="${offset + 100}" y1="20" x2="${offset + 100}" y2="110" stroke="#94A3B8" stroke-width="1.5" stroke-dasharray="2,2"/>
            <line x1="${offset + 130}" y1="20" x2="${offset + 130}" y2="110" stroke="#94A3B8" stroke-width="1.5" stroke-dasharray="2,2"/>
            <text x="${offset + 120}" y="145" font-family="system-ui, -apple-system, sans-serif" font-size="10" font-weight="bold" fill="${textMuted}" text-anchor="middle">Rarefaction (R)</text>
          `;
        }).join('')}

        <!-- Wavelength arrow (lambda) -->
        <g transform="translate(50, -25)">
          <line x1="0" y1="10" x2="160" y2="10" stroke="#10B981" stroke-width="2.5"/>
          <polygon points="0,10 8,6 8,14" fill="#10B981"/>
          <polygon points="160,10 152,6 152,14" fill="#10B981"/>
          <text x="80" y="5" font-family="system-ui, -apple-system, sans-serif" font-size="12" font-weight="bold" fill="#10B981" text-anchor="middle">Wavelength (λ) = Distance (C to C)</text>
        </g>
      </g>

      <!-- Sine Curve Graph (Pressure vs Distance) -->
      <g transform="translate(60, ${height - 230})">
        <rect x="0" y="0" width="${width - 120}" height="140" rx="10" fill="${cardBg}" stroke="${borderCol}" stroke-width="1"/>
        <text x="16" y="24" font-family="system-ui, -apple-system, sans-serif" font-size="11" font-weight="bold" fill="${textCol}">Pressure Curve Representation : ΔP(x, t) = ΔP_max · sin(kx - ωt)</text>
        
        <!-- Zero Axis -->
        <line x1="50" y1="80" x2="${width - 180}" y2="80" stroke="${borderCol}" stroke-width="1.5"/>
        <text x="45" y="84" font-family="system-ui, -apple-system, sans-serif" font-size="10" fill="${textMuted}" text-anchor="end">P₀ (Equilibrium)</text>
        
        <!-- Smooth Sine wave path -->
        <path d="M 60 80 Q 100 30, 140 80 T 220 80 T 300 80 T 380 80 T 460 80 T 540 80" fill="none" stroke="#6366F1" stroke-width="3"/>
        
        <!-- Peak & Trough Labels -->
        <circle cx="100" cy="40" r="4" fill="#EF4444"/>
        <text x="100" y="32" font-family="system-ui, -apple-system, sans-serif" font-size="9" font-weight="bold" fill="#EF4444" text-anchor="middle">+ΔP (Max Density)</text>
        
        <circle cx="180" cy="120" r="4" fill="#3B82F6"/>
        <text x="180" y="134" font-family="system-ui, -apple-system, sans-serif" font-size="9" font-weight="bold" fill="#3B82F6" text-anchor="middle">-ΔP (Min Density)</text>
      </g>

      <!-- Formula Specs Footer -->
      <g transform="translate(60, ${height - 60})">
        <rect x="0" y="0" width="${width - 120}" height="38" rx="8" fill="${isDark ? '#1E1B4B' : '#EEF2FF'}" stroke="#C7D2FE" stroke-width="1"/>
        <text x="${(width - 120) / 2}" y="24" font-family="ui-monospace, monospace" font-size="12" font-weight="bold" fill="#4338CA" text-anchor="middle">v = f · λ   |   Speed of Sound: v_solid > v_liquid > v_gas   |   f = 1/T</text>
      </g>
    </svg>`;
    return { svg, title, category: 'Physics / Acoustics' };
  }

  // 2. OPTICS / CONVEX LENS RAY TRACING
  if (p.includes('optic') || p.includes('lens') || p.includes('light') || p.includes('refraction') || p.includes('focal') || p.includes('ray')) {
    const title = 'Optics: Convex Lens Ray Diagram & Image Formation';
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="100%" height="100%">
      <rect width="${width}" height="${height}" fill="${bg}"/>
      <defs>
        <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="${gridCol}" stroke-width="1"/>
        </pattern>
        <linearGradient id="lensGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#38BDF8" stop-opacity="0.3"/>
          <stop offset="50%" stop-color="#38BDF8" stop-opacity="0.8"/>
          <stop offset="100%" stop-color="#38BDF8" stop-opacity="0.3"/>
        </linearGradient>
      </defs>
      <rect width="${width}" height="${height}" fill="url(#grid)"/>

      <!-- Header -->
      <rect x="24" y="24" width="${width - 48}" height="70" rx="12" fill="${cardBg}" stroke="${borderCol}" stroke-width="1.5"/>
      <text x="44" y="52" font-family="system-ui, -apple-system, sans-serif" font-weight="bold" font-size="16" fill="${textCol}">GEOMETRIC OPTICS : CONVEX LENS RAY TRACING</text>
      <text x="44" y="74" font-family="system-ui, -apple-system, sans-serif" font-size="12" fill="${textMuted}">Principal Axis, Focal Points (F₁, F₂), and Real Inverted Image Formation</text>

      <g transform="translate(${width / 2}, ${height / 2 + 20})">
        <!-- Principal Axis -->
        <line x1="${-width/2 + 40}" y1="0" x2="${width/2 - 40}" y2="0" stroke="${textMuted}" stroke-width="2"/>
        <text x="${width/2 - 45}" y="-8" font-family="system-ui, -apple-system, sans-serif" font-size="11" fill="${textMuted}">Principal Axis</text>

        <!-- Convex Lens -->
        <path d="M -15 -160 C 25 -80, 25 80, -15 160 C -55 80, -55 -80, -15 -160 Z" fill="url(#lensGrad)" stroke="#0284C7" stroke-width="2.5"/>
        <line x1="-15" y1="-170" x2="-15" y2="170" stroke="#0284C7" stroke-width="1" stroke-dasharray="4,4"/>
        <text x="-15" y="185" font-family="system-ui, -apple-system, sans-serif" font-size="11" font-weight="bold" fill="#0284C7" text-anchor="middle">Optical Center (O)</text>

        <!-- Cardinal Points (2F1, F1, O, F2, 2F2) -->
        <circle cx="-180" cy="0" r="4" fill="#EF4444"/>
        <text x="-180" y="20" font-family="system-ui, -apple-system, sans-serif" font-size="11" font-weight="bold" fill="${textCol}" text-anchor="middle">2F₁</text>

        <circle cx="-90" cy="0" r="4" fill="#EF4444"/>
        <text x="-90" y="20" font-family="system-ui, -apple-system, sans-serif" font-size="11" font-weight="bold" fill="${textCol}" text-anchor="middle">F₁</text>

        <circle cx="60" cy="0" r="4" fill="#10B981"/>
        <text x="60" y="20" font-family="system-ui, -apple-system, sans-serif" font-size="11" font-weight="bold" fill="${textCol}" text-anchor="middle">F₂</text>

        <circle cx="150" cy="0" r="4" fill="#10B981"/>
        <text x="150" y="20" font-family="system-ui, -apple-system, sans-serif" font-size="11" font-weight="bold" fill="${textCol}" text-anchor="middle">2F₂</text>

        <!-- Object Arrow (Between 2F1 and F1) -->
        <g transform="translate(-130, 0)">
          <line x1="0" y1="0" x2="0" y2="-90" stroke="#4F46E5" stroke-width="4"/>
          <polygon points="0,-90 -6,-78 6,-78" fill="#4F46E5"/>
          <text x="0" y="-100" font-family="system-ui, -apple-system, sans-serif" font-size="11" font-weight="bold" fill="#4F46E5" text-anchor="middle">Object (AB)</text>
        </g>

        <!-- Ray 1: Parallel to Axis -> Through F2 -->
        <line x1="-130" y1="-90" x2="-15" y2="-90" stroke="#EA580C" stroke-width="2.5"/>
        <polygon points="-75,-90 -65,-94 -65,-86" fill="#EA580C"/>
        <line x1="-15" y1="-90" x2="220" y2="150" stroke="#EA580C" stroke-width="2.5"/>
        <polygon points="70,0 78,-5 74,4" fill="#EA580C"/>

        <!-- Ray 2: Through Optical Center (Undeviated) -->
        <line x1="-130" y1="-90" x2="220" y2="150" stroke="#8B5CF6" stroke-width="2.5"/>
        <polygon points="-70,-48 -60,-52 -62,-44" fill="#8B5CF6"/>

        <!-- Real Inverted Image Arrow (Beyond 2F2) -->
        <g transform="translate(195, 0)">
          <line x1="0" y1="0" x2="0" y2="135" stroke="#10B981" stroke-width="4"/>
          <polygon points="0,135 -6,123 6,123" fill="#10B981"/>
          <text x="0" y="155" font-family="system-ui, -apple-system, sans-serif" font-size="11" font-weight="bold" fill="#10B981" text-anchor="middle">Image (A'B') Real &amp; Inverted</text>
        </g>
      </g>

      <!-- Lens Formula Box -->
      <g transform="translate(40, ${height - 65})">
        <rect x="0" y="0" width="${width - 80}" height="42" rx="8" fill="${isDark ? '#064E3B' : '#ECFDF5'}" stroke="#A7F3D0" stroke-width="1"/>
        <text x="${(width - 80) / 2}" y="26" font-family="ui-monospace, monospace" font-size="12" font-weight="bold" fill="#047857" text-anchor="middle">Lens Formula: 1/f = 1/v - 1/u   |   Magnification m = h'/h = v/u   |   Power P = 1/f (m)</text>
      </g>
    </svg>`;
    return { svg, title, category: 'Physics / Optics' };
  }

  // 3. BIOLOGY: CELL STRUCTURE OR DNA
  if (p.includes('cell') || p.includes('dna') || p.includes('organelle') || p.includes('biology') || p.includes('mitochondria') || p.includes('nucleus')) {
    const title = 'Biology: Cell Organelles & Cellular Architecture';
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="100%" height="100%">
      <rect width="${width}" height="${height}" fill="${bg}"/>
      <defs>
        <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="${gridCol}" stroke-width="1"/>
        </pattern>
        <radialGradient id="cytoGrad" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#FDF4FF"/>
          <stop offset="100%" stop-color="#F5D0FE"/>
        </radialGradient>
        <radialGradient id="nucGrad" cx="40%" cy="40%" r="60%">
          <stop offset="0%" stop-color="#818CF8"/>
          <stop offset="100%" stop-color="#4338CA"/>
        </radialGradient>
      </defs>
      <rect width="${width}" height="${height}" fill="url(#grid)"/>

      <rect x="24" y="24" width="${width - 48}" height="70" rx="12" fill="${cardBg}" stroke="${borderCol}" stroke-width="1.5"/>
      <text x="44" y="52" font-family="system-ui, -apple-system, sans-serif" font-weight="bold" font-size="16" fill="${textCol}">BIOLOGICAL CELL STRUCTURE &amp; ORGANELLES</text>
      <text x="44" y="74" font-family="system-ui, -apple-system, sans-serif" font-size="12" fill="${textMuted}">Nucleus, Mitochondria (ATP Synthesis), Endoplasmic Reticulum &amp; Ribosomes</text>

      <g transform="translate(${width/2 - 40}, ${height/2 + 20})">
        <!-- Outer Cell Membrane -->
        <ellipse cx="0" cy="0" rx="200" ry="160" fill="url(#cytoGrad)" stroke="#C084FC" stroke-width="4"/>
        
        <!-- Nucleus -->
        <ellipse cx="-40" cy="-20" rx="65" ry="60" fill="url(#nucGrad)" stroke="#3730A3" stroke-width="3"/>
        <!-- Nucleolus -->
        <circle cx="-45" cy="-25" r="22" fill="#312E81"/>
        <text x="-40" y="-85" font-family="system-ui, -apple-system, sans-serif" font-size="10" font-weight="bold" fill="#4338CA" text-anchor="middle">Nucleus (Genetic DNA)</text>

        <!-- Mitochondria -->
        <g transform="translate(90, -40) rotate(25)">
          <ellipse cx="0" cy="0" rx="40" ry="20" fill="#FB923C" stroke="#C2410C" stroke-width="2"/>
          <path d="M -30 0 Q -20 -12, -10 0 T 10 0 T 30 0" fill="none" stroke="#FFF7ED" stroke-width="2.5"/>
          <text x="0" y="-28" font-family="system-ui, -apple-system, sans-serif" font-size="9" font-weight="bold" fill="#C2410C" text-anchor="middle">Mitochondrion</text>
        </g>

        <!-- Golgi Apparatus -->
        <g transform="translate(60, 60)">
          <path d="M -30 -10 Q 0 -20, 30 -10" stroke="#EC4899" stroke-width="5" stroke-linecap="round" fill="none"/>
          <path d="M -35 0 Q 0 -10, 35 0" stroke="#EC4899" stroke-width="5" stroke-linecap="round" fill="none"/>
          <path d="M -30 10 Q 0 0, 30 10" stroke="#EC4899" stroke-width="5" stroke-linecap="round" fill="none"/>
          <text x="0" y="30" font-family="system-ui, -apple-system, sans-serif" font-size="9" font-weight="bold" fill="#DB2777" text-anchor="middle">Golgi Body</text>
        </g>

        <!-- Ribosomes (Dots) -->
        <circle cx="-110" cy="60" r="3" fill="#6366F1"/>
        <circle cx="-125" cy="45" r="3" fill="#6366F1"/>
        <circle cx="-95" cy="80" r="3" fill="#6366F1"/>
        <circle cx="20" cy="-90" r="3" fill="#6366F1"/>
        <text x="-120" y="100" font-family="system-ui, -apple-system, sans-serif" font-size="9" font-weight="bold" fill="#4F46E5">Ribosomes (Protein Synthesis)</text>
      </g>

      <!-- Legend Footer -->
      <g transform="translate(40, ${height - 65})">
        <rect x="0" y="0" width="${width - 80}" height="42" rx="8" fill="${isDark ? '#3B0764' : '#FAF5FF'}" stroke="#E9D5FF" stroke-width="1"/>
        <text x="${(width - 80) / 2}" y="26" font-family="system-ui, -apple-system, sans-serif" font-size="11" font-weight="bold" fill="#7E22CE" text-anchor="middle">Cellular Respiration: C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O + 38 ATP</text>
      </g>
    </svg>`;
    return { svg, title, category: 'Biology / Cytology' };
  }

  // 4. CHEMISTRY: ATOM BOHR MODEL & MOLECULES
  if (p.includes('chem') || p.includes('atom') || p.includes('bohr') || p.includes('molecule') || p.includes('electron') || p.includes('reaction')) {
    const title = 'Chemistry: Atomic Shell Model & Electron Configuration';
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="100%" height="100%">
      <rect width="${width}" height="${height}" fill="${bg}"/>
      <defs>
        <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="${gridCol}" stroke-width="1"/>
        </pattern>
        <radialGradient id="nucCore" cx="40%" cy="40%" r="60%">
          <stop offset="0%" stop-color="#F87171"/>
          <stop offset="100%" stop-color="#DC2626"/>
        </radialGradient>
      </defs>
      <rect width="${width}" height="${height}" fill="url(#grid)"/>

      <rect x="24" y="24" width="${width - 48}" height="70" rx="12" fill="${cardBg}" stroke="${borderCol}" stroke-width="1.5"/>
      <text x="44" y="52" font-family="system-ui, -apple-system, sans-serif" font-weight="bold" font-size="16" fill="${textCol}">CHEMISTRY : BOHR ATOMIC STRUCTURE</text>
      <text x="44" y="74" font-family="system-ui, -apple-system, sans-serif" font-size="12" fill="${textMuted}">Nucleus (Protons + Neutrons), Electron Energy Shells (K, L, M: 2n²)</text>

      <g transform="translate(${width/2}, ${height/2 + 20})">
        <!-- Shells -->
        <circle cx="0" cy="0" r="60" fill="none" stroke="#60A5FA" stroke-width="1.5" stroke-dasharray="4,4"/>
        <text x="0" y="-65" font-family="system-ui, -apple-system, sans-serif" font-size="10" font-weight="bold" fill="#2563EB" text-anchor="middle">K Shell (n=1, max 2e⁻)</text>

        <circle cx="0" cy="0" r="110" fill="none" stroke="#818CF8" stroke-width="1.5" stroke-dasharray="4,4"/>
        <text x="0" y="-115" font-family="system-ui, -apple-system, sans-serif" font-size="10" font-weight="bold" fill="#4F46E5" text-anchor="middle">L Shell (n=2, max 8e⁻)</text>

        <circle cx="0" cy="0" r="160" fill="none" stroke="#C084FC" stroke-width="1.5" stroke-dasharray="4,4"/>
        <text x="0" y="-165" font-family="system-ui, -apple-system, sans-serif" font-size="10" font-weight="bold" fill="#9333EA" text-anchor="middle">M Shell (Valence Shell)</text>

        <!-- Nucleus -->
        <circle cx="0" cy="0" r="28" fill="url(#nucCore)" stroke="#991B1B" stroke-width="2"/>
        <text x="0" y="4" font-family="system-ui, -apple-system, sans-serif" font-size="10" font-weight="bold" fill="#FFFFFF" text-anchor="middle">p⁺ + n⁰</text>

        <!-- K Shell Electrons (2) -->
        <circle cx="0" cy="60" r="5" fill="#3B82F6"/>
        <circle cx="0" cy="-60" r="5" fill="#3B82F6"/>

        <!-- L Shell Electrons (8) -->
        ${[0, 45, 90, 135, 180, 225, 270, 315].map(deg => {
          const rad = (deg * Math.PI) / 180;
          const x = Math.round(Math.cos(rad) * 110);
          const y = Math.round(Math.sin(rad) * 110);
          return `<circle cx="${x}" cy="${y}" r="5" fill="#6366F1"/>`;
        }).join('')}

        <!-- M Shell Valence Electrons (4) -->
        <circle cx="160" cy="0" r="6" fill="#A855F7"/>
        <circle cx="-160" cy="0" r="6" fill="#A855F7"/>
        <circle cx="0" cy="160" r="6" fill="#A855F7"/>
        <circle cx="0" cy="-160" r="6" fill="#A855F7"/>
      </g>

      <!-- Footer Formula -->
      <g transform="translate(40, ${height - 65})">
        <rect x="0" y="0" width="${width - 80}" height="42" rx="8" fill="${isDark ? '#172554' : '#EFF6FF'}" stroke="#BFDBFE" stroke-width="1"/>
        <text x="${(width - 80) / 2}" y="26" font-family="ui-monospace, monospace" font-size="12" font-weight="bold" fill="#1D4ED8" text-anchor="middle">Bohr Radius r_n = (n²h²)/(4π²me²)   |   Shell Capacity = 2n²   |   ΔE = hν = hc/λ</text>
      </g>
    </svg>`;
    return { svg, title, category: 'Chemistry / Atomic Physics' };
  }

  // 5. DEFAULT / GENERIC SCIENTIFIC CONCEPT SCHEMATIC
  const title = `Scientific Concept Schematic: ${prompt.slice(0, 40)}`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="100%" height="100%">
    <rect width="${width}" height="${height}" fill="${bg}"/>
    <defs>
      <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
        <path d="M 20 0 L 0 0 0 20" fill="none" stroke="${gridCol}" stroke-width="1"/>
      </pattern>
      <linearGradient id="primaryGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#4F46E5"/>
        <stop offset="100%" stop-color="#06B6D4"/>
      </linearGradient>
    </defs>
    <rect width="${width}" height="${height}" fill="url(#grid)"/>

    <rect x="24" y="24" width="${width - 48}" height="70" rx="12" fill="${cardBg}" stroke="${borderCol}" stroke-width="1.5"/>
    <text x="44" y="52" font-family="system-ui, -apple-system, sans-serif" font-weight="bold" font-size="16" fill="${textCol}">ACADEMIC CONCEPT SCHEMATIC</text>
    <text x="44" y="74" font-family="system-ui, -apple-system, sans-serif" font-size="12" fill="${textMuted}">${prompt.slice(0, 60)}...</text>

    <!-- 3 Flow / Pillar Stages -->
    <g transform="translate(40, 140)">
      <!-- Stage 1 -->
      <g transform="translate(0, 0)">
        <rect x="0" y="0" width="${(width - 160) / 3}" height="240" rx="12" fill="${cardBg}" stroke="${borderCol}" stroke-width="1.5"/>
        <rect x="16" y="16" width="36" height="36" rx="8" fill="#4F46E5"/>
        <text x="34" y="39" font-family="system-ui, -apple-system, sans-serif" font-size="14" font-weight="bold" fill="#FFFFFF" text-anchor="middle">01</text>
        <text x="16" y="80" font-family="system-ui, -apple-system, sans-serif" font-size="14" font-weight="bold" fill="${textCol}">Initial State</text>
        <text x="16" y="105" font-family="system-ui, -apple-system, sans-serif" font-size="11" fill="${textMuted}">Foundational inputs, hypothesis, or energetic baseline</text>
        <circle cx="${(width - 160) / 6}" cy="180" r="35" fill="none" stroke="#4F46E5" stroke-width="3"/>
        <text x="${(width - 160) / 6}" y="185" font-family="system-ui, -apple-system, sans-serif" font-size="12" font-weight="bold" fill="#4F46E5" text-anchor="middle">INPUT</text>
      </g>

      <!-- Arrow 1 -->
      <g transform="translate(${(width - 160) / 3 + 10}, 120)">
        <line x1="0" y1="0" x2="20" y2="0" stroke="#6366F1" stroke-width="3"/>
        <polygon points="20,0 12,-5 12,5" fill="#6366F1"/>
      </g>

      <!-- Stage 2 -->
      <g transform="translate(${(width - 160) / 3 + 40}, 0)">
        <rect x="0" y="0" width="${(width - 160) / 3}" height="240" rx="12" fill="${cardBg}" stroke="${borderCol}" stroke-width="1.5"/>
        <rect x="16" y="16" width="36" height="36" rx="8" fill="#06B6D4"/>
        <text x="34" y="39" font-family="system-ui, -apple-system, sans-serif" font-size="14" font-weight="bold" fill="#FFFFFF" text-anchor="middle">02</text>
        <text x="16" y="80" font-family="system-ui, -apple-system, sans-serif" font-size="14" font-weight="bold" fill="${textCol}">Mechanism</text>
        <text x="16" y="105" font-family="system-ui, -apple-system, sans-serif" font-size="11" fill="${textMuted}">Transformation, physical reaction, or catalytic law</text>
        <circle cx="${(width - 160) / 6}" cy="180" r="35" fill="none" stroke="#06B6D4" stroke-width="3"/>
        <text x="${(width - 160) / 6}" y="185" font-family="system-ui, -apple-system, sans-serif" font-size="12" font-weight="bold" fill="#06B6D4" text-anchor="middle">PROCESS</text>
      </g>

      <!-- Arrow 2 -->
      <g transform="translate(${2 * (width - 160) / 3 + 50}, 120)">
        <line x1="0" y1="0" x2="20" y2="0" stroke="#06B6D4" stroke-width="3"/>
        <polygon points="20,0 12,-5 12,5" fill="#06B6D4"/>
      </g>

      <!-- Stage 3 -->
      <g transform="translate(${2 * (width - 160) / 3 + 80}, 0)">
        <rect x="0" y="0" width="${(width - 160) / 3}" height="240" rx="12" fill="${cardBg}" stroke="${borderCol}" stroke-width="1.5"/>
        <rect x="16" y="16" width="36" height="36" rx="8" fill="#10B981"/>
        <text x="34" y="39" font-family="system-ui, -apple-system, sans-serif" font-size="14" font-weight="bold" fill="#FFFFFF" text-anchor="middle">03</text>
        <text x="16" y="80" font-family="system-ui, -apple-system, sans-serif" font-size="14" font-weight="bold" fill="${textCol}">Final Yield</text>
        <text x="16" y="105" font-family="system-ui, -apple-system, sans-serif" font-size="11" fill="${textMuted}">Derived equilibrium, product, or measured quantity</text>
        <circle cx="${(width - 160) / 6}" cy="180" r="35" fill="none" stroke="#10B981" stroke-width="3"/>
        <text x="${(width - 160) / 6}" y="185" font-family="system-ui, -apple-system, sans-serif" font-size="12" font-weight="bold" fill="#10B981" text-anchor="middle">OUTPUT</text>
      </g>
    </g>

    <!-- Formula / Summary Callout -->
    <g transform="translate(40, ${height - 90})">
      <rect x="0" y="0" width="${width - 80}" height="60" rx="10" fill="${isDark ? '#1E1B4B' : '#EEF2FF'}" stroke="#C7D2FE" stroke-width="1"/>
      <text x="24" y="26" font-family="system-ui, -apple-system, sans-serif" font-size="12" font-weight="bold" fill="#4338CA">KEY SCIENTIFIC PRINCIPLE :</text>
      <text x="24" y="46" font-family="system-ui, -apple-system, sans-serif" font-size="11" fill="${textCol}">System obeys conservation of energy &amp; mass across all discrete functional transformation states.</text>
    </g>
  </svg>`;
  return { svg, title, category: 'Scientific Schematic' };
}
