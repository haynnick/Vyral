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
  Clock,
  ThumbsDown,
  RefreshCw,
  Send,
  User,
  Film,
  Zap,
} from 'lucide-react';
import { Campaign, UserProfile, SubmittedClip } from '../types';
import { submitWaitlistEntry } from '../utils/sheetService';
import {
  submitNewClip,
  getClipsByCampaign,
  updateClipViews,
  flagClip,
} from '../utils/clipStore';
import { fetchLiveVideoDetails } from '../utils/viewVerificationService';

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
  const [submittedClip, setSubmittedClip] = useState<SubmittedClip | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  // Campaign owner management state
  const [campaignClips, setCampaignClips] = useState<SubmittedClip[]>([]);
  const [verifyingClipId, setVerifyingClipId] = useState<string | null>(null);
  const [flaggingClipId, setFlaggingClipId] = useState<string | null>(null);
  const [flagReason, setFlagReason] = useState('');
  const [actionSuccessMsg, setActionSuccessMsg] = useState('');

  const refreshCampaignClips = () => {
    if (campaign?.id) {
      setCampaignClips(getClipsByCampaign(campaign.id));
    }
  };

  useEffect(() => {
    if (currentUser?.email) {
      setClipperEmail(currentUser.email);
    }
    if (campaign?.id) {
      refreshCampaignClips();
    }
  }, [currentUser, isOpen, campaign]);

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
      // 1. Fetch real video metadata and live view count from the link
      const verifiedDetails = await fetchLiveVideoDetails(clipUrl);

      // 2. Submit new clip — platform automatically converts views into cash earnings!
      const newClip = submitNewClip({
        clipperId: currentUser?.id || 'guest_clipper',
        clipperEmail: clipperEmail,
        clipperName: currentUser?.name || clipperEmail.split('@')[0],
        campaignId: campaign.id,
        campaignTitle: campaign.title,
        platform: verifiedDetails.platform || platform,
        clipUrl,
        videoTitle: verifiedDetails.title,
        authorName: verifiedDetails.authorName,
        thumbnailUrl: verifiedDetails.thumbnailUrl,
        initialViews: verifiedDetails.views || 0,
        rateAmount: campaign.rateAmount,
        rateViews: campaign.rateViews,
      });

      // Also sync to Google Sheets waitlist/tracker
      await submitWaitlistEntry({
        name: currentUser?.name ? `${currentUser.name} (Clipper)` : `Clipper for ${campaign.title}`,
        email: clipperEmail,
        role: 'clipper',
        source: `Submitted Clip: ${clipUrl} (${platform}) - Auto-Converted: $${newClip.earnedAmount.toFixed(2)}`,
      });

      refreshCampaignClips();
      setSubmittedClip(newClip);
      setClipUrl('');
    } catch (err) {
      console.warn('Clip submission error', err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleFlag = (clipId: string) => {
    flagClip(clipId, flagReason || 'Video flagged for terms violation or non-compliance.');
    setFlaggingClipId(null);
    setFlagReason('');
    refreshCampaignClips();
    setActionSuccessMsg('Clip flagged for review.');
    setTimeout(() => setActionSuccessMsg(''), 4000);
  };

  const handleRefreshViews = async (clip: SubmittedClip) => {
    setVerifyingClipId(clip.id);
    try {
      const details = await fetchLiveVideoDetails(clip.clipUrl);
      const updated = updateClipViews(clip.id, details.views, campaign.rateAmount, campaign.rateViews, {
        title: details.title,
        authorName: details.authorName,
        thumbnailUrl: details.thumbnailUrl,
      });
      refreshCampaignClips();
      if (updated) {
        setActionSuccessMsg(`Live views synced: ${details.views.toLocaleString()} views → $${updated.earnedAmount.toFixed(2)} automatically converted!`);
      } else {
        setActionSuccessMsg(`Live views synced: ${details.views.toLocaleString()} verified views.`);
      }
      setTimeout(() => setActionSuccessMsg(''), 4000);
    } catch (err) {
      console.error('Failed refreshing views', err);
    } finally {
      setVerifyingClipId(null);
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
              className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
              title="Edit Campaign"
            >
              <Edit3 className="w-4 h-4 text-green-400" />
            </button>
          )}

          {isOwner && onDeleteCampaign && (
            <button
              type="button"
              onClick={() => {
                if (window.confirm(`Are you sure you want to remove the campaign "${campaign.title}"?`)) {
                  onDeleteCampaign(campaign.id);
                  onClose();
                }
              }}
              className="p-2 rounded-full bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer border border-red-500/20"
              title="Delete Campaign"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-gray-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 sm:p-8 space-y-6 max-h-[85vh] overflow-y-auto">
          {/* Header */}
          <div className="space-y-2 pr-12">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-green-500/10 text-green-400 border border-green-500/20">
                {campaign.category}
              </span>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider ${
                  isInactive
                    ? 'bg-gray-800 text-gray-400 border border-gray-700'
                    : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                }`}
              >
                {isInactive ? '🔒 Completed / Filled' : '🟢 Active Bounty'}
              </span>

              {/* Automated View-to-Cash badge */}
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 flex items-center gap-1">
                <Zap className="w-3 h-3 text-cyan-400" />
                <span>Automated View-to-Cash</span>
              </span>

              {isOwner && (
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30 flex items-center gap-1">
                  <User className="w-3 h-3 text-amber-400" />
                  <span>Managed by You</span>
                </span>
              )}
            </div>

            <h3 className="text-xl sm:text-2xl font-black text-white leading-tight">
              {campaign.title}
            </h3>

            <div className="text-xs text-gray-400">
              Sponsored by <span className="text-green-400 font-semibold">{campaign.brandOrCreator}</span>
            </div>
          </div>

          {/* Key Rates & Budget Progress */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-[#121E17] border border-green-900/60 space-y-1">
              <div className="text-xs text-gray-400 uppercase font-bold tracking-wider">Automated Payout Rate</div>
              <div className="text-2xl font-black text-green-400 flex items-baseline gap-1">
                ${campaign.rateAmount}{' '}
                <span className="text-sm font-normal text-gray-300">
                  / {campaign.rateViews.toLocaleString()} Views
                </span>
              </div>
              <div className="text-[11px] text-cyan-300 flex items-center gap-1">
                <Zap className="w-3 h-3 text-cyan-400" />
                <span>Auto-converts views into cash ($${((campaign.rateAmount / campaign.rateViews) * 1000).toFixed(2)} CPM)</span>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#121E17] border border-green-900/60 space-y-2">
              <div className="flex justify-between text-xs font-bold">
                <span className="text-gray-400 uppercase tracking-wider">Campaign Escrow Budget</span>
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
                <span>{isInactive ? 'No budget remaining' : `$${remainingBudget.toLocaleString()} escrow remaining`}</span>
                <span>{campaign.totalViewsTarget.toLocaleString()} Views Target</span>
              </div>
            </div>
          </div>

          {/* Action Success Banner */}
          {actionSuccessMsg && (
            <div className="p-3 bg-green-500/15 border border-green-500/30 rounded-xl text-xs text-green-300 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-green-400 shrink-0" />
              <span>{actionSuccessMsg}</span>
            </div>
          )}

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

          {/* CAMPAIGN MANAGER AUTOMATED PERFORMANCE & TRACKING SECTION */}
          {isOwner && (
            <div className="p-5 rounded-2xl bg-black/60 border border-cyan-500/30 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Film className="w-4 h-4 text-cyan-400" />
                  <h4 className="text-sm font-bold text-white">Automated Clip Performance & View-to-Cash Tracking</h4>
                </div>
                <span className="text-xs text-cyan-300 font-bold px-2.5 py-0.5 bg-cyan-950/80 rounded-full border border-cyan-500/40">
                  {campaignClips.length} Clips Running
                </span>
              </div>

              <div className="p-3 rounded-xl bg-cyan-950/30 border border-cyan-500/20 text-xs text-cyan-200 flex items-start gap-2.5">
                <Zap className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                <p className="leading-relaxed">
                  <strong>100% Automated View Conversion:</strong> You don't need to manually release payouts. Vyral automatically verifies live views directly from TikTok, Shorts, and Reels URLs and converts them to money for creators in real time at <span className="font-mono text-cyan-300 font-bold">${campaign.rateAmount} per {campaign.rateViews.toLocaleString()} views</span>.
                </p>
              </div>

              {campaignClips.length === 0 ? (
                <div className="p-4 rounded-xl bg-white/5 border border-white/10 text-center text-xs text-gray-400">
                  No video submissions received for this campaign yet.
                </div>
              ) : (
                <div className="space-y-3">
                  {campaignClips.map((clip) => (
                    <div
                      key={clip.id}
                      className="p-4 rounded-xl bg-[#101813] border border-white/15 space-y-3"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="px-2 py-0.5 rounded bg-white/10 text-[10px] font-bold text-gray-300">
                              {clip.platform}
                            </span>
                            <span className="text-xs font-bold text-white">
                              {clip.clipperName} ({clip.clipperEmail})
                            </span>
                          </div>
                          {clip.videoTitle && (
                            <p className="text-xs text-gray-300 font-medium mt-0.5">{clip.videoTitle}</p>
                          )}
                        </div>

                        {/* Status Badge */}
                        <div>
                          {clip.status === 'flagged' ? (
                            <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-red-500/20 text-red-300 border border-red-500/30 flex items-center gap-1">
                              <AlertCircle className="w-3 h-3" />
                              <span>Flagged</span>
                            </span>
                          ) : (
                            <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-green-500/20 text-green-300 border border-green-500/30 flex items-center gap-1">
                              <Zap className="w-3 h-3 text-green-400" />
                              <span>Auto-Converting to Cash</span>
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Video Link & Metrics */}
                      <div className="flex flex-wrap items-center justify-between gap-3 text-xs bg-black/40 p-3 rounded-lg border border-white/10">
                        <a
                          href={clip.clipUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-green-400 hover:underline flex items-center gap-1 text-xs truncate max-w-xs sm:max-w-md"
                        >
                          <Video className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">{clip.clipUrl}</span>
                          <ExternalLink className="w-3 h-3 shrink-0" />
                        </a>

                        <div className="flex items-center gap-4">
                          <div>
                            <span className="text-[10px] text-gray-400 block">Verified Views</span>
                            <span className="font-mono font-bold text-white">
                              {clip.verifiedViews.toLocaleString()}
                            </span>
                          </div>
                          <div>
                            <span className="text-[10px] text-gray-400 block">Auto-Paid to Creator</span>
                            <span className="font-mono font-bold text-green-400">
                              ${clip.earnedAmount.toFixed(2)}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Controls for Manager (Sync & Quality Flag) */}
                      <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => handleRefreshViews(clip)}
                          disabled={verifyingClipId === clip.id}
                          className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold text-gray-200 flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                        >
                          <RefreshCw className={`w-3 h-3 ${verifyingClipId === clip.id ? 'animate-spin' : ''}`} />
                          <span>{verifyingClipId === clip.id ? 'Checking...' : 'Sync Live Views'}</span>
                        </button>

                        {clip.status !== 'flagged' && (
                          <button
                            type="button"
                            onClick={() => setFlaggingClipId(clip.id)}
                            className="px-3 py-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-300 border border-red-500/20 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                          >
                            <ThumbsDown className="w-3 h-3" />
                            <span>Flag Video</span>
                          </button>
                        )}
                      </div>

                      {/* Flagging input */}
                      {flaggingClipId === clip.id && (
                        <div className="p-3 bg-red-950/40 border border-red-500/30 rounded-lg space-y-2 mt-2">
                          <label className="block text-xs font-semibold text-red-200">
                            Reason for flagging clip:
                          </label>
                          <input
                            type="text"
                            value={flagReason}
                            onChange={(e) => setFlagReason(e.target.value)}
                            placeholder="e.g. Broken link / deleted video / incorrect hashtags"
                            className="w-full px-3 py-2 bg-black/60 border border-red-500/40 rounded-lg text-xs text-white placeholder-gray-500 focus:outline-none"
                          />
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setFlaggingClipId(null)}
                              className="px-3 py-1 text-xs text-gray-400 hover:text-white"
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              onClick={() => handleFlag(clip.id)}
                              className="px-3 py-1 bg-red-500 text-white rounded text-xs font-bold"
                            >
                              Confirm Flag
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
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
                <div className="p-5 rounded-xl bg-green-950/60 border border-green-500/30 text-center space-y-2.5">
                  <div className="w-10 h-10 rounded-full bg-green-500/20 flex items-center justify-center mx-auto text-green-400">
                    <Zap className="w-5 h-5 text-green-400" />
                  </div>
                  <div className="text-sm font-bold text-white">Clip Submitted & Automatically Converted!</div>
                  <p className="text-xs text-gray-300 max-w-md mx-auto">
                    Verified live views: <span className="text-white font-bold">{submittedClip.verifiedViews.toLocaleString()}</span>. The platform automatically converted this into <span className="text-green-400 font-bold font-mono">${submittedClip.earnedAmount.toFixed(2)}</span> in your earnings balance.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmittedClip(null)}
                    className="mt-2 text-xs text-green-400 hover:underline font-bold cursor-pointer"
                  >
                    + Submit Another Clip
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmitClip} className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-green-400 flex items-center gap-1.5">
                      <Send className="w-3.5 h-3.5" />
                      <span>Submit Your Posted Clip</span>
                    </h4>
                    <span className="text-[11px] text-cyan-300 flex items-center gap-1">
                      <Zap className="w-3 h-3" />
                      <span>Auto-converts at ${campaign.rateAmount} / {campaign.rateViews.toLocaleString()} views</span>
                    </span>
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
                        placeholder="https://tiktok.com/@you/video/... or youtube.com/shorts/..."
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
                      className="px-5 py-2 rounded-lg bg-green-500 hover:bg-green-400 text-black text-xs font-bold shadow-md shadow-green-500/20 transition-all cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                      {submitting ? (
                        <>
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                          <span>Scanning Views & Auto-Converting...</span>
                        </>
                      ) : (
                        <span>Submit & Auto-Convert Views</span>
                      )}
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
