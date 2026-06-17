import fs from 'fs';

let content = fs.readFileSync('api/index.ts', 'utf-8');

// Replacements
content = content.replace(/moamenromany\.com/g, 'parksight.net');
content = content.replace(/مؤمن روماني/g, 'بارك سايت');
content = content.replace(/moamenromany/g, 'parksight');

// Ensure Page - Site Name is converted to Site Name - Page where generated on server render
content = content.replace(
  /let title = isEnglish \? `\$\{pageTitle\} - \$\{siteName\}` : `\$\{pageTitle\} \| \$\{siteName\}`;/g,
  "let title = `${siteName} - ${pageTitle}`;"
);

// We need to also check the default title generation
content = content.replace(
  /let title = isEnglish \? `\$\{siteName\} - \$\{getSetting\('home_title_en'\) \|\| 'Home'\}` : `\$\{siteName\} - \$\{getSetting\('home_title_ar'\) \|\| 'الرئيسية'\}`;/g,
  "let title = isEnglish ? `${siteName} - ${getSetting('home_title_en') || 'Home'}` : `${siteName} - ${getSetting('home_title_ar') || 'الرئيسية'}`;"
);

fs.writeFileSync('api/index.ts', content);
