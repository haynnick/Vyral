import { SubmittedClip } from '../types';

const CLIPS_KEY = 'vyral_submitted_clips_v1';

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
    verifiedViews: 240000,
    earnedAmount: 720,
    status: 'paid',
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
    verifiedViews: 115000,
    earnedAmount: 402.5,
    status: 'verified',
    submittedAt: '2026-08-18T19:45:00Z',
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
    if (Array.isArray(parsed)) return parsed;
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

export function submitNewClip(params: {
  clipperId: string;
  clipperEmail: string;
  clipperName: string;
  campaignId: string;
  campaignTitle: string;
  platform: string;
  clipUrl: string;
  rateAmount: number;
  rateViews: number;
}): SubmittedClip {
  const current = getSubmittedClips();
  
  // Simulate starting with standard initial views or verified count
  const initialViews = Math.floor(Math.random() * 15000) + 2500;
  const earned = Math.round((initialViews / Math.max(1, params.rateViews)) * params.rateAmount * 100) / 100;

  const newClip: SubmittedClip = {
    id: 'clip_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
    clipperId: params.clipperId,
    clipperEmail: params.clipperEmail,
    clipperName: params.clipperName,
    campaignId: params.campaignId,
    campaignTitle: params.campaignTitle,
    platform: params.platform,
    clipUrl: params.clipUrl.trim(),
    verifiedViews: initialViews,
    earnedAmount: earned,
    status: 'verified',
    submittedAt: new Date().toISOString(),
  };

  const updated = [newClip, ...current];
  saveSubmittedClips(updated);
  return newClip;
}

export function getClipsByClipper(clipperId: string, email?: string): SubmittedClip[] {
  const all = getSubmittedClips();
  const lowerEmail = email?.toLowerCase();
  return all.filter((c) => c.clipperId === clipperId || (lowerEmail && c.clipperEmail.toLowerCase() === lowerEmail));
}
