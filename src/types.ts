export type CampaignCategory =
  | 'Beauty & Hair'
  | 'YouTube & Gaming'
  | 'Tech & Apps'
  | 'Fitness & Health'
  | 'E-Commerce'
  | 'Music & Entertainment'
  | 'Other';

export type PlatformType = 'TikTok' | 'Instagram Reels' | 'YouTube Shorts';

export type UserRole = 'brand' | 'creator' | 'clipper';

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  handle?: string;
  avatarUrl?: string;
  bio?: string;
  payoutMethod?: string;
  createdAt: string;
}

export interface UserAccount extends UserProfile {
  passwordHash: string; // Stored account password
}

export interface AuthResult {
  success: boolean;
  user?: UserProfile;
  error?: string;
}

export interface SubmittedClip {
  id: string;
  clipperId: string;
  clipperEmail: string;
  clipperName: string;
  campaignId: string;
  campaignTitle: string;
  platform: PlatformType | string;
  clipUrl: string;
  verifiedViews: number;
  earnedAmount: number;
  status: 'pending' | 'verified' | 'paid';
  submittedAt: string;
}

export interface Campaign {
  id: string;
  ownerId?: string; // Links campaign to user account
  ownerEmail?: string;
  title: string;
  brandOrCreator: string;
  creatorAvatar?: string;
  category: CampaignCategory;
  description: string;
  budget: number; // Total budget in USD
  spent: number; // Claimed / Paid out budget in USD
  rateAmount: number; // e.g. $25
  rateViews: number; // e.g. 10000 views ($25 per 10,000 views)
  status: 'active' | 'inactive'; // Inactive when budget filled or toggled
  guidelines: string[];
  assetsUrl?: string;
  targetPlatforms: PlatformType[];
  totalViewsDelivered?: number;
  totalViewsTarget: number;
  createdAt: string;
  featured?: boolean;
}

export interface LaunchCampaignForm {
  title: string;
  brandOrCreator: string;
  category: CampaignCategory;
  description: string;
  budget: number;
  rateAmount: number;
  rateViews: number;
  guidelinesText: string;
  assetsUrl: string;
  targetPlatforms: PlatformType[];
  contactEmail: string;
  ownerId?: string;
}
