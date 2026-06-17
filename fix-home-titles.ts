import fs from 'fs';

let content = fs.readFileSync('src/App.tsx', 'utf-8');

// fix Home Page SEO title
content = content.replace(
  /\? \(mainData\?\.settings\?\.seo_title_home_ar \|\| `\$\{mainData\?\.settings\?\.site_name_ar \|\| 'بارك سايت'\} - \$\{mainData\?\.settings\?\.home_title_ar \|\| 'الرئيسية'\}`\)/g,
  "? (mainData?.settings?.seo_title_home_ar || mainData?.settings?.seo_home_title_ar || `${mainData?.settings?.site_name_ar || 'بارك سايت'} - ${mainData?.settings?.home_title_ar || 'الرئيسية'}`)"
);

content = content.replace(
  /: \(mainData\?\.settings\?\.seo_title_home_en \|\| `\$\{mainData\?\.settings\?\.site_name_en \|\| 'parksight\.net'\} - \$\{mainData\?\.settings\?\.home_title_en \|\| 'Home'\}`\)/g,
  ": (mainData?.settings?.seo_title_home_en || mainData?.settings?.seo_home_title_en || `${mainData?.settings?.site_name_en || 'parksight.net'} - ${mainData?.settings?.home_title_en || 'Home'}`)"
);

fs.writeFileSync('src/App.tsx', content);
