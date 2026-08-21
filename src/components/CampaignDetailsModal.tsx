import React, { useState, useEffect } from 'react';
import {
  X,
  Sparkles,
  ExternalLink,
  DollarSign,
  Eye,
  CheckCircle2,
  Lock,
  Share2,
  FolderDown,
  Video,
  Copy,
  Check,
  AlertCircle,
  Edit3,
  Trash2,
} from 'lucide-react';
import { Campaign, UserProfile } from '../types';
import { submitWaitlistEntry } from '../utils/sheetService';
import { submitNewClip } from '../utils/clipStore';

interface CampaignDetailsModalProps {
  campaign: Campaign | null;
  isOpen: boolean;
  onClose: () => void;
  onFillCampaign: (campaignId: string) => void;
  currentUser?: UserProfile | null;
  onOpenEditCampaign?: (campaign: Campaign) => void;
  onDeleteCampaign?: (campaignId: string) => void;
}

export const CampaignDetailsModal: React.FC<CampaignDetailsModalProps> = ({
  campaign,
  isOpen,
  onClose,
  onFillCampaign,
  currentUser,
  onOpenEditCampaign,
  onDeleteCampaign,
}) => {
  const [clipperEmail, setClipperEmail] = useState('');
  const [clipUrl, setClipUrl] = useState('');
  const [platform, setPlatform] = useState('TikTok');
  const [submittedClip, setSubmittedClip] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    if (currentUser?.email) {
      setClipperEmail(currentUser.email);
    }
  }, [currentUser, isOpen]);

  if (!isOpen || !campaign) return null;

  const isInactive = campaign.status === 'inactive';
  const fillPercent = Math.min(100, Math.round((campaign.spent / Math.max(1, campaign.budget)) * 100));
  const remainingBudget = Math.max(0, campaign.budget - campaign.spent);

  // Check if current user is the true owner of this specific campaign
  const isOwner = Boolean(
    currentUser &&
      ((campaign.ownerId && campaign.ownerId === currentUser.id) ||
        (campaign.ownerEmail && currentUser.email && campaign.ownerEmail.toLowerCase() === currentUser.email.toLowerCase()))
  );

  const handleCopyAssets = () => {
    if (campaign.assetsUrl) {
      navigator.clipboard.writeText(campaign.assetsUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  const handleSubmitClip = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clipperEmail || !clipUrl) return;

    setSubmitting(true);
    try {
      // Save locally to user's clips store
      submitNewClip({
        clipperId: currentUser?.id || 'guest_clipper',
        clipperEmail: clipperEmail,
        clipperName: currentUser?.name || clipperEmail.split('@')[0],
        campaignId: campaign.id,
        campaignTitle: campaign.title,
        platform,
        clipUrl,
        rateAmount: campaign.rateAmount,
        rateViews: campaign.rateViews,
      });

      // Also sync to Google Sheets
      await submitWaitlistEntry({
        name: currentUser?.name ? `${currentUser.name} (Clipper)` : `Clipper for ${campaign.title}`,
        email: clipperEmail,
        role: 'clipper',
        source: `Submitted Clip: ${clipUrl} (${platform}) for Campaign ${campaign.title}`,
      });
      setSubmittedClip(true);
    } catch (err) {
      console.warn('Clip submission error', err);
      setSubmittedClip(true);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      id="campaign-details-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-2xl bg-[#0C140F] border border-green-500/30 rounded-2xl shadow-2xl overflow-hidden my-8 text-white">
        {/* Glow Top Bar */}
        <div
          className={`absolute top-0 left-0 right-0 h-1 ${
            isInactive
              ? 'bg-gray-600'
              : 'bg-gradient-to-r from-green-500 via-emerald-400 to-green-600'
          }`}
        />

        {/* Top Action / Close Controls */}
        <div className="absolute top-4 right-4 flex items-center gap-2 z-10">
          {/* Owner Quick Edit / Remove */}
          {isOwner && onOpenEditCampaign && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenEditCampaign(campaign);
              }}
              className="px-2.5 py-1 rounded-lg bg-green-500/20 hover:bg-green-500/30 text-green-400 border border-green-500/40 text-xs font-bold flex items-center gap-1 transition-all cursor-pointer"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Edit Campaign</span>
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full text-gray-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Close Modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 sm:p-8 space-y-6 max-h-[85vh] overflow-y-auto">
          {/* Header Info */}
          <div className="space-y-2 pr-24">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-green-400 bg-green-950/60 px-2.5 py-1 rounded-full border border-green-500/20">
                {campaign.category}
              </span>

              {isInactive ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-400 bg-black/60 px-2.5 py-1 rounded-full border border-white/10">
                  <Lock className="w-3.5 h-3.5" />
                  <span>100% Filled (Inactive)</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-green-400 bg-green-950/80 px-2.5 py-1 rounded-full border border-green-500/30">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                  <span>Active Campaign</span>
                </span>
              )}
            </div>

            <h2 className="text-2xl sm:text-3xl font-black text-white">{campaign.title}</h2>
            <div className="text-sm text-gray-400 font-medium flex items-center gap-2">
              <span>By {campaign.brandOrCreator}</span>
            </div>
          </div>

          {/* Rate & Budget Highlights */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-[#121E17] border border-green-900/60 space-y-1">
              <div className="text-xs text-gray-400 uppercase font-bold tracking-wider">Payout Rate</div>
              <div className="text-2xl font-black text-green-400">
                ${campaign.rateAmount}{' '}
                <span className="text-sm font-normal text-gray-300">
                  / {campaign.rateViews.toLocaleString()} Views
                </span>
              </div>
              <div className="text-[11px] text-gray-400">
                Verified CPM: ${((campaign.rateAmount / campaign.rateViews) * 1000).toFixed(2)} per 1,000 views
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#121E17] border border-green-900/60 space-y-2">
              <div className="flex justify-between text-xs font-bold">
                <span className="text-gray-400 uppercase tracking-wider">Budget Allocation</span>
                <span className={isInactive ? 'text-gray-400' : 'text-green-400'}>
                  ${campaign.spent.toLocaleString()} / ${campaign.budget.toLocaleString()} ({fillPercent}%)
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-black/60 overflow-hidden border border-white/5">
                <div
                  className={`h-full transition-all ${
                    isInactive ? 'bg-gray-500' : 'bg-gradient-to-r from-green-500 to-emerald-400'
                  }`}
                  style={{ width: `${fillPercent}%` }}
                />
              </div>
              <div className="text-[11px] text-gray-400 flex justify-between">
                <span>{isInactive ? 'No budget remaining' : `$${remainingBudget.toLocaleString()} remaining`}</span>
                <span>{campaign.totalViewsTarget.toLocaleString()} Views Target</span>
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400">Campaign Brief</h4>
            <p className="text-sm text-gray-200 leading-relaxed bg-white/5 p-3.5 rounded-xl border border-white/5">
              {campaign.description}
            </p>
          </div>

          {/* Target Platforms */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400">Accepted Platforms</h4>
            <div className="flex flex-wrap gap-2">
              {campaign.targetPlatforms.map((p) => (
                <span
                  key={p}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-lg bg-[#121E17] border border-green-900/50 text-green-300"
                >
                  <Video className="w-3.5 h-3.5 text-green-400" />
                  <span>{p}</span>
                </span>
              ))}
            </div>
          </div>

          {/* Guidelines */}
          {campaign.guidelines && campaign.guidelines.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400">
                Clip Requirements & Rules
              </h4>
              <ul className="space-y-1.5">
                {campaign.guidelines.map((g, idx) => (
                  <li key={idx} className="text-xs text-gray-300 flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-400 mt-1.5 shrink-0" />
                    <span>{g}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Raw Media Assets */}
          {campaign.assetsUrl && (
            <div className="p-4 rounded-xl bg-green-950/40 border border-green-500/30 flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-0.5">
                <div className="text-xs font-bold text-white flex items-center gap-1.5">
                  <FolderDown className="w-4 h-4 text-green-400" />
                  <span>Raw Footage & B-Roll Folder</span>
                </div>
                <div className="text-[11px] text-gray-400">Download high-res media clips & audio</div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyAssets}
                  className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold text-gray-200 transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  {copiedLink ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedLink ? 'Copied' : 'Copy Link'}</span>
                </button>

                <a
                  href={campaign.assetsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3.5 py-1.5 rounded-lg bg-green-500 hover:bg-green-400 text-black text-xs font-bold transition-colors flex items-center gap-1.5"
                >
                  <span>Open Folder</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          )}

          {/* Submit Clip Form / Action Area */}
          {isInactive ? (
            <div className="p-4 rounded-xl bg-white/5 border border-white/10 text-center space-y-2">
              <div className="inline-flex items-center gap-2 text-xs font-bold text-gray-400">
                <Lock className="w-4 h-4 text-gray-400" />
                <span>This campaign is 100% filled and no longer accepting clips.</span>
              </div>
              <p className="text-[11px] text-gray-500">
                The total budget of ${campaign.budget.toLocaleString()} has been fully claimed by clippers.
              </p>
            </div>
          ) : (
            <div className="pt-2 border-t border-white/5">
              {submittedClip ? (
                <div className="p-4 rounded-xl bg-green-950/60 border border-green-500/30 text-center space-y-2">
                  <CheckCircle2 className="w-8 h-8 text-green-400 mx-auto" />
                  <div className="text-sm font-bold text-white">Clip Submitted for Tracking!</div>
                  <p className="text-xs text-gray-300">
                    We’ve logged your link. Once views are verified, payouts are distributed directly to your account.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmitClip} className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-green-400">
                      Submit Your Posted Clip
                    </h4>
                    <span className="text-[11px] text-gray-400">Earn ${campaign.rateAmount} per {campaign.rateViews.toLocaleString()} views</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-1">
                      <select
                        value={platform}
                        onChange={(e) => setPlatform(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-[#121E17] border border-white/10 text-white text-xs focus:border-green-400 focus:outline-hidden"
                      >
                        <option value="TikTok">TikTok</option>
                        <option value="Instagram Reels">Instagram Reels</option>
                        <option value="YouTube Shorts">YouTube Shorts</option>
                      </select>
                    </div>

                    <div className="sm:col-span-2">
                      <input
                        type="url"
                        required
                        value={clipUrl}
                        onChange={(e) => setClipUrl(e.target.value)}
                        placeholder="https://tiktok.com/@you/video/..."
                        className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white text-xs placeholder-gray-500 focus:border-green-400 focus:outline-hidden"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3">
                    <input
                      type="email"
                      required
                      value={clipperEmail}
                      onChange={(e) => setClipperEmail(e.target.value)}
                      placeholder="Your Payout Email (e.g. clipper@gmail.com)"
                      className="flex-1 px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white text-xs placeholder-gray-500 focus:border-green-400 focus:outline-hidden"
                    />

                    <button
                      type="submit"
                      disabled={submitting}
                      className="px-5 py-2 rounded-lg bg-green-500 hover:bg-green-400 text-black text-xs font-bold shadow-md shadow-green-500/20 transition-all cursor-pointer disabled:opacity-50"
                    >
                      {submitting ? 'Submitting...' : 'Submit Clip for Payout'}
                    </button>
                  </div>
                </form>
              )}

              {/* Demo Action to simulate budget filled */}
              <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between text-[11px] text-gray-500">
                <span>Demo Controls:</span>
                <button
                  type="button"
                  onClick={() => {
                    onFillCampaign(campaign.id);
                    onClose();
                  }}
                  className="text-[11px] text-gray-400 hover:text-amber-400 underline transition-colors cursor-pointer"
                >
                  Simulate Budget Filled (Move to Inactive)
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
