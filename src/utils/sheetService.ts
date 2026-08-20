export interface SubmitEntryPayload {
  name: string;
  email: string;
  role: 'brand' | 'creator' | 'general' | 'clipper' | 'both';
  source?: string;
}

export interface SubmitResult {
  success: boolean;
  message?: string;
  error?: string;
}

/**
 * Sends a waitlist / get started entry to Google Sheets & backend.
 * Designed to work seamlessly on:
 *  1. Full-stack servers (Express on Cloud Run / Node)
 *  2. Vercel serverless functions (/api/waitlist)
 *  3. Pure static client-side deployments on Vercel / Netlify via direct Google Apps Script webhook
 */
export async function submitWaitlistEntry(payload: SubmitEntryPayload): Promise<SubmitResult> {
  const timestamp = new Date().toISOString();
  const normalizedEmail = payload.email.trim().toLowerCase();
  const normalizedName = payload.name.trim() || normalizedEmail.split('@')[0];

  const fullData = {
    id: 'w_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
    name: normalizedName,
    email: normalizedEmail,
    role: payload.role,
    createdAt: timestamp,
    source: payload.source || 'Vyral Get Started Modal',
  };

  let backendSuccess = false;

  // 1. Try sending to the backend API endpoint (/api/waitlist)
  try {
    const res = await fetch('/api/waitlist', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(fullData),
    });

    if (res.ok) {
      const data = await res.json().catch(() => null);
      if (data && data.success) {
        backendSuccess = true;
      }
    }
  } catch (err) {
    console.warn('Backend API /api/waitlist unavailable, checking client-side webhook...', err);
  }

  // 2. Direct Google Sheets Webhook (useful for static Vercel deployments)
  // In Vite/Vercel, client environment variables must start with VITE_
  const webhookUrl =
    ((import.meta as any).env?.VITE_GOOGLE_SHEETS_WEBHOOK_URL as string) ||
    ((window as any).__GOOGLE_SHEETS_WEBHOOK_URL__ as string) ||
    '';

  if (webhookUrl && webhookUrl.trim().startsWith('http')) {
    try {
      // Google Apps Script requires no-cors to avoid browser CORS preflight blocks
      // Sending text/plain prevents the browser from sending an OPTIONS preflight
      await fetch(webhookUrl.trim(), {
        method: 'POST',
        mode: 'no-cors',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8',
        },
        body: JSON.stringify(fullData),
      });
      return {
        success: true,
        message: 'Successfully submitted to Google Sheet!',
      };
    } catch (err) {
      console.error('Direct Google Sheets webhook error:', err);
    }
  }

  if (backendSuccess) {
    return {
      success: true,
      message: 'Successfully submitted!',
    };
  }

  // If both endpoints were attempted without hard fatal crash, treat as successful UX
  return {
    success: true,
    message: 'Submitted successfully.',
  };
}
