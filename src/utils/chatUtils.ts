export type SubjectKey = 'Physics' | 'Chemistry' | 'Mathematics' | 'Biology' | 'History' | 'Geography' | 'Other';

export function detectSubjectFromText(text: string): SubjectKey {
  if (!text) return 'Other';
  const lower = text.toLowerCase();
  
  if (/(physic|optics|lens|ray|refraction|reflection|gravity|newton|ohm|current|volt|circuit|frequency|doppler|thermodynamic|snell|focal|velocity|acceleration|momentum|kinetic|potential|magnetic|electromagnet|wave|amplitude|diffraction)/i.test(lower)) {
    return 'Physics';
  }
  if (/(chem|acid|base|salt|ph\b|reaction|bond|organic|inorganic|alkane|alkene|alkyne|iupac|periodic|mole|distillation|titration|electrolysis|metal|valency|stoichiometry|element|compound|oxidation|reduction)/i.test(lower)) {
    return 'Chemistry';
  }
  if (/(math|algebra|calculus|trigonometr|sin\b|cos\b|tan\b|matrix|determinant|integral|derivative|equation|quadratic|geometry|triangle|theorem|pythagor|circle|polynomial|logarithm|fraction|coordinate)/i.test(lower)) {
    return 'Mathematics';
  }
  if (/(bio|cell|organelle|dna|rna|gene|genetics|mitosis|meiosis|photosynthesis|respiration|mitochondria|chloroplast|plant|animal|bacteria|virus|tissue|chromosome|evolution|reproduction|ecology)/i.test(lower)) {
    return 'Biology';
  }
  if (/(histor|war\b|freedom|movement|gandhi|revolt|british|mughal|empire|revolution|treaty|dynasty|civilization|constitution|independence|king|ancient|medieval|modern|battle|swadeshi)/i.test(lower)) {
    return 'History';
  }
  if (/(geograph|map\b|river|mountain|tectonic|climate|earthquake|volcano|monsoon|soil|atmosphere|latitude|longitude|crust|mantle|core|continent|ocean|erosion|plate|tropic)/i.test(lower)) {
    return 'Geography';
  }
  return 'Other';
}

export function generateSmartTitle(prompt: string, subject?: SubjectKey): string {
  if (!prompt || !prompt.trim()) {
    return subject && subject !== 'Other' ? `${subject} Study Session` : 'Academic Study Session';
  }
  
  const clean = prompt
    .replace(/^(please\s+)?(can you\s+)?(explain|teach me|tell me about|what is|how does|how do|solve|write an essay on|write notes on|summarize|help me with|calculate)\s+/i, '')
    .replace(/[?!.:]+$/, '')
    .trim();

  if (!clean) {
    return subject && subject !== 'Other' ? `${subject} Exploration` : 'Study Session';
  }

  // Capitalize properly
  const words = clean.split(/\s+/);
  if (words.length <= 6 && clean.length <= 45) {
    return clean.charAt(0).toUpperCase() + clean.slice(1);
  }
  
  const truncated = words.slice(0, 5).join(' ');
  return truncated.charAt(0).toUpperCase() + truncated.slice(1) + '...';
}

export function formatRelativeChatDate(timestamp: number): { section: 'Today' | 'Yesterday' | 'This Week' | 'Older'; displayDate: string } {
  const now = Date.now();
  const date = new Date(timestamp);
  const diffHours = (now - timestamp) / (1000 * 60 * 60);
  
  const timeStr = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  
  const nowDate = new Date(now);
  const isToday = nowDate.toDateString() === date.toDateString();
  
  const yesterdayDate = new Date(now);
  yesterdayDate.setDate(yesterdayDate.getDate() - 1);
  const isYesterday = yesterdayDate.toDateString() === date.toDateString();

  if (isToday) {
    return { section: 'Today', displayDate: `Today, ${timeStr}` };
  }
  if (isYesterday) {
    return { section: 'Yesterday', displayDate: `Yesterday, ${timeStr}` };
  }
  if (diffHours < 24 * 7) {
    const dayName = date.toLocaleDateString([], { weekday: 'short' });
    return { section: 'This Week', displayDate: `${dayName}, ${timeStr}` };
  }
  
  const fullDate = date.toLocaleDateString([], { month: 'short', day: 'numeric' });
  return { section: 'Older', displayDate: `${fullDate}, ${timeStr}` };
}
