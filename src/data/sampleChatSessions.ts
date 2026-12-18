import { ChatMessage } from '../types';
import { SubjectKey } from '../utils/chatUtils';

export interface ChatSession {
  id: string;
  userId?: string;
  title: string;
  preview: string;
  subject: SubjectKey;
  date: string;
  timestamp: number;
  isPinned: boolean;
  folder?: string;
  isBookmarked: boolean;
  messages: ChatMessage[];
  updatedAt?: string;
  createdAt?: string;
}

export const DEFAULT_FOLDERS: string[] = [
  'Madhyamik 2026',
  'Revision',
  'Important Questions',
  'Doubts',
  'Personal'
];

const now = Date.now();
const hour = 3600 * 1000;
const day = 24 * 3600 * 1000;

export const INITIAL_SAMPLE_SESSIONS: ChatSession[] = [
  {
    id: 'session_physics_optics',
    title: 'Convex Lens Ray Tracing & Snell’s Law',
    preview: 'Calculated focal length f = 15cm with step-by-step ray refraction matrix and labeled diagram.',
    subject: 'Physics',
    date: 'Today, 10:24 AM',
    timestamp: now - (2 * hour),
    isPinned: true,
    isBookmarked: true,
    folder: 'Madhyamik 2026',
    messages: [
      {
        id: 'msg_optics_1',
        sender: 'user',
        text: 'Explain Snell\'s law and show how light rays refract through a convex lens when the object is between F and 2F with a diagram.',
        date: new Date(now - (2 * hour)).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      },
      {
        id: 'msg_optics_2',
        sender: 'ai',
        text: `## ✳️ Ray Optics & Refraction: Convex Lens Analysis

### 1. Snell's Law Foundation
When a ray of light passes from an optically rarer medium (air, $n_1$) into a denser medium (glass, $n_2$), it bends towards the normal according to Snell's Law:

$$\\frac{\\sin i}{\\sin r} = \\frac{n_2}{n_1} = n_{21}$$

---

### 2. Object Placement: Between $F$ and $2F$
When an object of height $h_o$ is placed between the focal point ($F$) and twice the focal length ($2F$) of a biconvex lens:

* **Ray 1:** Parallel to the principal axis $\\rightarrow$ passes through the focal point $F_2$ on the opposite side.
* **Ray 2:** Passes straight through the optical center ($O$) without deviation.
* **Image Characteristics:** 
  1. Real and Inverted
  2. Magnified ($m > 1$)
  3. Located beyond $2F_2$

---

### 📦 Key Formula & Numerical Specification
$$\\frac{1}{f} = \\frac{1}{v} - \\frac{1}{u}, \\quad m = \\frac{v}{u} = \\frac{h_i}{h_o}$$

| Parameter | Sign Convention | Value in Typical Lab Setup |
| :--- | :--- | :--- |
| Object Distance ($u$) | Negative ($-$) | $-25\\text{ cm}$ |
| Focal Length ($f$) | Positive ($+$) | $+15\\text{ cm}$ |
| Image Distance ($v$) | Positive ($+$) | $+37.5\\text{ cm}$ (Beyond $2F$) |
| Magnification ($m$) | Negative ($-$) | $-1.5$ (Enlarged) |

---

### ☁️ Prerequisite Conditions
1. Monochromatic light source (prevents chromatic aberration).
2. Thin paraxial ray approximation ($\sin\\theta \\approx \\theta$).`,
        date: new Date(now - (2 * hour) + 10000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        diagram: {
          title: 'Ray Optics: Convex Lens (Object between F & 2F)',
          diagramType: 'ray_optics',
          subject: 'Physics',
          labels: [
            { text: 'Object (h_o)', x: 22, y: 38, pointerDirection: 'right', description: 'Positioned between F and 2F' },
            { text: 'Principal Axis', x: 50, y: 52, pointerDirection: 'none', description: 'Optical central symmetry line' },
            { text: 'Convex Lens', x: 50, y: 15, pointerDirection: 'bottom', description: 'Biconvex refracting element' },
            { text: 'Focal Point (F₂)', x: 68, y: 56, pointerDirection: 'top', description: 'Focus on opposite side' },
            { text: 'Real Inverted Image (h_i)', x: 86, y: 72, pointerDirection: 'left', description: 'Magnified image formed beyond 2F' }
          ]
        },
        flashcards: [
          {
            id: 'fc_optics_1',
            question: 'What is Snell\'s Law formula for refractive index?',
            answer: 'n = sin(i) / sin(r) = n₂ / n₁'
          },
          {
            id: 'fc_optics_2',
            question: 'What type of image is formed when object is between F and 2F in a convex lens?',
            answer: 'Real, inverted, and magnified (formed beyond 2F).'
          }
        ]
      }
    ]
  },
  {
    id: 'session_chem_organic',
    title: 'Organic Chemistry IUPAC Nomenclature & Alkanes',
    preview: 'Rules for longest carbon chain identification, numbering priority, and branched isomer naming.',
    subject: 'Chemistry',
    date: 'Yesterday, 4:15 PM',
    timestamp: now - (1 * day) - (3 * hour),
    isPinned: true,
    isBookmarked: false,
    folder: 'Revision',
    messages: [
      {
        id: 'msg_chem_1',
        sender: 'user',
        text: 'Give me the complete step-by-step rules for naming branched alkanes with IUPAC nomenclature.',
        date: new Date(now - (1 * day) - (3 * hour)).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      },
      {
        id: 'msg_chem_2',
        sender: 'ai',
        text: `## ✳️ IUPAC Nomenclature Rules for Saturated Hydrocarbons

### 1. Core Systematic Framework
1. **Find the Longest Carbon Chain:** Identify the longest continuous chain of carbon atoms. This sets the root parent name (methane, ethane, propane, butane, pentane, hexane, heptane, octane).
2. **Numbering the Main Chain:** Number the chain from the end that gives substituents (branches) the lowest possible locant numbers (Lowest Sum Rule).
3. **Alphabetical Ordering:** If multiple alkyl substituents exist (e.g. methyl, ethyl), list them alphabetically before the root parent name (*ethyl before methyl*). Ignore prefixes like *di-*, *tri-*, *tetra-* when alphabetizing.
4. **Hyphens & Commas:** Separate numbers from words with hyphens (e.g. \`2-methyl\`), and numbers from numbers with commas (e.g. \`2,2-dimethyl\`).

---

### 📦 Homologous Series Comparison Table
| Alkane Family | Molecular Formula | IUPAC Name | Structural Formula |
| :--- | :--- | :--- | :--- |
| Methane | $\\text{CH}_4$ | Methane | $\\text{CH}_4$ |
| Ethane | $\\text{C}_2\\text{H}_6$ | Ethane | $\\text{CH}_3-\\text{CH}_3$ |
| Propane | $\\text{C}_3\\text{H}_8$ | Propane | $\\text{CH}_3-\\text{CH}_2-\\text{CH}_3$ |
| Butane | $\\text{C}_4\\text{H}_{10}$ | Butane | $\\text{CH}_3-(\\text{CH}_2)_2-\\text{CH}_3$ |
| 2-Methylpropane | $\\text{C}_4\\text{H}_{10}$ | Isobutane / 2-Methylpropane | $\\text{CH}_3-\\text{CH}(\\text{CH}_3)-\\text{CH}_3$ |`,
        date: new Date(now - (1 * day) - (3 * hour) + 8000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        cheatsheet: {
          title: 'IUPAC Naming Priority Cheatsheet',
          keyRules: [
            'Longest continuous carbon backbone first',
            'Lowest locant numbers for branches',
            'Alphabetical prefix sorting (ethyl before methyl)',
            'Use di-, tri- for multiple identical groups'
          ]
        }
      }
    ]
  },
  {
    id: 'session_bio_mitosis',
    title: 'Cell Division: Mitosis Stages & Chromosomes',
    preview: 'Prophase, Metaphase, Anaphase, Telophase, and Cytokinesis breakdown with spindle fiber mechanisms.',
    subject: 'Biology',
    date: 'Yesterday, 11:30 AM',
    timestamp: now - (1 * day) - (8 * hour),
    isPinned: false,
    isBookmarked: true,
    folder: 'Important Questions',
    messages: [
      {
        id: 'msg_bio_1',
        sender: 'user',
        text: 'Explain the 4 stages of Mitosis and how sister chromatids separate during Anaphase.',
        date: new Date(now - (1 * day) - (8 * hour)).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      },
      {
        id: 'msg_bio_2',
        sender: 'ai',
        text: `## ✳️ Mitosis: Equational Cell Division in Eukaryotes

### 1. Purpose of Mitosis
Mitosis produces two genetically identical diploid ($2n$) daughter cells from a single parent cell for growth, tissue repair, and asexual reproduction.

---

### 2. Four Sequential Phases (P-M-A-T)
1. **Prophase:** Chromatin condenses into visible double-stranded chromosomes. Nucleolus and nuclear membrane disintegrate. Centrioles move to opposite poles and mitotic spindle fibers form.
2. **Metaphase:** Chromosomes align along the equatorial plane (Metaphase Plate). Spindle fibers attach to the kinetochores of sister chromatids.
3. **Anaphase:** Centromeres split simultaneously. Microtubules shorten, pulling sister chromatids toward opposite poles as daughter chromosomes.
4. **Telophase:** Nuclear membrane and nucleolus reform around each set of daughter chromosomes. Chromosomes decondense back into chromatin.

---

### 📦 Key Biological Metrics
* **Starting Cell:** $1\\times$ Diploid Parent Cell ($2n = 46$ in humans)
* **Ending Product:** $2\\times$ Identical Diploid Daughter Cells ($2n = 46$)
* **Division Type:** Equational (chromosome number remains constant)`,
        date: new Date(now - (1 * day) - (8 * hour) + 9000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        diagram: {
          title: 'Mitotic Metaphase & Anaphase Chromosome Separation',
          diagramType: 'cell',
          subject: 'Biology',
          labels: [
            { text: 'Centriole Aster', x: 20, y: 25, pointerDirection: 'bottom', description: 'Spindle organizing center' },
            { text: 'Mitotic Spindle Microtubules', x: 40, y: 35, pointerDirection: 'right', description: 'Tubulin fibers contracting' },
            { text: 'Sister Chromatids', x: 50, y: 50, pointerDirection: 'top', description: 'Aligned along equatorial metaphase plate' },
            { text: 'Kinetochore Centromere', x: 55, y: 55, pointerDirection: 'left', description: 'Protein binding site for microtubules' },
            { text: 'Plasma Membrane', x: 80, y: 80, pointerDirection: 'top', description: 'Outer lipid bilayer' }
          ]
        }
      }
    ]
  },
  {
    id: 'session_math_trig',
    title: 'Trigonometric Identities & Pythagorean Proofs',
    preview: 'Proof of sin²θ + cos²θ = 1 and sec²θ - tan²θ = 1 using right triangle Cartesian coordinates.',
    subject: 'Mathematics',
    date: '3 days ago',
    timestamp: now - (3 * day),
    isPinned: false,
    isBookmarked: false,
    folder: 'Doubts',
    messages: [
      {
        id: 'msg_math_1',
        sender: 'user',
        text: 'How do you prove the fundamental identity sin²θ + cos²θ = 1 using a right-angled triangle?',
        date: new Date(now - (3 * day)).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      },
      {
        id: 'msg_math_2',
        sender: 'ai',
        text: `## ✳️ Geometric & Algebraic Proof of Fundamental Trigonometric Identity

### 1. Right Triangle Definition
Consider $\\triangle ABC$ right-angled at $B$ with angle $\\angle CAB = \\theta$:
* Adjacent side (Base) $= AB = b$
* Opposite side (Perpendicular) $= BC = p$
* Hypotenuse $= AC = h$

By definition:
$$\\sin\\theta = \\frac{p}{h}, \\quad \\cos\\theta = \\frac{b}{h}$$

---

### 2. Proof via Pythagorean Theorem
In $\\triangle ABC$, by the Pythagorean Theorem:
$$p^2 + b^2 = h^2$$

Dividing both sides by $h^2$:
$$\\frac{p^2}{h^2} + \\frac{b^2}{h^2} = \\frac{h^2}{h^2}$$
$$\\left(\\frac{p}{h}\\right)^2 + \\left(\\frac{b}{h}\\right)^2 = 1$$
$$\\therefore \\sin^2\\theta + \\cos^2\\theta = 1 \\quad \\blacksquare$$

---

### 📦 Derived Auxiliary Identities
1. $\\sec^2\\theta - \\tan^2\\theta = 1 \\iff 1 + \\tan^2\\theta = \\sec^2\\theta$ (dividing by $\\cos^2\\theta$)
2. $\\csc^2\\theta - \\cot^2\\theta = 1 \\iff 1 + \\cot^2\\theta = \\csc^2\\theta$ (dividing by $\\sin^2\\theta$)`,
        date: new Date(now - (3 * day) + 5000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]
  },
  {
    id: 'session_history_freedom',
    title: 'Indian National Movement & Gandhi’s Campaigns',
    preview: 'Non-Cooperation (1920), Civil Disobedience (1930), and Quit India (1942) comparative study matrix.',
    subject: 'History',
    date: '4 days ago',
    timestamp: now - (4 * day),
    isPinned: false,
    isBookmarked: true,
    folder: 'Madhyamik 2026',
    messages: [
      {
        id: 'msg_hist_1',
        sender: 'user',
        text: 'Compare the Non-Cooperation Movement (1920) and Civil Disobedience Movement (1930) in an exam-ready table.',
        date: new Date(now - (4 * day)).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      },
      {
        id: 'msg_hist_2',
        sender: 'ai',
        text: `## ✳️ Comparative Analysis: Gandhian Mass Movements

### 📦 Movement Comparison Matrix

| Aspect | Non-Cooperation Movement (1920–1922) | Civil Disobedience Movement (1930–1934) |
| :--- | :--- | :--- |
| **Immediate Trigger** | Jallianwala Bagh Massacre & Khilafat Issue | 11 Demands rejected & British Salt Monopoly |
| **Core Objective** | *Swaraj* (Self-rule within the British Empire) | *Purna Swaraj* (Complete Independence, Lahore 1929) |
| **Primary Method** | Boycott of schools, titles, foreign cloth, and courts | Active defiance of colonial laws (breaking the Salt Law at Dandi) |
| **Women's Participation** | Moderate, picketing liquor shops | Massive, active frontline picketing and salt preparation |
| **Suspension Cause** | Chauri Chaura incident (Feb 1922 violence) | Gandhi-Irwin Pact (March 1931) for Round Table Conference |

---

### 5 Key Takeaways for 5-Mark Exam Questions
1. Non-Cooperation was aimed at paralyzing British administration through passive non-association.
2. Civil Disobedience was an active defiance of discriminatory colonial statutes and taxes.
3. Salt emerged as a universal symbol uniting all economic strata.`,
        date: new Date(now - (4 * day) + 7000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]
  },
  {
    id: 'session_geo_plates',
    title: 'Plate Tectonics, Faults & Seismic Waves',
    preview: 'Lithospheric plate boundaries, epicenter vs focus, and P-wave / S-wave shadow zones.',
    subject: 'Geography',
    date: '5 days ago',
    timestamp: now - (5 * day),
    isPinned: false,
    isBookmarked: false,
    folder: 'Revision',
    messages: [
      {
        id: 'msg_geo_1',
        sender: 'user',
        text: 'Explain how tectonic plates cause earthquakes and differentiate between Focus and Epicenter.',
        date: new Date(now - (5 * day)).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      },
      {
        id: 'msg_geo_2',
        sender: 'ai',
        text: `## ✳️ Plate Tectonics & Seismic Wave Propagation

### 1. Plate Boundaries Mechanism
The Earth's lithosphere is divided into major and minor tectonic plates floating on the semi-molten asthenosphere:
* **Convergent Boundaries:** Plates collide (Subduction zones, deep ocean trenches, folded mountain formation like the Himalayas).
* **Divergent Boundaries:** Plates pull apart (Mid-Atlantic Ridge, volcanic rift valleys).
* **Transform Boundaries:** Plates slide laterally past each other (San Andreas Fault), causing sudden slip earthquakes.

---

### 2. Focus vs. Epicenter
* **Focus (Hypocenter):** The exact underground point within the Earth's crust where rock fracture begins and elastic strain energy is released as seismic waves.
* **Epicenter:** The point on the Earth's surface directly vertically above the focus. It experiences the most intense initial ground motion.

---

### 📦 Seismic Wave Types
| Wave Type | Motion Type | Medium Propagation | Speed |
| :--- | :--- | :--- | :--- |
| **P-Waves (Primary)** | Longitudinal (Compressional) | Solids, Liquids, Gases | Fastest (~$6-8\\text{ km/s}$) |
| **S-Waves (Secondary)** | Transverse (Shear) | Solids only (cannot travel through outer core) | Slower (~$3.5-4.5\\text{ km/s}$) |
| **Surface Waves (L/R)** | Elliptical / Rolling | Earth's surface | Slowest, Highest destructive power |`,
        date: new Date(now - (5 * day) + 6000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]
  }
];
