import { SubmittedClip, ClipStatus } from '../types';

const CLIPS_KEY = 'vyral_submitted_clips_v3';

/**
 * Calculates money earned automatically from verified views and campaign rates.
 */
export function calculateAutoEarned(views: number, rateAmount: number, rateViews: number): number {
  if (!views || views <= 0 || !rateAmount || !rateViews) return 0;
  return Math.round((views / Math.max(1, rateViews)) * rateAmount * 100) / 100;
}

const INITIAL_CLIPS: SubmittedClip[] = [
  {
    id: 'clip_demo_1',
    clipperId: 'user_clipper_demo',
    clipperEmail: 'clipper.pro@gmail.com',
    clipperName: 'Alex Rivera',
    campaignId: 'camp_voltx_energy_active',
    campaignTitle: 'VoltX Clean Focus Nootropic Energy Drink',
    platform: 'TikTok',
    clipUrl: 'https://tiktok.com/@alexclips/video/73918239019283',
    videoTitle: 'Studying 12 hours straight with zero crash #VoltX #ad',
    authorName: '@alexclips',
    thumbnailUrl: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=400&auto=format&fit=crop&q=80',
    verifiedViews: 240000,
    lastVerifiedAt: '2026-08-20T10:00:00Z',
    earnedAmount: 720,
    status: 'auto_paid',
    approvedAt: '2026-08-17T09:15:00Z',
    paidAt: '2026-08-21T11:00:00Z',
    submittedAt: '2026-08-16T14:20:00Z',
  },
  {
    id: 'clip_demo_2',
    clipperId: 'user_clipper_demo',
    clipperEmail: 'clipper.pro@gmail.com',
    clipperName: 'Alex Rivera',
    campaignId: 'camp_aetheria_rpg_active',
    campaignTitle: 'Aetheria: Neon Cyberpunk RPG (Steam Global Launch)',
    platform: 'YouTube Shorts',
    clipUrl: 'https://youtube.com/shorts/q9X_81y0AbC',
    videoTitle: 'Secret Katana combo one-shots the Cyber Dragon in Aetheria',
    authorName: 'Alex Gaming Shorts',
    thumbnailUrl: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=400&auto=format&fit=crop&q=80',
    verifiedViews: 115000,
    lastVerifiedAt: '2026-08-21T18:30:00Z',
    earnedAmount: 402.5,
    status: 'active_earning',
    approvedAt: '2026-08-19T10:00:00Z',
    submittedAt: '2026-08-18T19:45:00Z',
  },
  {
    id: 'clip_demo_3',
    clipperId: 'user_clipper_demo',
    clipperEmail: 'clipper.pro@gmail.com',
    clipperName: 'Alex Rivera',
    campaignId: 'camp_voltx_energy_active',
    campaignTitle: 'VoltX Clean Focus Nootropic Energy Drink',
    platform: 'TikTok',
    clipUrl: 'https://tiktok.com/@alexclips/video/74029182390192',
    videoTitle: 'POV: You swapped your 4th cold brew for Alpha-GPC energy',
    authorName: '@alexclips',
    thumbnailUrl: 'https://images.unsplash.com/photo-1550345332-09e3ac987658?w=400&auto=format&fit=crop&q=80',
    verifiedViews: 38400,
    lastVerifiedAt: '2026-08-22T06:00:00Z',
    earnedAmount: 115.2, // Automatically converted from 38.4k views @ $30/10k
    status: 'active_earning',
    submittedAt: '2026-08-22T05:30:00Z',
  },
];

export function getSubmittedClips(): SubmittedClip[] {
  try {
    const raw = localStorage.getItem(CLIPS_KEY);
    if (!raw) {
      localStorage.setItem(CLIPS_KEY, JSON.stringify(INITIAL_CLIPS));
      return INITIAL_CLIPS;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed.map((c: any) => ({
        ...c,
        status: (c.status === 'pending_approval' || c.status === 'pending' || c.status === 'approved' ? 'active_earning' : c.status === 'paid' ? 'auto_paid' : c.status) as ClipStatus,
      }));
    }
    return INITIAL_CLIPS;
  } catch (err) {
    console.error('Failed reading submitted clips', err);
    return INITIAL_CLIPS;
  }
}

export function saveSubmittedClips(clips: SubmittedClip[]): void {
  try {
    localStorage.setItem(CLIPS_KEY, JSON.stringify(clips));
  } catch (err) {
    console.error('Failed saving clips', err);
  }
}

/**
 * Submits a new clip.
 * The platform immediately checks live views and automatically converts them into cash earnings!
 */
