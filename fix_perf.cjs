const fs = require('fs');
let code = fs.readFileSync('src/components/StudySheetRenderer.tsx', 'utf8');

const target = `export function StudySheetRenderer({ content, onSaveNote }: { content: string; onSaveNote?: () => void }) {`;
const replace = `export const StudySheetRenderer = React.memo(function StudySheetRenderer({ content, onSaveNote }: { content: string; onSaveNote?: () => void }) {`;

code = code.replace(target, replace);
// Also need to close the memo properly if needed, but wait! We can just memoize it at the bottom.
