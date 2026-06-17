import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import fetch from 'node-fetch';
import dotenv from 'dotenv';

import { sheets } from '@googleapis/sheets';
import { GoogleAuth } from 'google-auth-library';

dotenv.config();

const cleanEnv = (val: string | undefined): string => {
  if (!val) return '';
  return val.trim().replace(/^["']+|["']+$/g, '');
};

const app = express();

app.use(cors());
app.use(express.json());

// Initialize Google Sheets
const getSheetsClient = () => {
  const rawEmail = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
  const rawKey = process.env.GOOGLE_PRIVATE_KEY;
  const rawKeyBase64 = process.env.GOOGLE_PRIVATE_KEY_BASE64;
  
  if (!rawEmail || (!rawKey && !rawKeyBase64)) {
    console.warn('Google Sheets credentials not found. API calls will fail.');
    return null;
  }
  
  const client_email = cleanEnv(rawEmail);
  if (client_email && !client_email.endsWith('.iam.gserviceaccount.com')) {
    console.warn('GOOGLE_SERVICE_ACCOUNT_EMAIL does not look like a Google Service Account email.');
  }

  let private_key = '';

  if (rawKeyBase64) {
    try {
      // Strip any whitespace from base64 string
      const sanitizedBase64 = cleanEnv(rawKeyBase64).replace(/\s/g, '');
      private_key = Buffer.from(sanitizedBase64, 'base64').toString('utf8').replace(/\\n/g, '\n').trim();
    } catch (e) {
      console.error('Failed to decode GOOGLE_PRIVATE_KEY_BASE64:', e);
      return null;
    }
  } else if (rawKey) {
    private_key = cleanEnv(rawKey).replace(/\\n/g, '\n').trim();
  }

  if (!private_key) {
    console.error('Private key is empty after processing.');
    return null;
  }

  if (!private_key.includes('-----BEGIN PRIVATE KEY-----')) {
    console.error('GOOGLE_PRIVATE_KEY does not contain the required header.');
    return null;
  }

  try {
    const auth = new GoogleAuth({
      credentials: {
        client_email: client_email,
        private_key: private_key,
      },
      scopes: ['https://www.googleapis.com/auth/spreadsheets'],
    });
    return sheets({ version: 'v4', auth });
  } catch (e) {
    console.error('Failed to initialize Google Auth:', e);
    return null;
  }
};

const apiRouter = express.Router();

apiRouter.post('/contact', async (req, res) => {
  try {
    const { name, phone, email, website, message } = req.body;
    const sheets = getSheetsClient();
    
    if (!sheets) {
      return res.status(500).json({ error: 'Google Sheets not configured' });
    }

    const spreadsheetId = cleanEnv(process.env.GOOGLE_SHEET_ID) || '1hc_EedhPf7W3Cr1e2X2wJwsj8RKrYftpNPuSyKJgXqg';
    const timestamp = new Date().toLocaleString();

    await sheets.spreadsheets.values.append({
      spreadsheetId,
      range: 'Requests!A:F',
      valueInputOption: 'USER_ENTERED',
      requestBody: {
        values: [[timestamp, name, phone, email, website, message]],
      },
    });

    res.status(200).json({ success: true });
  } catch (error: any) {
    console.error('Contact error:', error);
    res.status(500).json({ error: error.message });
  }
});

apiRouter.post('/booking', async (req, res) => {
  try {
    const { name, phone, email, itemName } = req.body;
    const sheets = getSheetsClient();
    
    if (!sheets) {
      return res.status(500).json({ error: 'Google Sheets not configured' });
    }

    const spreadsheetId = cleanEnv(process.env.BOOKINGS_SHEET_ID) || '1IARwdlCBV6YTZQO_OLLNd55luc8yraA9HF2tSJe6cXI';
    const timestamp = new Date().toLocaleString();

    // Map to your new "Bookings" tab headers: timestamp, Name, Email, Phone
    // I am also adding itemName as column E, you might want to add a header for it!
    await sheets.spreadsheets.values.append({
      spreadsheetId,
      range: 'Bookings!A:E',
      valueInputOption: 'USER_ENTERED',
      requestBody: {
        values: [[timestamp, name, email, phone, itemName]],
      },
    });

    res.status(200).json({ success: true });
  } catch (error: any) {
    console.error('Booking error:', error);
    res.status(500).json({ error: error.message });
  }
});

apiRouter.get('/subsites', async (req, res) => {
  try {
    const sheets = getSheetsClient();
    if (!sheets) return res.json([]);
    
    const spreadsheetId = cleanEnv(process.env.GOOGLE_SHEET_ID);
    if (!spreadsheetId) return res.status(500).json({ error: 'GOOGLE_SHEET_ID environment variable is missing.' });

    const cacheKey = `${spreadsheetId}_subsites_list`;
    const now = Date.now();
    if (subsiteCache.has(cacheKey) && (now - subsiteCache.get(cacheKey)!.timestamp < DATA_CACHE_TTL)) {
      return res.json(subsiteCache.get(cacheKey)!.data);
    }

    let response;
    try {
      response = await sheets.spreadsheets.values.get({
        spreadsheetId,
        range: 'Subsites!A2:B',
      });
    } catch (e: any) {
      if (e.message && e.message.includes('Unable to parse range')) {
        return res.json([]); // Return empty if tab doesn't exist yet
      }
      throw e;
    }
    
    const subsites = (response.data.values || []).map(row => ({
      subsite: row[0],
      tab_id: row[1],
    }));
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
    
    subsiteCache.set(cacheKey, { data: subsites, timestamp: now });
    res.json(subsites);
  } catch (error: any) {
    console.error('Fetch subsites error:', error);
    res.status(500).json({ error: error.message });
  }
});

apiRouter.post('/subsite', async (req, res) => {
  try {
    const { subsite, tab_id, name_en, name_ar, description_en, description_ar, keywords_en, keywords_ar, image_url } = req.body;
    const sheets = getSheetsClient();
    if (!sheets) return res.status(500).json({ error: 'Google Sheets not configured' });

    const spreadsheetId = cleanEnv(process.env.GOOGLE_SHEET_ID);
    if (!spreadsheetId) return res.status(500).json({ error: 'GOOGLE_SHEET_ID environment variable is missing.' });

    // 1. Append to Subsites tab
    await sheets.spreadsheets.values.append({
      spreadsheetId,
      range: 'Subsites!A:I',
      valueInputOption: 'USER_ENTERED',
      requestBody: {
        values: [[subsite, tab_id, name_en, name_ar, description_en, description_ar, keywords_en, keywords_ar, image_url]],
      },
    });

    // 2. Create the new tab for pages
    try {
      await sheets.spreadsheets.batchUpdate({
        spreadsheetId,
        requestBody: {
          requests: [{
            addSheet: {
              properties: { title: tab_id }
            }
          }]
        }
      });
      
      // Add headers to the new tab
      await sheets.spreadsheets.values.update({
        spreadsheetId,
        range: `${tab_id}!A1:L1`,
        valueInputOption: 'USER_ENTERED',
        requestBody: {
          values: [['subsite', 'slug', 'name_en', 'name_ar', 'description_en', 'description_ar', 'buttonlink_en', 'buttonlink_ar', 'keywords_en', 'keywords_ar', 'htmlcode', 'image_url']]
        }
      });
    } catch (e) {
      console.warn('Tab might already exist or could not be created', e);
    }

    res.status(200).json({ success: true });
  } catch (error: any) {
    console.error('Create subsite error:', error);
    res.status(500).json({ error: error.message });
  }
});

apiRouter.post('/subsite-page', async (req, res) => {
  try {
    const { subsite, tab_id, slug, name_en, name_ar, description_en, description_ar, buttonlink_en, buttonlink_ar, keywords_en, keywords_ar, htmlcode, image_url } = req.body;
    const sheets = getSheetsClient();
    if (!sheets) return res.status(500).json({ error: 'Google Sheets not configured' });

    const spreadsheetId = cleanEnv(process.env.GOOGLE_SHEET_ID);
    if (!spreadsheetId) return res.status(500).json({ error: 'GOOGLE_SHEET_ID environment variable is missing.' });

    await sheets.spreadsheets.values.append({
      spreadsheetId,
      range: `${tab_id}!A:L`,
      valueInputOption: 'USER_ENTERED',
      requestBody: {
        values: [[subsite, slug, name_en, name_ar, description_en, description_ar, buttonlink_en, buttonlink_ar, keywords_en, keywords_ar, htmlcode, image_url]],
      },
    });

    res.status(200).json({ success: true });
  } catch (error: any) {
    console.error('Create page error:', error);
    res.status(500).json({ error: error.message });
  }
});

// --- NEW ENDPOINTS FOR MAIN SITE ---

// Cache for proxied images (memory based)
const imageCache = new Map<string, { buffer: Buffer, contentType: string, timestamp: number }>();
const IMAGE_CACHE_TTL = 1000 * 60 * 60 * 24; // 24 hours

// Cache for main data
const dataCache = new Map<string, { data: any, timestamp: number }>();
const DATA_CACHE_TTL = 1000 * 60 * 5; // 5 minutes

const subsiteCache = new Map<string, { data: any, timestamp: number }>();
const ssrSettingsCache = new Map<string, { data: any, timestamp: number }>();
const ssrApiCache = new Map<string, { data: any, timestamp: number }>();

// Helper to clean redundant quotes and trim text (recursively removes wrapping quotes)
const cleanSeoText = (text: any) => {
  if (!text) return '';
  let cleaned = String(text).trim();
  while ((cleaned.startsWith('"') && cleaned.endsWith('"')) || (cleaned.startsWith("'") && cleaned.endsWith("'"))) {
    cleaned = cleaned.substring(1, cleaned.length - 1).trim();
  }
  return cleaned;
};

// Helper to escape HTML attributes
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

// Helper to convert Google Drive links to our proxy format
const getDirectImageUrl = (url: string, host: string = '') => {
  if (!url) return '';
  
  const trimmedUrl = String(url).trim();
  
  // If it's already a direct link we want to proxy, or a drive link
  if (trimmedUrl.includes('drive.google.com') || trimmedUrl.includes('googleusercontent.com')) {
    const idMatch = trimmedUrl.match(/\/d\/([a-zA-Z0-9_-]+)/) || trimmedUrl.match(/[?&]id=([a-zA-Z0-9_-]+)/);
    if (idMatch && idMatch[1]) {
      // Return a URL pointing to our proxy
      const domain = host ? (host.includes('localhost') ? `http://${host}` : `https://${host}`) : '';
      return `${domain}/api/proxy-image/${idMatch[1].trim()}`;
    }
  }
  return trimmedUrl;
};

apiRouter.get('/proxy-image/:id', async (req, res) => {
  try {
    const { id: rawId } = req.params;
    const id = rawId.trim();
    const now = Date.now();

    // Check cache
    if (imageCache.has(id)) {
      const cached = imageCache.get(id)!;
      if (now - cached.timestamp < IMAGE_CACHE_TTL) {
        res.setHeader('Content-Type', cached.contentType);
        res.setHeader('Cache-Control', 'public, max-age=86400');
        return res.send(cached.buffer);
      } else {
        imageCache.delete(id);
      }
    }

    // Try multiple Google Drive endpoints
    const endpoints = [
      `https://lh3.googleusercontent.com/d/${id}`,
      `https://drive.google.com/uc?export=view&id=${id}`,
      `https://drive.google.com/uc?id=${id}`
    ];

    let lastError = null;
    for (const url of endpoints) {
      try {
        const response = await fetch(url, {
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
          }
        });

        if (response.ok) {
          const buffer = await response.buffer();
          const contentType = response.headers.get('content-type') || 'image/jpeg';
          
          // Verify we didn't get a login page or error HTML if we expected an image
          if (contentType.includes('text/html') && buffer.toString().includes('Google Drive - Virus scan warning')) {
            // Keep looking if it's a virus scan warning (often for larger files, but logos are small)
            continue;
          }

          if (!contentType.includes('text/html')) {
            // Store in cache
            imageCache.set(id, { buffer, contentType, timestamp: now });

            res.setHeader('Content-Type', contentType);
            res.setHeader('Cache-Control', 'public, max-age=86400');
            return res.send(buffer);
          }
        }
      } catch (err) {
        lastError = err;
      }
    }

    throw lastError || new Error('Failed to fetch image from all endpoints');
  } catch (error) {
    console.error('Proxy image error:', error);
    res.status(404).send('Image not found');
  }
});

apiRouter.get('/debug', async (req, res) => {
  const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
  const key = process.env.GOOGLE_PRIVATE_KEY;
  const keyBase64 = process.env.GOOGLE_PRIVATE_KEY_BASE64;
  const sheetId = cleanEnv(process.env.GOOGLE_SHEET_ID) || '1hc_EedhPf7W3Cr1e2X2wJwsj8RKrYftpNPuSyKJgXqg';

  let clientTest = 'Not triggered';
  let tabsFound = [];
  let settingsData = [];
  try {
    const client = getSheetsClient();
    if (client) {
      clientTest = 'Client initialized';
      const [metadata, settingsResp] = await Promise.all([
        client.spreadsheets.get({
          spreadsheetId: sheetId,
        }),
        client.spreadsheets.values.get({
          spreadsheetId: sheetId,
          range: 'Settings!A2:B',
        }).catch(() => ({ data: { values: [] } }))
      ]);
      clientTest = 'Spreadsheet metadata and settings fetched successfully';
      tabsFound = metadata.data.sheets?.map(s => s.properties?.title) || [];
      settingsData = settingsResp.data.values || [];
    } else {
      clientTest = 'Client initialization failed (returned null)';
    }
  } catch (e: any) {
    clientTest = `Error: ${e.message}`;
  }

  res.json({
    email: {
      present: !!email,
      value: email ? `${email.substring(0, 5)}...${email.substring(email.length - 10)}` : null,
      formatCorrect: email ? email.endsWith('.iam.gserviceaccount.com') : false
    },
    private_key: {
      present: !!key,
      length: key ? key.length : 0,
      hasHeader: key ? key.includes('-----BEGIN PRIVATE KEY-----') : false,
      hasNewlines: key ? key.includes('\n') || key.includes('\\n') : false
    },
    private_key_base64: {
      present: !!keyBase64,
      length: keyBase64 ? keyBase64.length : 0
    },
    sheet_id: {
      present: !!process.env.GOOGLE_SHEET_ID,
      value: sheetId
    },
    connection_test: {
      status: clientTest,
      tabs: tabsFound
    },
    settings_check: settingsData,
    environment: {
      node_env: process.env.NODE_ENV,
      port: process.env.PORT
    }
  });
});

apiRouter.get('/main-data', async (req, res) => {
  try {
    const spreadsheetId = cleanEnv(process.env.GOOGLE_SHEET_ID) || '1hc_EedhPf7W3Cr1e2X2wJwsj8RKrYftpNPuSyKJgXqg';
    const now = Date.now();

    // Check cache
    if (dataCache.has(spreadsheetId)) {
      const cached = dataCache.get(spreadsheetId)!;
      if (now - cached.timestamp < DATA_CACHE_TTL) {
        return res.json(cached.data);
      } else {
        dataCache.delete(spreadsheetId);
      }
    }

    const sheetsClient = getSheetsClient();

    const ranges = [
      'Units!A2:X',
      'Slideshow!A2:A',
      'Why!A2:E',
      'Gallery!A2:D',
      'Settings!A2:E',
      'Stats!A2:C',
      'News!A2:K',
      'Logos!A2:C',
      'Location!A2:D',
      'Live!A2:B'
    ];

    let resp;
    try {
      resp = await sheetsClient.spreadsheets.values.batchGet({
        spreadsheetId,
        ranges,
      });
    } catch (e: any) {
      console.error('Batch get failed:', e.message);
      // Return 500 with more info if it's a critical error like Permission Denied or Not Found
      if (e.code === 403 || e.code === 404 || e.code === 401) {
        return res.status(e.code).json({ 
          error: e.message, 
          code: e.code,
          details: e.code === 403 ? 'Make sure you shared the Google Sheet with the Service Account email.' : 'Check your Spreadsheet ID and authentication configuration.',
          spreadsheetId,
          serviceAccount: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL
        });
      }
      // For other errors (like missing tabs), we can still fallback but maybe include a flag
      return res.json({ 
        units: [], slideshow: [], why: [], gallery: [], settings: {}, stats: [], news: [], logos: [], locations: [], live: [],
        warning: 'Some tabs missing or error occurred: ' + e.message,
        error_code: e.code 
      });
    }

    const valueRanges = resp.data.valueRanges || [];
    
    const unitsData = valueRanges[0]?.values || [];
    const slideshowData = valueRanges[1]?.values || [];
    const whyData = valueRanges[2]?.values || [];
    const galleryData = valueRanges[3]?.values || [];
    const settingsData = valueRanges[4]?.values || [];
    const statsData = valueRanges[5]?.values || [];
    const newsData = valueRanges[6]?.values || [];
    const logosData = valueRanges[7]?.values || [];
    const locationsData = valueRanges[8]?.values || [];
    const liveData = valueRanges[9]?.values || [];

    const host = req.headers.host || '';

    const units = unitsData.map(r => ({
      id: r[0], 
      name_en: r[1], 
      name_ar: r[2], 
      price_en: r[3], 
      price_ar: r[4], 
      image: getDirectImageUrl(r[5], host),
      slides: r[6] ? r[6].split(',').map((s: string) => getDirectImageUrl(s.trim(), host)).filter(Boolean) : [],
      description_en: r[7],
      description_ar: r[8],
      keywords_en: r[9],
      keywords_ar: r[10],
      unit_extra_image: getDirectImageUrl(r[11], host),
      unit_2nd_title_en: r[12],
      unit_2nd_description_en: r[13],
      unit_2nd_title_ar: r[14],
      unit_2nd_description_ar: r[15],
      units_tag_en: r[16],
      units_tag_ar: r[17],
      package_stat1_en: r[18] || '0', 
      package_stat2_en: r[19] || '0', 
      package_stat3_en: r[20] || '0', 
      package_stat1_ar: r[21] || '0',
      package_stat2_ar: r[22] || '0',
      package_stat3_ar: r[23] || '0'
    }));

    const slideshow = slideshowData.map(r => getDirectImageUrl(r[0], host));

    const why = whyData.map(r => ({
      titleEn: r[0], titleAr: r[1], descEn: r[2], descAr: r[3], iconName: r[4]
    }));

    const gallery = galleryData.map(r => ({
      url: getDirectImageUrl(r[0], host), category: r[1], ar: r[2], en: r[3]
    }));

    const settings: any = {};
    settingsData.forEach(r => {
      const rawKey = String(r[0] || '').trim();
      const val = r[1];
      const lowKey = rawKey.toLowerCase().replace(/\s+/g, '_');
      
      // Store original key, and sanitized key
      const isImage = lowKey.endsWith('_url') || lowKey.endsWith('_og') || lowKey.includes('image') || lowKey.includes('logo') || lowKey.includes('favicon') || lowKey.includes('photo') || lowKey.includes('icon') || lowKey === 'avatar';
      const processedVal = isImage ? getDirectImageUrl(val, host) : val;
      
      settings[rawKey] = processedVal;
      settings[lowKey] = processedVal;
      
      // Also handle case where key in code might have underscores but sheet has spaces
      const underscoreKey = rawKey.replace(/\s+/g, '_');
      if (underscoreKey !== rawKey) {
        settings[underscoreKey] = processedVal;
      }
    });

    const stats = statsData.map(r => ({
      val: r[0], labelEn: r[1], labelAr: r[2]
    }));

    const news = newsData.map(r => ({
      id: r[0],
      permalink: r[1],
      language: r[2],
      title: r[3],
      description: r[4],
      keywords: r[5],
      youtube_url: r[6],
      image_url: getDirectImageUrl(r[7], host),
      slideshow_urls: r[8] ? r[8].split(',').map((u: string) => getDirectImageUrl(u.trim(), host)) : [],
      long_description: r[9],
      button_url: r[10]
    }));

    const logos = logosData.map(r => ({
      id: r[0],
      url: getDirectImageUrl(r[1], host),
      type: r[2] // client or partner
    }));

    const locations = locationsData.map(r => ({
      location_key: r[0],
      location_icon: r[1],
      location_ar: r[2],
      location_en: r[3]
    }));

    const live = liveData.map(r => ({
      live_id: r[0],
      live_video_url: r[1]
    }));

    const result = { units, slideshow, why, gallery, settings, stats, news, logos, locations, live };
    
    // Store in cache
    dataCache.set(spreadsheetId, { data: result, timestamp: now });

    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
    res.json(result);

  } catch (error: any) {
    console.error('Main data error:', error);
    res.status(500).json({ 
      error: error.message, 
      details: 'Check if Google Sheets credentials and GOOGLE_SHEET_ID are set correctly.',
      env_keys_present: {
        email: !!process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
        key: !!process.env.GOOGLE_PRIVATE_KEY,
        sheet_id: !!process.env.GOOGLE_SHEET_ID
      }
    });
  }
});

// Admin Dashboard Endpoints
apiRouter.post('/admin/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    const sheetsClient = getSheetsClient();
    if (!sheetsClient) return res.status(500).json({ error: 'Google Sheets not configured' });

    const spreadsheetId = cleanEnv(process.env.GOOGLE_SHEET_ID) || '1hc_EedhPf7W3Cr1e2X2wJwsj8RKrYftpNPuSyKJgXqg';
    const response = await sheetsClient.spreadsheets.values.get({
      spreadsheetId,
      range: 'Users!A2:B',
    });

    const users = response.data.values || [];
    const user = users.find(u => u[0] === username && u[1] === password);

    if (user) {
      res.json({ success: true, token: 'fake-admin-token' });
    } else {
      res.status(401).json({ error: 'Invalid username or password' });
    }
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

apiRouter.get('/admin/all-data', async (req, res) => {
  try {
    const sheetsClient = getSheetsClient();
    if (!sheetsClient) return res.status(500).json({ error: 'Google Sheets not configured' });

    const spreadsheetId = cleanEnv(process.env.GOOGLE_SHEET_ID) || '1hc_EedhPf7W3Cr1e2X2wJwsj8RKrYftpNPuSyKJgXqg';
    
    // Get all sheet titles
    const spreadsheet = await sheetsClient.spreadsheets.get({ spreadsheetId });
    const sheetTitles = spreadsheet.data.sheets?.map(s => s.properties?.title).filter(t => t !== 'Users') || [];

    const resp = await sheetsClient.spreadsheets.values.batchGet({
      spreadsheetId,
      ranges: sheetTitles.map(t => `${t}!A1:Z`),
    });

    const data: any = {};
    resp.data.valueRanges?.forEach((vr, i) => {
      data[sheetTitles[i]] = vr.values || [];
    });

    res.json({ sheets: data });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

apiRouter.post('/admin/update-sheet', async (req, res) => {
  try {
    const { sheetName, values } = req.body;
    const sheetsClient = getSheetsClient();
    if (!sheetsClient) return res.status(500).json({ error: 'Google Sheets not configured' });

    const spreadsheetId = cleanEnv(process.env.GOOGLE_SHEET_ID) || '1hc_EedhPf7W3Cr1e2X2wJwsj8RKrYftpNPuSyKJgXqg';

    await sheetsClient.spreadsheets.values.update({
      spreadsheetId,
      range: `${sheetName}!A1`,
      valueInputOption: 'USER_ENTERED',
      requestBody: { values },
    });

    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

apiRouter.post('/admin/clear-cache', async (req, res) => {
  try {
    const imgSize = imageCache.size;
    const dataSize = dataCache.size;
    imageCache.clear();
    dataCache.clear();
    console.log(`[CACHE] Admin cleared server cache (Images: ${imgSize}, Data: ${dataSize})`);
    res.json({ success: true, clearedImages: imgSize, clearedData: dataSize });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

apiRouter.get('/admin/cache-stats', (req, res) => {
  try {
    const stats = {
      images: Array.from(imageCache.keys()).map(id => ({
        id,
        timestamp: imageCache.get(id)?.timestamp,
        expiresAt: (imageCache.get(id)?.timestamp || 0) + IMAGE_CACHE_TTL,
        contentType: imageCache.get(id)?.contentType
      })),
      data: Array.from(dataCache.keys()).map(id => ({
        id: `Spreadsheet: ${id.substring(0, 8)}...`,
        timestamp: dataCache.get(id)?.timestamp,
        expiresAt: (dataCache.get(id)?.timestamp || 0) + DATA_CACHE_TTL
      })),
      ttl: {
        images: IMAGE_CACHE_TTL,
        data: DATA_CACHE_TTL
      }
    };
    res.json(stats);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});


apiRouter.get('/subsite/:subdomain', async (req, res) => {
  try {
    const { subdomain } = req.params;
    const sheets = getSheetsClient();
    
    if (!sheets) {
      // Return mock data for preview if no credentials
      return res.json({
        subsite: subdomain,
        name_en: `Mock ${subdomain} Site`,
        name_ar: `موقع ${subdomain} التجريبي`,
        description_en: 'This is a mock description because Google Sheets is not connected.',
        description_ar: 'هذا وصف تجريبي لأن جداول جوجل غير متصلة.',
        site_name_en: `${subdomain} SEO Title`,
        site_name_ar: `عنوان السيو لـ ${subdomain}`,
        image_url: 'https://picsum.photos/seed/logo/200/200',
        pages: [
          {
            slug: 'about',
            name_en: 'About Us',
            name_ar: 'من نحن',
            description_en: 'About page description',
            description_ar: 'وصف صفحة من نحن',
            buttonlink_en: 'https://example.com/about',
            buttonlink_ar: 'https://example.com/ar/about'
          }
        ]
      });
    }

    const spreadsheetId = cleanEnv(process.env.GOOGLE_SHEET_ID);
    if (!spreadsheetId) return res.status(500).json({ error: 'GOOGLE_SHEET_ID environment variable is missing.' });
    
    const now = Date.now();
    const cacheKey = `${spreadsheetId}_${subdomain}`;
    if (subsiteCache.has(cacheKey)) {
      const cached = subsiteCache.get(cacheKey)!;
      if (now - cached.timestamp < DATA_CACHE_TTL) {
        return res.json(cached.data);
      } else {
        subsiteCache.delete(cacheKey);
      }
    }

    // 1. Get Subsite Data
    let subsitesResponse;
    try {
      subsitesResponse = await sheets.spreadsheets.values.get({
        spreadsheetId,
        range: 'Subsites!A2:K',
      });
    } catch (e: any) {
      if (e.message && e.message.includes('Unable to parse range')) {
        return res.status(404).json({ error: 'The "Subsites" tab is missing from your Google Sheet. Please recreate it.' });
      }
      throw e;
    }
    
    const subsites = subsitesResponse.data.values || [];
    const subsiteRow = subsites.find(row => row[0] === subdomain);
    
    if (!subsiteRow) {
      return res.status(404).json({ error: 'Subsite not found' });
    }

    const subsiteData = {
      subsite: subsiteRow[0],
      tab_id: subsiteRow[1],
      name_en: subsiteRow[2],
      name_ar: subsiteRow[3],
      description_en: subsiteRow[4],
      description_ar: subsiteRow[5],
      keywords_en: subsiteRow[6],
      keywords_ar: subsiteRow[7],
      image_url: subsiteRow[8],
    };

    // 2. Get Pages Data from the specific tab
    let pages = [];
    try {
      const pagesResponse = await sheets.spreadsheets.values.get({
        spreadsheetId,
        range: `${subsiteData.tab_id}!A2:L`,
      });
      
      pages = (pagesResponse.data.values || []).map(row => ({
        subsite: row[0],
        slug: row[1],
        name_en: row[2],
        name_ar: row[3],
        description_en: row[4],
        description_ar: row[5],
        buttonlink_en: row[6],
        buttonlink_ar: row[7],
        keywords_en: row[8],
        keywords_ar: row[9],
        htmlcode: row[10],
        image_url: row[11],
      }));
    } catch (e) {
      console.warn(`Could not fetch pages from tab ${subsiteData.tab_id}`, e);
    }

    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
    const responseData = { ...subsiteData, pages };
    
    subsiteCache.set(cacheKey, { data: responseData, timestamp: now });
    res.json(responseData);
  } catch (error: any) {
    console.error('Subsite fetch error:', error);
    res.status(500).json({ error: error.message });
  }
});

// robots.txt handler at root - priority placement
app.get('/robots.txt', (req, res) => {
  res.header('Content-Type', 'text/plain; charset=UTF-8');
  const host = req.headers.host || 'www.megpump.com';
  res.send(`User-agent: *
Allow: /

User-agent: facebookexternalhit
Allow: /

Sitemap: https://${host}/sitemap.xml`);
});

// Mount the API router
app.use('/api', apiRouter);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok', message: 'API is running' });
});

// Global error handler
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Unhandled API Error:', err);
  res.status(500).json({ error: err.message || 'Internal Server Error' });
});

let viteServer: any = null;

// Serve static files in local development
if (process.env.NODE_ENV !== 'production' && !process.env.VERCEL) {
  import('vite').then(async (vite) => {
    viteServer = await vite.createServer({
      server: { middlewareMode: true },
      appType: 'custom'
    });
    app.use(viteServer.middlewares);
  });
}

// Handle all other routes by injecting SEO meta tags
app.get('*', async (req, res) => {
  try {
    const host = req.headers.host || '';
    const userAgent = req.headers['user-agent'] || '';
    const protocol = req.headers['x-forwarded-proto'] || 'https';
    const currentUrl = `${protocol}://${host}${req.url}`;
    
    // Explicit debug log for Facebook bot to help troubleshoot 403s
    if (userAgent.includes('facebookexternalhit')) {
      console.log(`[SEO-BOT] Facebook bot requesting: ${req.url} on host: ${host}`);
    }

    let subdomain = 'www';
    let isEnglish = true;

    // Detect subdomain for main domains
    const mainDomains = ['megpump.com', 'elmsyf.com', 'egymail.net'];
    const matchingDomain = mainDomains.find(d => host.includes(d));

    if (matchingDomain) {
      const parts = host.split('.');
      if (parts.length >= 3) {
        subdomain = parts[0];
      }
    }

    // Determine language based on subdomain or path
    if (subdomain !== 'www' && subdomain !== 'egymail' && subdomain !== 'elmsyf' && subdomain !== 'megpump' && subdomain !== 'megpump') {
      // For subsites: default is AR, prefix 'en-' is EN
      if (subdomain.startsWith('en-')) {
        isEnglish = true;
        subdomain = subdomain.substring(3);
      } else {
        isEnglish = false;
      }
    } else {
      // For main site: default is EN, path '/ar' is AR
      if (req.path.startsWith('/ar')) {
        isEnglish = false;
      } else {
        isEnglish = true;
      }
    }

    // Read the base template.html
    let html = '';
    const isDev = process.env.NODE_ENV !== 'production' && !process.env.VERCEL;
    
    if (isDev) {
      const indexPath = path.resolve(process.cwd(), 'index.html');
      try {
        html = fs.readFileSync(indexPath, 'utf-8');
        if (viteServer) {
          html = await viteServer.transformIndexHtml(req.url, html);
        }
      } catch (err) {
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
      } catch (e) {
        return res.status(404).send('Not found. Please run npm run build first.');
      }
    }

    // Set correct lang and dir on html tag
    html = html.replace('<html lang="en" dir="ltr">', `<html lang="${isEnglish ? 'en' : 'ar'}" dir="${isEnglish ? 'ltr' : 'rtl'}">`);

    // Helper functions for tag replacement
    const replaceMeta = (htmlText: string, attr: string, value: string, isProperty = false) => {
      if (!value) return htmlText;
      const escValue = escapeAttr(value);
      const key = isProperty ? 'property' : 'name';
      const regex = new RegExp(`<meta\\s+[^>]*${key}=["']${attr}["'][^>]*>`, 'i');
      const newTag = `<meta ${key}="${attr}" content="${escValue}" />`;
      
      if (regex.test(htmlText)) {
        return htmlText.replace(regex, newTag);
      } else {
        return htmlText.replace('</head>', `    ${newTag}\n  </head>`);
      }
    };

    const replaceTitle = (htmlText: string, title: string) => {
      const escTitle = escapeAttr(title);
      if (htmlText.includes('<title>')) {
        return htmlText.replace(/<title>.*?<\/title>/i, `<title>${escTitle}</title>`);
      }
      return htmlText.replace('</head>', `    <title>${escTitle}</title>\n  </head>`);
    };

    // 3. Fetch data
    let settings: any = null;
    let apiSettings: any = {};
    const sheetsClient = getSheetsClient();
    const spreadsheetId = cleanEnv(process.env.GOOGLE_SHEET_ID) || '1hc_EedhPf7W3Cr1e2X2wJwsj8RKrYftpNPuSyKJgXqg';
    
    if (sheetsClient && spreadsheetId) {
      const now = Date.now();
      const cacheKey = spreadsheetId;
      
      let fetchFromGoogle = true;

      if (ssrSettingsCache.has(cacheKey) && ssrApiCache.has(cacheKey)) {
        const cachedSettings = ssrSettingsCache.get(cacheKey)!;
        const cachedApi = ssrApiCache.get(cacheKey)!;
        if (now - cachedSettings.timestamp < DATA_CACHE_TTL && now - cachedApi.timestamp < DATA_CACHE_TTL) {
          settings = cachedSettings.data;
          apiSettings = cachedApi.data;
          fetchFromGoogle = false;
        }
      }

      if (fetchFromGoogle) {
        try {
          const [settingsResp, apiResp] = await Promise.all([
            sheetsClient.spreadsheets.values.get({
              spreadsheetId: spreadsheetId,
              range: 'Settings!A2:E',
            }),
            sheetsClient.spreadsheets.values.get({
              spreadsheetId: spreadsheetId,
              range: 'API!A2:C',
            }).catch(() => ({ data: { values: [] } as any }))
          ]);

          const settingsRows = (settingsResp as any).data.values || [];
          settings = {};
          settingsRows.forEach((r: any) => { 
            if (r[0]) settings[r[0]] = r[1]; 
          });

          const apiRows = (apiResp as any).data.values || [];
          apiSettings = {};
          apiRows.forEach((r: any) => {
            if (r[0]) apiSettings[r[0].trim().toLowerCase()] = r[1];
          });
          
          ssrSettingsCache.set(cacheKey, { data: settings, timestamp: now });
          ssrApiCache.set(cacheKey, { data: apiSettings, timestamp: now });
        } catch (e) {
          console.warn('[SSR] Could not fetch global/api settings from Sheets', e);
        }
      }
    }

    const getSetting = (key: string, defaultVal: string = '') => {
      if (!settings) return defaultVal;
      // Try exact match
      if (settings[key] !== undefined) return settings[key];
      // Try lowercase match
      const lowKey = key.toLowerCase();
      if (settings[lowKey] !== undefined) return settings[lowKey];
      // Try to find key that contains our key
      const foundKey = Object.keys(settings).find(k => k.toLowerCase() === lowKey);
      if (foundKey) return settings[foundKey];
      return defaultVal;
    };

    if (subdomain !== 'www' && subdomain !== 'elmsyf' && subdomain !== 'egymail' && subdomain !== 'megpump' && subdomain !== 'megpump') {
      if (sheetsClient && spreadsheetId) {
        try {
          const now = Date.now();
          const cacheKey = `${spreadsheetId}_${subdomain}_ssr`;
          let subsites: any[] = [];
          
          if (subsiteCache.has(cacheKey) && (now - subsiteCache.get(cacheKey)!.timestamp < DATA_CACHE_TTL)) {
            subsites = subsiteCache.get(cacheKey)!.data;
          } else {
            const subsitesResponse = await sheetsClient.spreadsheets.values.get({
              spreadsheetId,
              range: 'Subsites!A2:K',
            });
            subsites = subsitesResponse.data.values || [];
            subsiteCache.set(cacheKey, { data: subsites, timestamp: now });
          }

          const subsiteRow = subsites.find(row => row[0] === subdomain);
          
          if (subsiteRow) {
            let name = isEnglish ? subsiteRow[2] : subsiteRow[3];
            let description = isEnglish ? subsiteRow[4] : subsiteRow[5];
            let imageUrl = subsiteRow[8] || 'https://megpump.com/default-og-image.jpg';
            
            const pathParts = req.path.split('/').filter(Boolean);
            const pageSlug = pathParts[0] === 'ar' ? pathParts[1] : pathParts[0];
            
            if (pageSlug) {
                const tabId = subsiteRow[1];
                try {
                  const pagesCacheKey = `${spreadsheetId}_${tabId}_pages`;
                  let pages: any[] = [];
                  
                  if (subsiteCache.has(pagesCacheKey) && (now - subsiteCache.get(pagesCacheKey)!.timestamp < DATA_CACHE_TTL)) {
                    pages = subsiteCache.get(pagesCacheKey)!.data;
                  } else {
                    const pagesResponse = await sheetsClient.spreadsheets.values.get({
                      spreadsheetId,
                      range: `${tabId}!A2:L`,
                    });
                    pages = pagesResponse.data.values || [];
                    subsiteCache.set(pagesCacheKey, { data: pages, timestamp: now });
                  }
                  
                  const pageRow = pages.find((row: any) => row[1] === pageSlug);
                  if (pageRow) {
                    const pageNameEn = pageRow[2];
                    const pageNameAr = pageRow[3];
                    const pageDescEn = pageRow[4];
                    const pageDescAr = pageRow[5];
                    
                    name = (isEnglish ? pageNameEn : pageNameAr) || pageNameEn || pageNameAr || name;
                    description = (isEnglish ? pageDescEn : pageDescAr) || pageDescEn || pageDescAr || description;
                    if (pageRow[11]) imageUrl = pageRow[11];
                  }
                } catch (e) {
                  console.warn(`[SSR] Subsite page data error for ${subdomain}/${pageSlug}`, e);
                }
            }
            
            const directImg = getDirectImageUrl(imageUrl, host);

            html = replaceTitle(html, name);
            html = replaceMeta(html, 'description', description);
            html = replaceMeta(html, 'og:description', description, true);
            html = replaceMeta(html, 'og:title', name, true);
            html = replaceMeta(html, 'og:image', directImg, true);
            html = replaceMeta(html, 'og:url', currentUrl, true);
            html = replaceMeta(html, 'twitter:title', name);
            html = replaceMeta(html, 'twitter:description', description);
            html = replaceMeta(html, 'twitter:image', directImg);
            html = replaceMeta(html, 'twitter:url', currentUrl);

            if (!html.includes('rel="canonical"')) {
              html = html.replace('</head>', `    <link rel="canonical" href="${currentUrl}" />\n  </head>`);
            }
          }
        } catch (e) {
          console.error('[SSR] Subsite SEO Error:', e);
        }
      }
    } else {
      // Main site SEO
      let title = isEnglish ? 'Megpump - Main' : 'ميج بومب - الرئيسية';
      let description = isEnglish ? 'Welcome to megpump.com' : 'مرحبا بكم في منصة ميج بومب';
      let imageUrl = 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=1200&auto=format&fit=crop';
      let keywords = '';

      if (settings) {
        try {
          const siteName = isEnglish ? (getSetting('site_name_en') || 'megpump.com') : (getSetting('site_name_ar') || 'ميج بومب');
          
          const unitMatch = req.path.match(/\/(ar\/)?units\/([^\/]+)/);
          if (unitMatch) {
            const unitId = unitMatch[2];
            try {
              const unitsCacheKey = `${spreadsheetId}_units_ssr`;
              const now = Date.now();
              let unitsRows: any[] = [];

              if (subsiteCache.has(unitsCacheKey) && (now - subsiteCache.get(unitsCacheKey)!.timestamp < DATA_CACHE_TTL)) {
                unitsRows = subsiteCache.get(unitsCacheKey)!.data;
              } else {
                const unitsResp = await sheetsClient.spreadsheets.values.get({
                  spreadsheetId,
                  range: 'Units!A2:X',
                });
                unitsRows = unitsResp.data.values || [];
                subsiteCache.set(unitsCacheKey, { data: unitsRows, timestamp: now });
              }

              const unitRow = unitsRows.find((r: any) => r[0] === unitId);
              if (unitRow) {
                const unitName = isEnglish ? unitRow[1] : unitRow[2];
                const unitDesc = isEnglish ? unitRow[7] : unitRow[8];
                const unitKeywords = isEnglish ? unitRow[9] : unitRow[10];
                const unitImg = unitRow[5];
                
                title = `${siteName} - ${unitName}`;
                description = unitDesc || description;
                imageUrl = unitImg || imageUrl;
                keywords = unitKeywords || '';
              }
            } catch (e) {
              console.warn(`[SSR] Unit SEO error for ${unitId}`, e);
            }
          } else {
            const pathLower = req.path.toLowerCase();
            let pageKey = 'home';
            
            const checkPath = (key: string, defaultPath: string) => {
              const urlEn = (getSetting(`url_${key}_en`) || '').toLowerCase();
              const urlAr = (getSetting(`url_${key}_ar`) || '').toLowerCase();
              return pathLower.includes(`/${defaultPath}`) || (urlEn && pathLower.includes(`/${urlEn}`)) || (urlAr && pathLower.includes(`/${urlAr}`));
            };

            if (checkPath('about', 'about')) pageKey = 'about';
            else if (checkPath('facilities', 'facilities')) pageKey = 'facilities';
            else if (checkPath('gallery', 'gallery')) pageKey = 'gallery';
            else if (checkPath('units', 'units') || checkPath('packages', 'packages')) pageKey = 'units';
            else if (checkPath('news', 'news')) pageKey = 'news';
            else if (checkPath('contact', 'contact')) pageKey = 'contact';
            else if (checkPath('services', 'services')) pageKey = 'services';
            else if (checkPath('features', 'features')) pageKey = 'features';
            else if (checkPath('portfolio', 'portfolio')) pageKey = 'portfolio';
            else if (checkPath('partners', 'partners')) pageKey = 'partners';
            else if (checkPath('clients', 'clients')) pageKey = 'clients';

            const specificTitle = (isEnglish ? getSetting(`seo_${pageKey}_title_en`) : getSetting(`seo_${pageKey}_title_ar`))
              || (isEnglish ? getSetting(`seo_title_${pageKey}_en`) : getSetting(`seo_title_${pageKey}_ar`))
              || (isEnglish ? getSetting(`site_title_${pageKey}_en`) : getSetting(`site_title_${pageKey}_ar`));
            
            const specificDesc = (isEnglish ? getSetting(`seo_${pageKey}_desc_en`) : getSetting(`seo_${pageKey}_desc_ar`))
              || (isEnglish ? getSetting(`seo_desc_${pageKey}_en`) : getSetting(`seo_desc_${pageKey}_ar`)) 
              || (isEnglish ? getSetting(`seo_description_${pageKey}_en`) : getSetting(`seo_description_${pageKey}_ar`))
              || (isEnglish ? getSetting(`${pageKey}_description_en`) : getSetting(`${pageKey}_description_ar`));
            
            const specificKeywords = (isEnglish ? getSetting(`seo_${pageKey}_keywords_en`) : getSetting(`seo_${pageKey}_keywords_ar`))
              || (isEnglish ? getSetting(`seo_keywords_${pageKey}_en`) : getSetting(`seo_keywords_${pageKey}_ar`))
              || (isEnglish ? getSetting(`seo_keyword_${pageKey}_en`) : getSetting(`seo_keyword_${pageKey}_ar`))
              || getSetting(`seo_${pageKey}_keywords`);
            
            const specificOgImage = getSetting(`seo_${pageKey}_og`) || getSetting(`${pageKey}_og`) || getSetting(`${pageKey}_og_image`) || getSetting(`${pageKey}_image`);

            if (specificTitle) {
               title = specificTitle;
            } else {
               const pageNames: any = {
                 home: isEnglish ? (getSetting('home_title_en') || 'Home') : (getSetting('home_title_ar') || 'الرئيسية'),
                 about: isEnglish ? 'About' : 'من نحن',
                 facilities: isEnglish ? 'Facilities' : 'المرافق',
                 gallery: isEnglish ? 'Gallery' : 'المعرض',
                 units: isEnglish ? 'Units' : 'الوحدات',
                 news: isEnglish ? 'News' : 'الأخبار',
                 contact: isEnglish ? 'Contact' : 'اتصل بنا',
                 services: isEnglish ? (getSetting('services_title_en') || 'Services') : (getSetting('services_title_ar') || 'الخدمات'),
                 features: isEnglish ? 'Features' : 'المميزات',
                 portfolio: isEnglish ? 'Portfolio' : 'سابقة الأعمال',
                 partners: isEnglish ? (getSetting('nav_partners_en') || 'Partners') : (getSetting('nav_partners_ar') || 'الشركاء'),
                 clients: isEnglish ? (getSetting('nav_clients_en') || 'Clients') : (getSetting('nav_clients_ar') || 'العملاء')
               };
               title = `${siteName} - ${pageNames[pageKey]}`;
            }

            if (specificDesc) {
               description = specificDesc;
            } else {
               description = isEnglish 
                 ? (getSetting('main_description_en') || getSetting('site_description_en') || getSetting('footer_desc_en') || getSetting('main_description') || description)
                 : (getSetting('main_description_ar') || getSetting('site_description_ar') || getSetting('footer_desc_ar') || getSetting('main_description') || description);
            }

            if (specificOgImage) imageUrl = specificOgImage;
            if (specificKeywords) keywords = specificKeywords;
          }
        } catch (e) {
          console.error('[SSR] Main SEO Error:', e);
        }
      }

      const directImg = getDirectImageUrl(imageUrl, host);

      html = replaceTitle(html, title);
      html = replaceMeta(html, 'description', description);
      html = replaceMeta(html, 'og:description', description, true);
      html = replaceMeta(html, 'og:title', title, true);
      html = replaceMeta(html, 'og:image', directImg, true);
      html = replaceMeta(html, 'og:url', currentUrl, true);
      html = replaceMeta(html, 'twitter:title', title);
      html = replaceMeta(html, 'twitter:description', description);
      html = replaceMeta(html, 'twitter:image', directImg);
      html = replaceMeta(html, 'twitter:url', currentUrl);

      if (!html.includes('rel="canonical"')) {
        html = html.replace('</head>', `    <link rel="canonical" href="${currentUrl}" />\n  </head>`);
      }
      
      if (keywords) {
        html = replaceMeta(html, 'keywords', keywords);
      }

      // Inject favicons
      if (settings) {
        let faviconTags = '';
        const favLight = getSetting('favicon_url');
        const favDark = getSetting('favicon_dark_url');

        if (favLight) {
          faviconTags += `\n    <link rel="icon" href="${favLight}" media="(prefers-color-scheme: light)">`;
          if (!favDark) faviconTags += `\n    <link rel="icon" href="${favLight}">`;
        }
        if (favDark) {
          faviconTags += `\n    <link rel="icon" href="${favDark}" media="(prefers-color-scheme: dark)">`;
          if (!favLight) faviconTags += `\n    <link rel="icon" href="${favDark}">`;
        }
        if (faviconTags) {
          html = html.replace(/<link rel="icon".*?>/g, ''); 
          html = html.replace('</head>', `${faviconTags}\n  </head>`);
        }
      }

      // Inject API Tracking Scripts
      let headScripts = '';
      let bodyScripts = '';

      if (apiSettings.gtm_id) {
        headScripts += `\n<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${apiSettings.gtm_id}');</script>`;
        bodyScripts += `\n<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=${apiSettings.gtm_id}" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>`;
      }

      if (apiSettings.ga4_id || apiSettings.google_ads_id) {
        const id = apiSettings.ga4_id || apiSettings.google_ads_id;
        headScripts += `\n<script async src="https://www.googletagmanager.com/gtag/js?id=${id}"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());${apiSettings.ga4_id?`gtag('config','${apiSettings.ga4_id}');`:''}${apiSettings.google_ads_id?`gtag('config','${apiSettings.google_ads_id}');`:''}</script>`;
      }

      if (apiSettings.fb_pixel_id) {
        headScripts += `\n<script>!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${apiSettings.fb_pixel_id}');fbq('track','PageView');</script><noscript><img height="1" width="1" style="display:none" src="https://www.facebook.com/tr?id=${apiSettings.fb_pixel_id}&ev=PageView&noscript=1"/></noscript>`;
      }

      if (headScripts) html = html.replace('</head>', `${headScripts}\n  </head>`);
      if (bodyScripts) html = html.replace(/<body.*?>/, match => `${match}\n  ${bodyScripts}`);
    }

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

// Export the Express app as a serverless function for Vercel
export default function handler(req: any, res: any) {
  return app(req, res);
}

// Start local server if not running on Vercel
if (process.env.NODE_ENV !== 'production' && !process.env.VERCEL) {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log(`Local API server running on port ${PORT}`);
  });
}