export function submitNewClip(params: {
  clipperId: string;
  clipperEmail: string;
  clipperName: string;
  campaignId: string;
  campaignTitle: string;
  platform: string;
  clipUrl: string;
  videoTitle?: string;
  authorName?: string;
  thumbnailUrl?: string;
  initialViews?: number;
  rateAmount: number;
  rateViews: number;
}): SubmittedClip {
  const current = getSubmittedClips();
  const views = params.initialViews || 0;
  const earned = calculateAutoEarned(views, params.rateAmount, params.rateViews);

  const newClip: SubmittedClip = {
    id: 'clip_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
    clipperId: params.clipperId,
    clipperEmail: params.clipperEmail,
    clipperName: params.clipperName,
    campaignId: params.campaignId,
    campaignTitle: params.campaignTitle,
    platform: params.platform,
    clipUrl: params.clipUrl.trim(),
    videoTitle: params.videoTitle || undefined,
    authorName: params.authorName || undefined,
    thumbnailUrl: params.thumbnailUrl || undefined,
    verifiedViews: views,
    lastVerifiedAt: new Date().toISOString(),
    earnedAmount: earned,
    status: 'active_earning',
    submittedAt: new Date().toISOString(),
  };

  const updated = [newClip, ...current];
  saveSubmittedClips(updated);
  return newClip;
}

/**
 * Updates verified views from live video scan and automatically converts to money.
 */
export function updateClipViews(
  clipId: string,
  views: number,
  rateAmount: number,
  rateViews: number,
  meta?: { title?: string; authorName?: string; thumbnailUrl?: string }
): SubmittedClip | null {
  const current = getSubmittedClips();
  let updatedClip: SubmittedClip | null = null;

  const updated = current.map((clip) => {
    if (clip.id === clipId) {
      const earned = calculateAutoEarned(views, rateAmount, rateViews);

      updatedClip = {
        ...clip,
        verifiedViews: views,
        lastVerifiedAt: new Date().toISOString(),
        earnedAmount: earned,
        ...(clip.status === 'flagged' || clip.status === 'rejected' ? {} : { status: 'active_earning' as const }),
        ...(meta?.title ? { videoTitle: meta.title } : {}),
        ...(meta?.authorName ? { authorName: meta.authorName } : {}),
        ...(meta?.thumbnailUrl ? { thumbnailUrl: meta.thumbnailUrl } : {}),
      };
      return updatedClip;
    }
    return clip;
  });

  saveSubmittedClips(updated);
  return updatedClip;
}

/**
 * Flags/Disputes a clip if fraudulent or violating terms.
 */
export function flagClip(clipId: string, reason: string): SubmittedClip | null {
  const current = getSubmittedClips();
  let updatedClip: SubmittedClip | null = null;

  const updated = current.map((clip) => {
    if (clip.id === clipId) {
      updatedClip = {
        ...clip,
        status: 'flagged' as const,
        rejectionReason: reason || 'Flagged for investigation',
      };
      return updatedClip;
    }
    return clip;
  });

  saveSubmittedClips(updated);
  return updatedClip;
}

/**
 * Compatibility stubs for approving/rejecting/marking paid if invoked
 */
export function approveClip(
  clipId: string,
  approverName: string,
  rateAmount: number,
  rateViews: number
): SubmittedClip | null {
  return updateClipViews(clipId, 0, rateAmount, rateViews);
}

export function rejectClip(clipId: string, reason: string): SubmittedClip | null {
  return flagClip(clipId, reason);
}

export function markClipPaid(clipId: string): SubmittedClip | null {
  const current = getSubmittedClips();
  let updatedClip: SubmittedClip | null = null;

  const updated = current.map((clip) => {
    if (clip.id === clipId) {
      updatedClip = {
        ...clip,
        status: 'auto_paid' as const,
        paidAt: new Date().toISOString(),
      };
      return updatedClip;
    }
    return clip;
  });

  saveSubmittedClips(updated);
  return updatedClip;
}

/**
 * Deletes a submitted clip
 */
export function deleteClip(clipId: string): void {
  const current = getSubmittedClips();
  const updated = current.filter((c) => c.id !== clipId);
  saveSubmittedClips(updated);
}

export function getClipsByClipper(clipperId: string, email?: string): SubmittedClip[] {
  const all = getSubmittedClips();
  const lowerEmail = email?.toLowerCase();
  return all.filter((c) => c.clipperId === clipperId || (lowerEmail && c.clipperEmail.toLowerCase() === lowerEmail));
}

export function getClipsByCampaign(campaignId: string): SubmittedClip[] {
  const all = getSubmittedClips();
  return all.filter((c) => c.campaignId === campaignId);
}

export function getClipsForBrandCampaigns(campaignIds: string[]): SubmittedClip[] {
  const all = getSubmittedClips();
  const set = new Set(campaignIds);
  return all.filter((c) => set.has(c.campaignId));
}

