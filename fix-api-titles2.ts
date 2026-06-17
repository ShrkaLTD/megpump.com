import fs from 'fs';
let content = fs.readFileSync('api/index.ts', 'utf-8');
content = content.replace(/Moamen Romany/g, 'Parksight');
fs.writeFileSync('api/index.ts', content);
