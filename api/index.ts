import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json({ limit: '2mb' }));

// --- GLOBAL SEO CONSTANTS ---
const GLOBAL_SEO = {
  title: 'MEG PUMP',
  description: 'MEG Pump',
  keywords: 'MEG PUMP',
};

// --- JSON FILE DATABASE ---
const DB_PATH = path.resolve(process.cwd(), 'data', 'database.json');
const IMAGES_DIR = path.resolve(process.cwd(), 'public', 'images');

interface DatabaseSchema {
  seo?: {
    title?: string;
    description?: string;
    keywords?: string;
    og_image?: string;
  };
  settings: Record<string, any>;
  api: Record<string, string>;
  units: any[];
  slideshow: string[];
  why: any[];
  gallery: any[];
  stats: any[];
  news: any[];
  logos: any[];
  locations: any[];
  live: any[];
  subsites: any[];
  requests: any[];
  bookings: any[];
}

const DEFAULT_DB: DatabaseSchema = {
  seo: {
    title: GLOBAL_SEO.title,
    description: GLOBAL_SEO.description,
    keywords: GLOBAL_SEO.keywords,
    og_image: '/images/1NoAqyFg-5cI_ag_AXoAyLcxGOu_psFCb.jpg',
  },
  settings: {},
  api: {},
  units: [],
  slideshow: [],
  why: [],
  gallery: [],
  stats: [],
  news: [],
  logos: [],
  locations: [],
  live: [],
  subsites: [],
  requests: [],
  bookings: [],
};

let dbCache: { data: DatabaseSchema; mtimeMs: number } | null = null;

