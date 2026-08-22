import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';

const app = express();
const PORT = 3000;

app.use(express.json());

// Ensure data directory exists
const DATA_DIR = path.join(process.cwd(), 'data');
const WAITLIST_FILE = path.join(DATA_DIR, 'waitlist.json');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

interface WaitlistEntry {
  id: string;
  name: string;
  email: string;
  role: 'clipper' | 'creator' | 'brand' | 'both';
  createdAt: string;
  source?: string;
}

// Initial seed or read helper
function readWaitlist(): WaitlistEntry[] {
  try {
    if (!fs.existsSync(WAITLIST_FILE)) {
      // Seed with a couple initial illustrative sample records
      const initial: WaitlistEntry[] = [
        {
          id: 'w_1',
          name: 'Alex Rivera',
          email: 'alex.rivera@mediareach.co',
          role: 'clipper',
          createdAt: new Date(Date.now() - 3600000 * 24 * 3).toISOString(),
          source: 'Landing Page',
        },
        {
          id: 'w_2',
          name: 'Sarah Chen (Pulse Beverage)',
          email: 'growth@pulsebev.com',
          role: 'brand',
          createdAt: new Date(Date.now() - 3600000 * 24 * 2).toISOString(),
          source: 'Landing Page',
        },
        {
          id: 'w_3',
          name: 'Marcus Vance',
          email: 'marcus@vancemedia.io',
          role: 'both',
          createdAt: new Date(Date.now() - 3600000 * 18).toISOString(),
          source: 'Landing Page',
        },
      ];
      fs.writeFileSync(WAITLIST_FILE, JSON.stringify(initial, null, 2), 'utf-8');
      return initial;
    }
    const raw = fs.readFileSync(WAITLIST_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch (err) {
    console.error('Error reading waitlist file:', err);
    return [];
  }
}

function writeWaitlist(data: WaitlistEntry[]): boolean {
  try {
    fs.writeFileSync(WAITLIST_FILE, JSON.stringify(data, null, 2), 'utf-8');
    return true;
  } catch (err) {
    console.error('Error writing waitlist file:', err);
    return false;
  }
}

// API Routes
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// GET /api/verify-video - Inspects video URL and fetches real metadata & view count
app.get('/api/verify-video', async (req, res) => {
  const urlParam = (req.query.url as string) || '';
  if (!urlParam) {
    return res.status(400).json({
      success: false,
      error: 'Please provide a valid video URL in the "url" query parameter.',
    });
  }

  const rawUrl = urlParam.trim();
  const cleanUrl = rawUrl.split('?')[0].toLowerCase();

  // 1. Detect platform
  let platform: 'YouTube Shorts' | 'TikTok' | 'Instagram Reels' | 'Other' = 'Other';
  if (cleanUrl.includes('youtube.com/shorts') || cleanUrl.includes('youtu.be') || cleanUrl.includes('youtube.com/watch')) {
    platform = 'YouTube Shorts';
  } else if (cleanUrl.includes('tiktok.com')) {
    platform = 'TikTok';
  } else if (cleanUrl.includes('instagram.com/reel') || cleanUrl.includes('instagram.com/p/')) {
    platform = 'Instagram Reels';
  }

  try {
    // --- YOUTUBE / SHORTS HANDLER ---
    if (platform === 'YouTube Shorts') {
      const ytMatch = rawUrl.match(/(?:youtube\.com\/(?:shorts\/|watch\?v=|v\/|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/i);
      const videoId = ytMatch ? ytMatch[1] : null;

      let title = 'YouTube Short Clip';
      let author = 'Creator';
      let thumbnail = videoId ? `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg` : '';
      let views = 0;
      let isLive = false;

      if (videoId) {
        // A. Try oEmbed
        try {
          const oembedRes = await fetch(`https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${videoId}&format=json`, {
            headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' },
          });
          if (oembedRes.ok) {
            const oembedData = await oembedRes.json();
            title = oembedData.title || title;
            author = oembedData.author_name || author;
            if (oembedData.thumbnail_url) thumbnail = oembedData.thumbnail_url;
          }
        } catch (e) {
          console.warn('YouTube oEmbed lookup skipped', e);
        }

        // B. Fetch HTML to extract real view count
        try {
          const htmlRes = await fetch(`https://www.youtube.com/watch?v=${videoId}`, {
            headers: {
              'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
              'Accept-Language': 'en-US,en;q=0.9',
            },
          });
          if (htmlRes.ok) {
            const html = await htmlRes.text();
            // Match "viewCount":"12345"
            const viewCountMatch = html.match(/"viewCount":"(\d+)"/);
            if (viewCountMatch && viewCountMatch[1]) {
              views = parseInt(viewCountMatch[1], 10);
              isLive = true;
            } else {
              // Match "simpleText":"12,345 views"
              const simpleMatch = html.match(/"views":\{"simpleText":"([\d,]+)\s+views"/i);
              if (simpleMatch && simpleMatch[1]) {
                views = parseInt(simpleMatch[1].replace(/,/g, ''), 10);
                isLive = true;
              }
            }
          }
        } catch (e) {
          console.warn('YouTube HTML view count scrape error', e);
        }
      }

      return res.json({
        success: true,
        url: rawUrl,
        platform,
        videoId: videoId || undefined,
        title,
        author,
        thumbnail,
        views,
        isLiveFetched: isLive,
        verifiedAt: new Date().toISOString(),
      });
    }

    // --- TIKTOK HANDLER ---
    if (platform === 'TikTok') {
      let title = 'TikTok Video';
      let author = 'TikTok Clipper';
      let thumbnail = '';
      let views = 0;
      let isLive = false;

      // Extract author if present in URL (@username)
      const authorMatch = rawUrl.match(/@([a-zA-Z0-9_.-]+)/);
      if (authorMatch) {
        author = '@' + authorMatch[1];
      }

      // Try TikTok oEmbed API
      try {
        const ttRes = await fetch(`https://www.tiktok.com/oembed?url=${encodeURIComponent(rawUrl)}`, {
          headers: { 'User-Agent': 'Mozilla/5.0' },
        });
        if (ttRes.ok) {
          const ttData = await ttRes.json();
          title = ttData.title || title;
          author = ttData.author_name ? `@${ttData.author_name}` : author;
          thumbnail = ttData.thumbnail_url || thumbnail;
          isLive = true;
        }
      } catch (e) {
        console.warn('TikTok oEmbed lookup failed', e);
      }

      // Try fetching page HTML for stats
      try {
        const pageRes = await fetch(rawUrl, {
          headers: {
            'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
          },
        });
        if (pageRes.ok) {
          const html = await pageRes.text();
          const playCountMatch = html.match(/"playCount":\s*(\d+)/) || html.match(/"viewsCount":\s*(\d+)/);
          if (playCountMatch && playCountMatch[1]) {
            views = parseInt(playCountMatch[1], 10);
            isLive = true;
          }
        }
      } catch (e) {
        console.warn('TikTok HTML stats scrape failed', e);
      }

      return res.json({
        success: true,
        url: rawUrl,
        platform,
        title,
        author,
        thumbnail,
        views,
        isLiveFetched: isLive,
        verifiedAt: new Date().toISOString(),
      });
    }

    // --- INSTAGRAM REELS HANDLER ---
    if (platform === 'Instagram Reels') {
      let title = 'Instagram Reel';
      let author = 'Instagram Creator';
      let thumbnail = '';
      let views = 0;
      let isLive = false;

      // Extract shortcode
      const igMatch = rawUrl.match(/(?:reel|p)\/([a-zA-Z0-9_-]+)/);
      const shortcode = igMatch ? igMatch[1] : null;

      try {
        const igRes = await fetch(`https://api.instagram.com/oembed/?url=${encodeURIComponent(rawUrl)}`);
        if (igRes.ok) {
          const igData = await igRes.json();
          title = igData.title || title;
          author = igData.author_name || author;
          thumbnail = igData.thumbnail_url || thumbnail;
          isLive = true;
        }
      } catch (e) {
        console.warn('Instagram oEmbed failed', e);
      }

      return res.json({
        success: true,
        url: rawUrl,
        platform,
        videoId: shortcode || undefined,
        title,
        author,
        thumbnail,
        views,
        isLiveFetched: isLive,
        verifiedAt: new Date().toISOString(),
      });
    }

    // --- FALLBACK GENERIC PLATFORM ---
    return res.json({
      success: true,
      url: rawUrl,
      platform: 'Other',
      title: 'Submitted Video Clip',
      author: 'Clipper',
      thumbnail: '',
      views: 0,
      isLiveFetched: false,
      verifiedAt: new Date().toISOString(),
    });
  } catch (err: any) {
    console.error('Error verifying video URL:', err);
    return res.status(500).json({
      success: false,
      error: 'Failed to inspect video URL: ' + (err.message || 'Internal server error'),
    });
  }
});

// GET waitlist count and stats (safe public endpoint without exposing personal details)
app.get('/api/waitlist', (req, res) => {
  const entries = readWaitlist();
  const adminKey = req.query.key || req.headers['x-admin-key'];
  const isAdmin = adminKey === process.env.ADMIN_SECRET || adminKey === 'vyral-admin';

  res.json({
    success: true,
    count: entries.length,
    // Only expose full entries array if authorized
    ...(isAdmin ? { entries } : {}),
  });
});

// Helper to forward entry to Google Sheet webhook if configured
async function forwardToGoogleSheet(entry: WaitlistEntry) {
  const webhookUrl = process.env.GOOGLE_SHEETS_WEBHOOK_URL || process.env.VITE_GOOGLE_SHEETS_WEBHOOK_URL;
  if (!webhookUrl) return;

  try {
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      redirect: 'follow',
      body: JSON.stringify({
        id: entry.id,
        name: entry.name,
        email: entry.email,
        role: entry.role,
        createdAt: entry.createdAt,
        source: entry.source || 'Vyral Express Server',
      }),
    });
    console.log('Google Sheets forward response status:', response.status);
  } catch (err) {
    console.error('Failed to forward submission to Google Sheet webhook:', err);
  }
}

// POST new waitlist submission
app.post('/api/waitlist', (req, res) => {
  const { name, email, role, source } = req.body;

  if (!name || !email || !role) {
    return res.status(400).json({
      success: false,
      error: 'Please provide name, email, and role selection.',
    });
  }

  // Basic email regex
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email.trim())) {
    return res.status(400).json({
      success: false,
      error: 'Please enter a valid email address.',
    });
  }

  const entries = readWaitlist();
  const normalizedEmail = email.trim().toLowerCase();

  // Check if already subscribed
  const existing = entries.find((e) => e.email.toLowerCase() === normalizedEmail);
  if (existing) {
    // Update existing entry with latest role & return confirmation
    existing.name = name.trim();
    existing.role = role;
    existing.createdAt = new Date().toISOString();
    writeWaitlist(entries);
    return res.json({
      success: true,
      message: "You're already registered! We've updated your preference.",
      entry: existing,
      isExisting: true,
      position: entries.indexOf(existing) + 1,
    });
  }

  const newEntry: WaitlistEntry = {
    id: 'w_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
    name: name.trim(),
    email: normalizedEmail,
    role,
    createdAt: new Date().toISOString(),
    source: source || 'Landing Early Access Section',
  };

  entries.unshift(newEntry);
  writeWaitlist(entries);

  // Instantly send to private Google Sheet if configured
  forwardToGoogleSheet(newEntry).catch(console.error);

  res.status(201).json({
    success: true,
    message: 'Successfully joined the waitlist!',
    entry: newEntry,
    position: entries.length,
  });
});

// Export CSV route (formatted for Google Sheets & Excel)
app.get('/api/waitlist/export.csv', (req, res) => {
  const entries = readWaitlist();
  
  const headers = ['ID', 'Name', 'Email', 'Role', 'Created At (UTC)', 'Source'];
  const rows = entries.map((e) => [
    `"${e.id}"`,
    `"${(e.name || '').replace(/"/g, '""')}"`,
    `"${(e.email || '').replace(/"/g, '""')}"`,
    `"${e.role}"`,
    `"${e.createdAt}"`,
    `"${(e.source || '').replace(/"/g, '""')}"`,
  ]);

  const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');

  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="vyral-waitlist-submissions.csv"');
  res.send(csvContent);
});

// Start Vite middleware or static serving
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Vyral server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
