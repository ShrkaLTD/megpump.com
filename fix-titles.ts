import fs from 'fs';

let content = fs.readFileSync('src/App.tsx', 'utf-8');

// For NewsDetail
content = content.replace(
  /function NewsDetail\(\{ news, settings, lang \}: \{ news: any\[\], settings: any, lang: 'en' \| 'ar' \}\) \{([^]*?)<title>\{item\.title\}<\/title>/,
  "function NewsDetail({ news, settings, lang }: { news: any[], settings: any, lang: 'en' | 'ar' }) {\n  const isAr = lang === 'ar';\n  const siteName = isAr ? (settings?.site_name_ar || 'بارك سايت') : (settings?.site_name_en || 'parksight.net');$1<title>{siteName} - {item.title}</title>"
);

// We need to clean up the double `const isAr = lang === 'ar';` that might be introduced.
content = content.replace(/const isAr = lang === 'ar';\s*const isAr = lang === 'ar';/, "const isAr = lang === 'ar';");

fs.writeFileSync('src/App.tsx', content);