function readDatabase(): DatabaseSchema {
  try {
    if (!fs.existsSync(DB_PATH)) {
      return DEFAULT_DB;
    }
    const stat = fs.statSync(DB_PATH);
    if (dbCache && dbCache.mtimeMs === stat.mtimeMs) {
      return dbCache.data;
    }
    const raw = fs.readFileSync(DB_PATH, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<DatabaseSchema>;
    const normalized: DatabaseSchema = {
      seo: {
        title: parsed.seo?.title || GLOBAL_SEO.title,
        description: parsed.seo?.description || GLOBAL_SEO.description,
        keywords: parsed.seo?.keywords || GLOBAL_SEO.keywords,
        og_image: parsed.seo?.og_image || '/images/1NoAqyFg-5cI_ag_AXoAyLcxGOu_psFCb.jpg',
      },
      settings: parsed.settings || {},
      api: parsed.api || {},
      units: Array.isArray(parsed.units) ? parsed.units : [],
      slideshow: Array.isArray(parsed.slideshow) ? parsed.slideshow : [],
      why: Array.isArray(parsed.why) ? parsed.why : [],
      gallery: Array.isArray(parsed.gallery) ? parsed.gallery : [],
      stats: Array.isArray(parsed.stats) ? parsed.stats : [],
      news: Array.isArray(parsed.news) ? parsed.news : [],
      logos: Array.isArray(parsed.logos) ? parsed.logos : [],
      locations: Array.isArray(parsed.locations) ? parsed.locations : [],
      live: Array.isArray(parsed.live) ? parsed.live : [],
      subsites: Array.isArray(parsed.subsites) ? parsed.subsites : [],
      requests: Array.isArray(parsed.requests) ? parsed.requests : [],
      bookings: Array.isArray(parsed.bookings) ? parsed.bookings : [],
    };
    dbCache = { data: normalized, mtimeMs: stat.mtimeMs };
    return normalized;
  } catch (err) {
    console.error('[DB] Failed to read database.json:', err);
    return DEFAULT_DB;
  }
}

function writeDatabase(db: DatabaseSchema): void {
  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  const tmpPath = `${DB_PATH}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(db, null, 2), 'utf-8');
  fs.renameSync(tmpPath, DB_PATH);
  const stat = fs.statSync(DB_PATH);
  dbCache = { data: db, mtimeMs: stat.mtimeMs };
}

const cleanString = (val: unknown, maxLen = 2000): string => {
  if (val === null || val === undefined) return '';
  return String(val).trim().slice(0, maxLen);
};

const cleanSeoText = (text: any) => {
  if (!text) return '';
  let cleaned = String(text).trim();
  while ((cleaned.startsWith('"') && cleaned.endsWith('"')) || (cleaned.startsWith("'") && cleaned.endsWith("'"))) {
    cleaned = cleaned.substring(1, cleaned.length - 1).trim();
  }
  return cleaned;
};

const escapeAttr = (val: any) => {
  const cleaned = cleanSeoText(val);
  if (!cleaned) return '';
  return cleaned
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
};

const isSafeTrackingId = (val: unknown): val is string => {
  return typeof val === 'string' && /^[A-Za-z0-9_-]{4,64}$/.test(val.trim());
};

// --- STATIC FILES (LOCAL IMAGES & BUILT ASSETS) ---
if (fs.existsSync(IMAGES_DIR)) {
  app.use('/images', express.static(IMAGES_DIR, { maxAge: '7d' }));
}
const distDir = path.resolve(process.cwd(), 'dist');
if (process.env.NODE_ENV === 'production' && fs.existsSync(distDir)) {
  app.use(express.static(distDir, { index: false }));
}

// --- API ROUTES ---
const apiRouter = express.Router();

apiRouter.get('/health', (_req, res) => {
  res.status(200).json({ status: 'ok', message: 'API is running', database: 'json' });
});

apiRouter.get('/main-data', (_req, res) => {
  try {
    const db = readDatabase();
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
    res.json({
      seo: db.seo || GLOBAL_SEO,
      units: db.units,
      slideshow: db.slideshow,
      why: db.why,
      gallery: db.gallery,
      settings: db.settings,
      stats: db.stats,
      news: db.news,
      logos: db.logos,
      locations: db.locations,
      live: db.live,
    });
  } catch (error: any) {
    console.error('Main data error:', error);
    res.status(500).json({ error: error.message || 'Failed to load data' });
  }
});

apiRouter.post('/contact', (req, res) => {
  try {
    const name = cleanString(req.body?.name, 200);
    const phone = cleanString(req.body?.phone, 60);
    const email = cleanString(req.body?.email, 200);
    const website = cleanString(req.body?.website, 300);
    const message = cleanString(req.body?.message, 4000);

    if (!name && !phone && !email && !message) {
      return res.status(400).json({ error: 'Please fill in at least one contact field.' });
    }

    const db = readDatabase();
    const record = {
      id: `req_${Date.now()}`,
      timestamp: new Date().toISOString(),
      name,
      phone,
      email,
      website,
      message,
    };
    db.requests.push(record);
    writeDatabase(db);

    res.status(200).json({ success: true, id: record.id });
  } catch (error: any) {
    console.error('Contact error:', error);
    res.status(500).json({ error: error.message || 'Failed to save contact request' });
  }
});

apiRouter.post('/booking', (req, res) => {
  try {
    const name = cleanString(req.body?.name, 200);
    const phone = cleanString(req.body?.phone, 60);
    const email = cleanString(req.body?.email, 200);
    const itemName = cleanString(req.body?.itemName, 300);

    if (!name || !phone) {
      return res.status(400).json({ error: 'Name and phone are required.' });
    }

    const db = readDatabase();
    const record = {
      id: `bk_${Date.now()}`,
      timestamp: new Date().toISOString(),
      name,
      email,
      phone,
      itemName,
    };
    db.bookings.push(record);
    writeDatabase(db);

    res.status(200).json({ success: true, id: record.id });
  } catch (error: any) {
    console.error('Booking error:', error);
    res.status(500).json({ error: error.message || 'Failed to save booking' });
  }
});

apiRouter.get('/subsites', (_req, res) => {
  try {
    const db = readDatabase();
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.json(
      db.subsites.map((s) => ({
        subsite: s.subsite,
        tab_id: s.tab_id,
      }))
    );
  } catch (error: any) {
    console.error('Fetch subsites error:', error);
    res.status(500).json({ error: error.message });
  }
});

apiRouter.get('/subsite/:subdomain', (req, res) => {
  try {
    const subdomain = cleanString(req.params.subdomain, 100).toLowerCase();
    const db = readDatabase();
    const subsite = db.subsites.find((s) => String(s.subsite || '').toLowerCase() === subdomain);

    if (!subsite) {
      return res.status(404).json({ error: 'Subsite not found' });
    }

    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.json(subsite);
  } catch (error: any) {
    console.error('Subsite fetch error:', error);
    res.status(500).json({ error: error.message });
  }
});

apiRouter.post('/subsite', (req, res) => {
  try {
    const subsite = cleanString(req.body?.subsite, 100).toLowerCase();
    if (!subsite) {
      return res.status(400).json({ error: 'Subsite identifier is required' });
    }
    const db = readDatabase();
    if (db.subsites.some((s) => String(s.subsite || '').toLowerCase() === subsite)) {
      return res.status(409).json({ error: 'Subsite already exists' });
    }
    const record = {
      subsite,
      tab_id: cleanString(req.body?.tab_id || subsite, 100),
      name_en: cleanString(req.body?.name_en, 200),
      name_ar: cleanString(req.body?.name_ar, 200),
      description_en: cleanString(req.body?.description_en, 1000),
      description_ar: cleanString(req.body?.description_ar, 1000),
      keywords_en: GLOBAL_SEO.keywords,
      keywords_ar: GLOBAL_SEO.keywords,
      image_url: cleanString(req.body?.image_url, 500),
      pages: [],
    };
    db.subsites.push(record);
    writeDatabase(db);
    res.status(200).json({ success: true });
  } catch (error: any) {
    console.error('Create subsite error:', error);
    res.status(500).json({ error: error.message });
  }
});

apiRouter.post('/subsite-page', (req, res) => {
  try {
    const subsiteSlug = cleanString(req.body?.subsite, 100).toLowerCase();
    const slug = cleanString(req.body?.slug, 100).toLowerCase();
    if (!subsiteSlug || !slug) {
      return res.status(400).json({ error: 'Subsite and slug are required' });
    }
    const db = readDatabase();
    const subsite = db.subsites.find((s) => String(s.subsite || '').toLowerCase() === subsiteSlug);
    if (!subsite) {
      return res.status(404).json({ error: 'Subsite not found' });
    }
    if (!Array.isArray(subsite.pages)) subsite.pages = [];
    subsite.pages.push({
      subsite: subsiteSlug,
      slug,
      name_en: cleanString(req.body?.name_en, 200),
      name_ar: cleanString(req.body?.name_ar, 200),
      description_en: cleanString(req.body?.description_en, 1000),
      description_ar: cleanString(req.body?.description_ar, 1000),
      buttonlink_en: cleanString(req.body?.buttonlink_en, 500),
      buttonlink_ar: cleanString(req.body?.buttonlink_ar, 500),
      keywords_en: GLOBAL_SEO.keywords,
      keywords_ar: GLOBAL_SEO.keywords,
      htmlcode: cleanString(req.body?.htmlcode, 20000),
      image_url: cleanString(req.body?.image_url, 500),
    });
    writeDatabase(db);
    res.status(200).json({ success: true });
  } catch (error: any) {
    console.error('Create page error:', error);
    res.status(500).json({ error: error.message });
  }
});

// robots.txt handler at root
app.get('/robots.txt', (req, res) => {
  res.header('Content-Type', 'text/plain; charset=UTF-8');
  const host = (req.headers.host || 'www.megpump.com').replace(/[^a-zA-Z0-9.:-]/g, '');
  res.send(`User-agent: *
Allow: /

User-agent: facebookexternalhit
Allow: /

Sitemap: https://${host}/sitemap.xml`);
});

