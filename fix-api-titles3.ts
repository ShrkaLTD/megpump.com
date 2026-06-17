import fs from 'fs';
let content = fs.readFileSync('api/index.ts', 'utf-8');

content = content.replace(
  /title = `\$\{unitName\} - \$\{siteName\}`;/g,
  "title = `${siteName} - ${unitName}`;"
);

content = content.replace(
  /title = `\$\{pageNames\[pageKey\]\} \| \$\{siteName\}`;/g,
  "title = `${siteName} - ${pageNames[pageKey]}`;"
);

fs.writeFileSync('api/index.ts', content);
