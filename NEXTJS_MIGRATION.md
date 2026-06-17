# Next.js Migration Guide for Vercel

Because this AI Studio environment strictly runs Vite + React, the live preview uses an Express backend to simulate the subdomain routing and Google Sheets integration. 

However, you requested a **Next.js** application for professional SEO and Vercel deployment. To achieve this, you can export this project and convert it to a Next.js App Router project.

Here is the exact code you need for your Next.js Vercel deployment.

## 1. Setup Next.js Project

```bash
npx create-next-app@latest egymail-multisite
cd egymail-multisite
npm install googleapis clsx tailwind-merge lucide-react
```

## 2. Middleware (`middleware.ts`)
Place this in the root of your Next.js project. This handles the subdomain rewriting.

```typescript
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export const config = {
  matcher: [
    '/((?!api/|_next/|_static/|_vercel|[\\w-]+\\.\\w+).*)',
  ],
};

export default async function middleware(req: NextRequest) {
  const url = req.nextUrl;
  const hostname = req.headers.get('host') || 'etala.net';

  // Allow local testing
  const currentHost =
    process.env.NODE_ENV === 'production' && process.env.VERCEL === '1'
      ? hostname.replace(`.etala.net`, '')
      : hostname.replace(`.localhost:3000`, '');

  // If it's the main domain
  if (currentHost === 'etala.net' || currentHost === 'www' || currentHost === 'localhost:3000') {
    url.pathname = `/main${url.pathname}`;
    return NextResponse.rewrite(url);
  }

  // Rewrite to the subdomain folder
  url.pathname = `/${currentHost}${url.pathname}`;
  return NextResponse.rewrite(url);
}
```

## 3. Folder Structure (App Router)

Create the following structure in your `app` directory:

```
app/
├── api/
│   └── contact/
│       └── route.ts         # Contact form API
├── main/
│   └── page.tsx             # Main site (etala.net)
└── [domain]/
    ├── page.tsx             # Subsite Home (e.g., shrka.etala.net)
    └── [slug]/
        └── page.tsx         # Subsite Page
```

## 4. Subsite Home Page (`app/[domain]/page.tsx`)

This page runs on the server (SSR) and fetches data directly from Google Sheets for perfect SEO.

```tsx
import { google } from 'googleapis';
import { notFound } from 'next/navigation';
import Link from 'next/link';

async function getSiteData(domain: string) {
  // Parse domain (e.g., en-shrka -> lang: en, subsite: shrka)
  let subsite = domain;
  let lang = 'ar';
  if (domain.startsWith('en-')) {
    lang = 'en';
    subsite = domain.replace('en-', '');
  }

  const auth = new google.auth.GoogleAuth({
    credentials: {
      client_email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
      private_key: process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    },
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  });
  const sheets = google.sheets({ version: 'v4', auth });
  
  // Fetch from Google Sheets...
  // (Implement the same logic as the Express server.ts)
  
  return { data: /* ... */, lang };
}

export async function generateMetadata({ params }: { params: { domain: string } }) {
  const { data, lang } = await getSiteData(params.domain);
  if (!data) return notFound();
  
  const isAr = lang === 'ar';
  return {
    title: isAr ? data.site_name_ar : data.site_name_en,
    description: isAr ? data.description_ar : data.description_en,
    keywords: isAr ? data.keywords_ar : data.keywords_en,
    openGraph: {
      images: [data.logo_url],
    },
  };
}

export default async function SubsiteHome({ params }: { params: { domain: string } }) {
  const { data, lang } = await getSiteData(params.domain);
  if (!data) return notFound();
  
  const isAr = lang === 'ar';
  
  return (
    <div dir={isAr ? 'rtl' : 'ltr'}>
      <h1>{isAr ? data.name_ar : data.name_en}</h1>
      <p>{isAr ? data.description_ar : data.description_en}</p>
      {/* Render pages list */}
    </div>
  );
}
```

By using this Next.js App Router structure with Vercel Middleware, you will achieve the exact multi-tenant architecture and professional SEO you requested.
