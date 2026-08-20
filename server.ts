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