// Return 404 JSON for any unknown API route (including removed /api/admin/* endpoints)
apiRouter.use((_req, res) => {
  res.status(404).json({ error: 'API route not found' });
});

// Mount the API router
app.use('/api', apiRouter);

// Global error handler for API errors
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('Unhandled API Error:', err);
  res.status(500).json({ error: err.message || 'Internal Server Error' });
});

let viteServer: any = null;
const isDev = process.env.NODE_ENV !== 'production' && !process.env.VERCEL;

const attachCatchAllRoute = () => {
  app.get('*', async (req, res) => {
    try {
      const host = String(req.headers.host || '').replace(/[^a-zA-Z0-9.:-]/g, '');
      const protocolHeader = String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim();
      const protocol = protocolHeader === 'http' || protocolHeader === 'https'
        ? protocolHeader
        : (host.includes('localhost') || host.includes('127.0.0.1') ? 'http' : 'https');
      const currentUrl = `${protocol}://${host}${req.originalUrl || req.url}`;

      let subdomain = 'www';
      let isEnglish = true;

      const mainDomains = ['megpump.com', 'elmsyf.com', 'egymail.net'];
      const matchingDomain = mainDomains.find((d) => host.includes(d));
      if (matchingDomain) {
        const parts = host.split('.');
        if (parts.length >= 3) subdomain = parts[0];
      }

      if (subdomain !== 'www' && subdomain !== 'egymail' && subdomain !== 'elmsyf' && subdomain !== 'megpump') {
        if (subdomain.startsWith('en-')) {
          isEnglish = true;
          subdomain = subdomain.substring(3);
        } else {
          isEnglish = false;
        }
      } else {
        isEnglish = !req.path.startsWith('/ar');
      }

      let html = '';
      if (isDev) {
        const indexPath = path.resolve(process.cwd(), 'index.html');
        try {
          html = fs.readFileSync(indexPath, 'utf-8');
          if (viteServer) {
            html = await viteServer.transformIndexHtml(req.url, html);
          }
        } catch {
          return res.status(500).send('Error loading index.html in dev mode');
        }
      } else {
        const templatePath = path.resolve(process.cwd(), 'dist', 'template.html');
        const indexPath = path.resolve(process.cwd(), 'dist', 'index.html');
        try {
          if (fs.existsSync(templatePath)) {
            html = fs.readFileSync(templatePath, 'utf-8');
          } else {
            html = fs.readFileSync(indexPath, 'utf-8');
          }
        } catch {
          return res.status(404).send('Not found. Please run npm run build first.');
        }
      }

      html = html.replace(
        '<html lang="en" dir="ltr">',
        `<html lang="${isEnglish ? 'en' : 'ar'}" dir="${isEnglish ? 'ltr' : 'rtl'}">`
      );

      const replaceMeta = (htmlText: string, attr: string, value: string, isProperty = false) => {
        if (!value) return htmlText;
        const escValue = escapeAttr(value);
        const key = isProperty ? 'property' : 'name';
        const regex = new RegExp(`<meta\\s+[^>]*${key}=["']${attr}["'][^>]*>`, 'i');
        const newTag = `<meta ${key}="${attr}" content="${escValue}" />`;
        if (regex.test(htmlText)) {
          return htmlText.replace(regex, newTag);
        }
        return htmlText.replace('</head>', `    ${newTag}\n  </head>`);
      };

      const replaceTitle = (htmlText: string, title: string) => {
        const escTitle = escapeAttr(title);
        if (/<title>.*?<\/title>/i.test(htmlText)) {
          return htmlText.replace(/<title>.*?<\/title>/i, `<title>${escTitle}</title>`);
        }
        return htmlText.replace('</head>', `    <title>${escTitle}</title>\n  </head>`);
      };

      const db = readDatabase();
      const seoTitle = GLOBAL_SEO.title;
      const seoDesc = GLOBAL_SEO.description;
      const seoKeywords = GLOBAL_SEO.keywords;
      const rawOgImage = db.seo?.og_image || db.settings?.seo_home_og || db.slideshow?.[0] || '/images/1NoAqyFg-5cI_ag_AXoAyLcxGOu_psFCb.jpg';
      const ogImageUrl = rawOgImage.startsWith('http') ? rawOgImage : `${protocol}://${host}${rawOgImage.startsWith('/') ? '' : '/'}${rawOgImage}`;

      // Inject Global SEO for ALL pages
      html = replaceTitle(html, seoTitle);
      html = replaceMeta(html, 'description', seoDesc);
      html = replaceMeta(html, 'keywords', seoKeywords);
      html = replaceMeta(html, 'og:type', 'website', true);
      html = replaceMeta(html, 'og:site_name', seoTitle, true);
      html = replaceMeta(html, 'og:title', seoTitle, true);
      html = replaceMeta(html, 'og:description', seoDesc, true);
      html = replaceMeta(html, 'og:image', ogImageUrl, true);
      html = replaceMeta(html, 'og:url', currentUrl, true);
      html = replaceMeta(html, 'twitter:card', 'summary_large_image');
      html = replaceMeta(html, 'twitter:title', seoTitle);
      html = replaceMeta(html, 'twitter:description', seoDesc);
      html = replaceMeta(html, 'twitter:image', ogImageUrl);
      html = replaceMeta(html, 'twitter:url', currentUrl);

      if (!html.includes('rel="canonical"')) {
        html = html.replace('</head>', `    <link rel="canonical" href="${escapeAttr(currentUrl)}" />\n  </head>`);
      }

      // Inject local favicons
      const favLight = db.settings?.favicon_url || '/images/1593ipEHCMI5wlBMFyqidlusMHW8pifzy.png';
      const favDark = db.settings?.favicon_dark_url || favLight;
      let faviconTags = '';
      if (favLight) {
        faviconTags += `\n    <link rel="icon" href="${escapeAttr(favLight)}" media="(prefers-color-scheme: light)">`;
        if (!favDark) faviconTags += `\n    <link rel="icon" href="${escapeAttr(favLight)}">`;
      }
      if (favDark) {
        faviconTags += `\n    <link rel="icon" href="${escapeAttr(favDark)}" media="(prefers-color-scheme: dark)">`;
        if (!favLight) faviconTags += `\n    <link rel="icon" href="${escapeAttr(favDark)}">`;
      }
      if (faviconTags) {
        html = html.replace(/<link rel="icon"[^>]*>/g, '');
        html = html.replace('</head>', `${faviconTags}\n  </head>`);
      }

      // Inject Schema.org structured data
      if (!html.includes('application/ld+json')) {
        const jsonLd = JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'Organization',
          name: seoTitle,
          description: seoDesc,
          url: `${protocol}://${host}`,
          logo: favLight.startsWith('http') ? favLight : `${protocol}://${host}${favLight.startsWith('/') ? '' : '/'}${favLight}`,
        });
        html = html.replace('</head>', `    <script type="application/ld+json">${jsonLd}</script>\n  </head>`);
      }

      // Inject optional validated tracking scripts from database.json api section
      const apiSettings = db.api || {};
      let headScripts = '';
      let bodyScripts = '';

      if (isSafeTrackingId(apiSettings.gtm_id)) {
        const id = apiSettings.gtm_id.trim();
        headScripts += `\n<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${id}');</script>`;
        bodyScripts += `\n<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=${id}" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>`;
      }

      const gaId = isSafeTrackingId(apiSettings.ga4_id) ? apiSettings.ga4_id.trim() : '';
      const adsId = isSafeTrackingId(apiSettings.google_ads_id) ? apiSettings.google_ads_id.trim() : '';
      if (gaId || adsId) {
        const primaryId = gaId || adsId;
        headScripts += `\n<script async src="https://www.googletagmanager.com/gtag/js?id=${primaryId}"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());${gaId ? `gtag('config','${gaId}');` : ''}${adsId ? `gtag('config','${adsId}');` : ''}</script>`;
      }

      if (isSafeTrackingId(apiSettings.fb_pixel_id)) {
        const fbId = apiSettings.fb_pixel_id.trim();
        headScripts += `\n<script>!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${fbId}');fbq('track','PageView');</script><noscript><img height="1" width="1" style="display:none" src="https://www.facebook.com/tr?id=${fbId}&ev=PageView&noscript=1"/></noscript>`;
      }

      if (headScripts) html = html.replace('</head>', `${headScripts}\n  </head>`);
      if (bodyScripts) html = html.replace(/<body.*?>/, (match) => `${match}\n  ${bodyScripts}`);

      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
      res.setHeader('Pragma', 'no-cache');
      res.setHeader('Expires', '0');
      res.setHeader('Content-Type', 'text/html; charset=UTF-8');
      res.send(html);
    } catch (error) {
      console.error('[SSR] Render Error:', error);
      res.status(500).send('Internal Server Error');
    }
  });
};

// Export the Express app as a serverless function for Vercel
export default function handler(req: any, res: any) {
  return app(req, res);
}

if (isDev) {
  (async () => {
    const vite = await import('vite');
    viteServer = await vite.createServer({
      server: { middlewareMode: true },
      appType: 'custom',
    });
    app.use(viteServer.middlewares);
    attachCatchAllRoute();

    const PORT = Number(process.env.PORT) || 3000;
    app.listen(PORT, () => {
      console.log(`Local JSON-backed server running on port ${PORT}`);
    });
  })();
} else {
  attachCatchAllRoute();
  if (!process.env.VERCEL) {
    const PORT = Number(process.env.PORT) || 3000;
    app.listen(PORT, () => {
      console.log(`Production JSON-backed server running on port ${PORT}`);
    });
  }
}
