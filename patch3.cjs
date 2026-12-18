const fs = require('fs');
let code = fs.readFileSync('src/components/AISystem.tsx', 'utf8');
code = code.replace(
  "  Sparkles, BookOpen, ChevronRight, Activity, Zap, Compass,",
  "  Sparkles, BookOpen, ChevronRight, Activity, Zap, Compass, Clock,"
);
fs.writeFileSync('src/components/AISystem.tsx', code);
