import fs from 'fs';

let content = fs.readFileSync('src/App.tsx', 'utf-8');

// For AboutPage
content = content.replace(
  /const pageTitle = isAr \? `\$\{siteName\} - \$\{settings\?\.nav_about_ar \|\| 'عن المشروع'\}` : `\$\{siteName\} - \$\{settings\?\.nav_about_en \|\| 'About Us'\}`;/g,
  "const pageTitle = isAr ? (settings?.seo_title_about_ar || settings?.seo_about_title_ar || `${siteName} - ${settings?.nav_about_ar || 'عن المشروع'}`) : (settings?.seo_title_about_en || settings?.seo_about_title_en || `${siteName} - ${settings?.nav_about_en || 'About Us'}`);"
);

// For FacilitiesPage
content = content.replace(
  /const pageTitle = isAr \? `\$\{siteName\} - \$\{settings\?\.nav_facilities_ar \|\| 'المرافق والخدمات'\}` : `\$\{siteName\} - \$\{settings\?\.nav_facilities_en \|\| 'Facilities & Amenities'\}`;/g,
  "const pageTitle = isAr ? (settings?.seo_title_facilities_ar || settings?.seo_facilities_title_ar || `${siteName} - ${settings?.nav_facilities_ar || 'المرافق والخدمات'}`) : (settings?.seo_title_facilities_en || settings?.seo_facilities_title_en || `${siteName} - ${settings?.nav_facilities_en || 'Facilities & Amenities'}`);"
);

// For UnitsPage
content = content.replace(
  /const pageTitle = isAr \? `\$\{siteName\} - \$\{settings\?\.nav_units_ar \|\| 'الوحدات السكنية المتاحة'\}` : `\$\{siteName\} - \$\{settings\?\.nav_units_en \|\| 'Available Units'\}`;/g,
  "const pageTitle = isAr ? (settings?.seo_title_units_ar || settings?.seo_units_title_ar || `${siteName} - ${settings?.nav_units_ar || 'الوحدات السكنية المتاحة'}`) : (settings?.seo_title_units_en || settings?.seo_units_title_en || `${siteName} - ${settings?.nav_units_en || 'Available Units'}`);"
);

// For GalleryPage
content = content.replace(
  /const pageTitle = isAr \? `\$\{siteName\} - \$\{settings\?\.nav_gallery_ar \|\| 'معرض الصور'\}` : `\$\{siteName\} - \$\{settings\?\.nav_gallery_en \|\| 'Gallery'\}`;/g,
  "const pageTitle = isAr ? (settings?.seo_title_gallery_ar || settings?.seo_gallery_title_ar || `${siteName} - ${settings?.nav_gallery_ar || 'معرض الصور'}`) : (settings?.seo_title_gallery_en || settings?.seo_gallery_title_en || `${siteName} - ${settings?.nav_gallery_en || 'Gallery'}`);"
);

// For ContactPage
content = content.replace(
  /const pageTitle = isAr \? `\$\{siteName\} - \$\{settings\?\.nav_contact_ar \|\| 'اتصل بنا'\}` : `\$\{siteName\} - \$\{settings\?\.nav_contact_en \|\| 'Contact Us'\}`;/g,
  "const pageTitle = isAr ? (settings?.seo_title_contact_ar || settings?.seo_contact_title_ar || `${siteName} - ${settings?.nav_contact_ar || 'اتصل بنا'}`) : (settings?.seo_title_contact_en || settings?.seo_contact_title_en || `${siteName} - ${settings?.nav_contact_en || 'Contact Us'}`);"
);

// For NewsPage
content = content.replace(
  /const pageTitle = isAr \? `\$\{siteName\} - \$\{settings\?\.nav_news_ar \|\| 'آخر الأخبار'\}` : `\$\{siteName\} - \$\{settings\?\.nav_news_en \|\| 'Latest News'\}`;/g,
  "const pageTitle = isAr ? (settings?.seo_title_news_ar || settings?.seo_news_title_ar || `${siteName} - ${settings?.nav_news_ar || 'آخر الأخبار'}`) : (settings?.seo_title_news_en || settings?.seo_news_title_en || `${siteName} - ${settings?.nav_news_en || 'Latest News'}`);"
);

// For LogosPage (Partners / Clients)
content = content.replace(
  /const seoTitle = isAr\s*\n\s*\? \(type === 'partners' \? \(settings\?\.seo_partners_title_ar \|\| 'الشركاء'\) : \(settings\?\.seo_clients_title_ar \|\| 'العملاء'\)\)\s*\n\s*: \(type === 'partners' \? \(settings\?\.seo_partners_title_en \|\| 'Partners'\) : \(settings\?\.seo_clients_title_en \|\| 'Clients'\)\);/g,
  `const seoTitle = isAr
    ? (type === 'partners' ? (settings?.seo_partners_title_ar || settings?.seo_title_partners_ar || \`\${settings?.site_name_ar || 'بارك سايت'} - \${settings?.nav_partners_ar || 'الشركاء'}\`) : (settings?.seo_clients_title_ar || settings?.seo_title_clients_ar || \`\${settings?.site_name_ar || 'بارك سايت'} - \${settings?.nav_clients_ar || 'العملاء'}\`))
    : (type === 'partners' ? (settings?.seo_partners_title_en || settings?.seo_title_partners_en || \`\${settings?.site_name_en || 'parksight.net'} - \${settings?.nav_partners_en || 'Partners'}\`) : (settings?.seo_clients_title_en || settings?.seo_title_clients_en || \`\${settings?.site_name_en || 'parksight.net'} - \${settings?.nav_clients_en || 'Clients'}\`));`
);


// Replace the buggy <title> component in LogosPage that does double site name
content = content.replace(
  /<title>\{isAr \? settings\?\.site_name_ar \|\| 'بارك سايت' : settings\?\.site_name_en \|\| 'parksight\.net'\} - \{seoTitle\}<\/title>/g,
  "<title>{seoTitle}</title>"
);

fs.writeFileSync('src/App.tsx', content);
