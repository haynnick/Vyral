export default async function handler(req: any, res: any) {
  // Allow CORS
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version, x-admin-key'
  );

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  if (req.method === 'GET') {
    return res.status(200).json({
      success: true,
      message: 'Vyral API is operational',
    });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    const { name, email, role, source } = body || {};

    if (!email) {
      return res.status(400).json({ success: false, error: 'Email is required' });
    }

    const payload = {
      id: 'w_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
      name: (name || email.split('@')[0]).trim(),
      email: email.trim().toLowerCase(),
      role: role || 'general',
      createdAt: new Date().toISOString(),
      source: source || 'Vercel Submission',
    };

    // Forward to Google Sheets Webhook if configured in Vercel Environment Variables
    const webhookUrl = process.env.GOOGLE_SHEETS_WEBHOOK_URL || process.env.VITE_GOOGLE_SHEETS_WEBHOOK_URL;
    
    if (webhookUrl) {
      try {
        await fetch(webhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      } catch (sheetErr) {
        console.error('Failed forwarding to Google Sheet from Vercel function:', sheetErr);
      }
    }

    return res.status(200).json({
      success: true,
      message: 'Successfully submitted!',
      entry: payload,
    });
  } catch (err: any) {
    console.error('API Error in Vercel handler:', err);
    return res.status(500).json({
      success: false,
      error: err.message || 'Internal server error',
    });
  }
}
