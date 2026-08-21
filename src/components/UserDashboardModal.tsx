import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  User,
  Scissors,
  Building2,
  Video,
  LogOut,
  Plus,
  Edit3,
  Trash2,
  ExternalLink,
  DollarSign,
  Eye,
  CheckCircle2,
  Clock,
  Sparkles,
  Layers,
  Film,
  Send,
  CreditCard,
  Lock,
  AlertCircle,
  KeyRound,
} from 'lucide-react';
import { UserProfile, Campaign, SubmittedClip } from '../types';
import { updateUserProfile, signOutUser, changePassword } from '../utils/authStore';
import { getSubmittedClips, submitNewClip } from '../utils/clipStore';

interface UserDashboardModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: UserProfile | null;
  onSignOut: () => void;
  onUserUpdated: (user: UserProfile) => void;
  campaigns: Campaign[];
  onOpenEditCampaign: (campaign: Campaign) => void;
  onDeleteCampaign: (campaignId: string) => void;
  onOpenLaunchModal: () => void;
  onSelectCampaignForClip: (campaign: Campaign) => void;
}

export const UserDashboardModal: React.FC<UserDashboardModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onSignOut,
  onUserUpdated,
  campaigns,
  onOpenEditCampaign,
  onDeleteCampaign,
  onOpenLaunchModal,
  onSelectCampaignForClip,
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'campaigns' | 'clips' | 'settings'>('overview');
  const [clips, setClips] = useState<SubmittedClip[]>([]);

  // Profile Edit State
  const [name, setName] = useState('');
  const [handle, setHandle] = useState('');
  const [payoutMethod, setPayoutMethod] = useState('');
  const [bio, setBio] = useState('');
  const [profileSaved, setProfileSaved] = useState(false);

  // Password Security State
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [passwordMsg, setPasswordMsg] = useState('');
  const [passwordError, setPasswordError] = useState('');

  // Quick Clip Submit Form State
  const [clipUrl, setClipUrl] = useState('');
  const [selectedCampId, setSelectedCampId] = useState('');
  const [clipPlatform, setClipPlatform] = useState('TikTok');
  const [clipSuccess, setClipSuccess] = useState('');

  useEffect(() => {
    if (currentUser) {
      setName(currentUser.name || '');
      setHandle(currentUser.handle || '');
      setPayoutMethod(currentUser.payoutMethod || '');
      setBio(currentUser.bio || '');
      // Load clips
      const allClips = getSubmittedClips();
      setClips(
        allClips.filter(
          (c) =>
            c.clipperId === currentUser.id ||
            (currentUser.email && c.clipperEmail.toLowerCase() === currentUser.email.toLowerCase())
        )
      );
      if (currentUser.role === 'clipper') {
        setActiveTab('clips');
      } else {
        setActiveTab('campaigns');
      }
    }
  }, [currentUser, isOpen]);

  if (!isOpen || !currentUser) return null;

  // Filter campaigns strictly owned by this specific user
  const myCampaigns = campaigns.filter(
    (c) =>
      Boolean(
        currentUser &&
          ((c.ownerId && c.ownerId === currentUser.id) ||
            (c.ownerEmail && currentUser.email && c.ownerEmail.toLowerCase() === currentUser.email.toLowerCase()))
      )
  );

  // Calculate Clipper Stats
  const totalViewsClipped = clips.reduce((acc, c) => acc + (c.verifiedViews || 0), 0);
  const totalEarned = clips.reduce((acc, c) => acc + (c.earnedAmount || 0), 0);

  // Calculate Brand Stats
  const totalBudgetCommitted = myCampaigns.reduce((acc, c) => acc + c.budget, 0);
  const totalViewsDelivered = myCampaigns.reduce((acc, c) => acc + (c.totalViewsDelivered || 0), 0);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const updated = updateUserProfile(currentUser.id, {
      name,
      handle,
      payoutMethod,
      bio,
    });
    if (updated) {
      onUserUpdated(updated);
      setProfileSaved(true);
      setTimeout(() => setProfileSaved(false), 2000);
    }
  };

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordMsg('');
    setPasswordError('');

    if (!currentPassword) {
      setPasswordError('Please enter your current password.');
      return;
    }
    if (!newPassword || newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setPasswordError('New passwords do not match.');
      return;
    }

    const res = changePassword(currentUser.id, currentPassword, newPassword);
    if (!res.success) {
      setPasswordError(res.error || 'Failed to update password.');
    } else {
      setPasswordMsg('Password changed successfully!');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      setTimeout(() => setPasswordMsg(''), 3000);
    }
  };

  const handleQuickSubmitClip = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clipUrl.trim() || !selectedCampId) return;

    const targetCamp = campaigns.find((c) => c.id === selectedCampId);
    if (!targetCamp) return;

    const newClip = submitNewClip({
      clipperId: currentUser.id,
      clipperEmail: currentUser.email,
      clipperName: currentUser.name,
      campaignId: targetCamp.id,
      campaignTitle: targetCamp.title,
      platform: clipPlatform,
      clipUrl,
      rateAmount: targetCamp.rateAmount,
      rateViews: targetCamp.rateViews,
    });

    setClips((prev) => [newClip, ...prev]);
    setClipUrl('');
    setClipSuccess('Clip submitted successfully for automated view verification!');
    setTimeout(() => setClipSuccess(''), 3000);
  };

  const getRoleIcon = () => {
    switch (currentUser.role) {
      case 'brand':
        return <Building2 className="w-4 h-4 text-emerald-400" />;
      case 'creator':
        return <Video className="w-4 h-4 text-cyan-400" />;
      case 'clipper':
      default:
        return <Scissors className="w-4 h-4 text-green-400" />;
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/85 backdrop-blur-md"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ scale: 0.95, opacity: 0, y: 15 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 15 }}
          transition={{ type: 'spring', duration: 0.4 }}
          className="relative w-full max-w-4xl bg-[#0F1712] border border-white/20 rounded-2xl p-5 sm:p-7 shadow-2xl z-10 my-6 overflow-hidden text-white max-h-[92vh] flex flex-col"
        >
          {/* Ambient Glow */}
          <div className="absolute -top-24 -right-24 w-72 h-72 bg-green-500/10 rounded-full blur-3xl pointer-events-none" />

          {/* Close button */}
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full text-gray-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer z-10"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Top Profile Card */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-5 border-b border-white/10">
            <div className="flex items-center gap-3.5">
              <div className="w-13 h-13 rounded-2xl bg-gradient-to-br from-green-500/30 to-emerald-700/20 border border-green-500/40 flex items-center justify-center text-xl font-bold text-green-400 shadow-inner">
                {currentUser.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-xl font-bold text-white">{currentUser.name}</h2>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-green-500/15 border border-green-500/30 text-green-300 capitalize">
                    {getRoleIcon()}
                    <span>{currentUser.role} Account</span>
                  </span>
                </div>
                <div className="flex items-center gap-3 text-xs text-gray-400 mt-0.5">
                  <span>{currentUser.email}</span>
                  {currentUser.handle && <span className="text-green-400 font-mono">{currentUser.handle}</span>}
                </div>
              </div>
            </div>

            {/* Logout button */}
            <button
              type="button"
              onClick={() => {
                onSignOut();
                onClose();
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white/5 hover:bg-red-500/20 text-gray-400 hover:text-red-300 border border-white/10 hover:border-red-500/30 text-xs font-semibold transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>

          {/* Navigation Tabs */}
          <div className="flex items-center gap-2 py-3 border-b border-white/10 overflow-x-auto">
            {currentUser.role === 'clipper' ? (
              <>
                <button
                  type="button"
                  onClick={() => setActiveTab('clips')}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                    activeTab === 'clips'
                      ? 'bg-green-500 text-black shadow-md shadow-green-500/20'
                      : 'text-gray-400 hover:text-white bg-white/5'
                  }`}
                >
                  <Film className="w-3.5 h-3.5" />
                  <span>My Submitted Clips ({clips.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('settings')}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                    activeTab === 'settings'
                      ? 'bg-green-500 text-black shadow-md shadow-green-500/20'
                      : 'text-gray-400 hover:text-white bg-white/5'
                  }`}
                >
                  <User className="w-3.5 h-3.5" />
                  <span>Payout & Clipper Profile</span>
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => setActiveTab('campaigns')}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                    activeTab === 'campaigns'
                      ? 'bg-green-500 text-black shadow-md shadow-green-500/20'
                      : 'text-gray-400 hover:text-white bg-white/5'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>My Campaigns ({myCampaigns.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('settings')}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                    activeTab === 'settings'
                      ? 'bg-green-500 text-black shadow-md shadow-green-500/20'
                      : 'text-gray-400 hover:text-white bg-white/5'
                  }`}
                >
                  <User className="w-3.5 h-3.5" />
                  <span>Brand Profile Settings</span>
                </button>
              </>
            )}
          </div>

          {/* Modal Body / Tab Content */}
          <div className="flex-1 overflow-y-auto py-4 space-y-5 pr-1">
            {/* TAB 1: CLIPPER'S SUBMITTED CLIPS & STATS */}
            {currentUser.role === 'clipper' && activeTab === 'clips' && (
              <div className="space-y-5">
                {/* Clipper Top Stats Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div className="p-3.5 rounded-xl bg-black/40 border border-green-500/20">
                    <span className="text-[11px] text-gray-400 block mb-1">Total Views Generated</span>
                    <div className="text-xl font-bold text-white font-mono flex items-center gap-1.5">
                      <Eye className="w-4 h-4 text-green-400" />
                      <span>{totalViewsClipped.toLocaleString()}</span>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-black/40 border border-green-500/20">
                    <span className="text-[11px] text-gray-400 block mb-1">Total Payout Earned</span>
                    <div className="text-xl font-bold text-green-400 font-mono flex items-center gap-1.5">
                      <DollarSign className="w-4 h-4 text-green-400" />
                      <span>${totalEarned.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-black/40 border border-green-500/20 col-span-2 sm:col-span-1">
                    <span className="text-[11px] text-gray-400 block mb-1">Active Submissions</span>
                    <div className="text-xl font-bold text-cyan-300 font-mono flex items-center gap-1.5">
                      <Film className="w-4 h-4 text-cyan-400" />
                      <span>{clips.length} Clips</span>
                    </div>
                  </div>
                </div>

                {/* Submit New Clip Directly */}
                <div className="p-4 rounded-xl bg-black/50 border border-white/15">
                  <h3 className="text-sm font-bold text-white mb-2 flex items-center gap-2">
                    <Send className="w-4 h-4 text-green-400" />
                    <span>Submit a New Clip for Bounty Payout</span>
                  </h3>
                  <form onSubmit={handleQuickSubmitClip} className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                    <div className="sm:col-span-4">
                      <label className="block text-[11px] text-gray-400 mb-1">Select Campaign *</label>
                      <select
                        required
                        value={selectedCampId}
                        onChange={(e) => setSelectedCampId(e.target.value)}
                        className="w-full px-3 py-2 bg-black border border-white/15 rounded-lg text-xs text-white focus:outline-none focus:border-green-500"
                      >
                        <option value="">-- Choose Bounty --</option>
                        {campaigns
                          .filter((c) => c.status === 'active')
                          .map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.title.substring(0, 35)}... (${c.rateAmount}/10k)
                            </option>
                          ))}
                      </select>
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-[11px] text-gray-400 mb-1">Platform</label>
                      <select
                        value={clipPlatform}
                        onChange={(e) => setClipPlatform(e.target.value)}
                        className="w-full px-3 py-2 bg-black border border-white/15 rounded-lg text-xs text-white focus:outline-none focus:border-green-500"
                      >
                        <option value="TikTok">TikTok</option>
                        <option value="YouTube Shorts">Shorts</option>
                        <option value="Instagram Reels">Reels</option>
                      </select>
                    </div>

                    <div className="sm:col-span-4">
                      <label className="block text-[11px] text-gray-400 mb-1">Posted Video URL *</label>
                      <input
                        type="url"
                        required
                        placeholder="https://tiktok.com/@clip/video/..."
                        value={clipUrl}
                        onChange={(e) => setClipUrl(e.target.value)}
                        className="w-full px-3 py-2 bg-black border border-white/15 rounded-lg text-xs text-white focus:outline-none focus:border-green-500"
                      >
                      </input>
                    </div>

                    <div className="sm:col-span-2 flex items-end">
                      <button
                        type="submit"
                        className="w-full py-2 bg-green-500 hover:bg-green-400 text-black text-xs font-bold rounded-lg transition-all shadow-md shadow-green-500/20 cursor-pointer"
                      >
                        Submit Clip
                      </button>
                    </div>
                  </form>

                  {clipSuccess && (
                    <div className="mt-2 text-xs text-green-400 bg-green-500/10 border border-green-500/20 p-2 rounded-lg flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      <span>{clipSuccess}</span>
                    </div>
                  )}
                </div>

                {/* Clipper Submissions List */}
                <div>
                  <h3 className="text-sm font-bold text-white mb-3 flex items-center justify-between">
                    <span>Submitted Clips & Tracked Views</span>
                    <span className="text-xs text-gray-400">Auto-synced every 60s</span>
                  </h3>

                  {clips.length === 0 ? (
                    <div className="p-8 text-center bg-black/30 border border-white/10 rounded-xl">
                      <Film className="w-8 h-8 text-gray-500 mx-auto mb-2" />
                      <p className="text-sm text-gray-300 font-semibold">No clips submitted yet</p>
                      <p className="text-xs text-gray-500 mt-1">
                        Browse active campaigns, grab raw footage, post to TikTok/Shorts, and submit links above.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {clips.map((clip) => (
                        <div
                          key={clip.id}
                          className="p-3.5 rounded-xl bg-black/40 border border-white/10 hover:border-white/20 transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
                        >
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="px-2 py-0.5 rounded bg-white/10 text-[10px] font-bold text-gray-300">
                                {clip.platform}
                              </span>
                              <span className="text-xs font-bold text-white">{clip.campaignTitle}</span>
                            </div>
                            <a
                              href={clip.clipUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="text-[11px] text-green-400 hover:underline flex items-center gap-1 truncate max-w-sm"
                            >
                              <span>{clip.clipUrl}</span>
                              <ExternalLink className="w-3 h-3 shrink-0" />
                            </a>
                          </div>

                          <div className="flex items-center gap-4 text-xs">
                            <div>
                              <span className="text-[10px] text-gray-400 block">Verified Views</span>
                              <span className="font-mono font-bold text-white">
                                {clip.verifiedViews.toLocaleString()}
                              </span>
                            </div>

                            <div>
                              <span className="text-[10px] text-gray-400 block">Earned</span>
                              <span className="font-mono font-bold text-green-400">
                                ${clip.earnedAmount.toFixed(2)}
                              </span>
                            </div>

                            <div>
                              <span
                                className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                                  clip.status === 'paid'
                                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                    : 'bg-yellow-500/20 text-yellow-300 border border-yellow-500/30'
                                }`}
                              >
                                {clip.status}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 2: BRAND / CREATOR'S CAMPAIGNS */}
            {currentUser.role !== 'clipper' && activeTab === 'campaigns' && (
              <div className="space-y-5">
                {/* Brand Top Stats */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div className="p-3.5 rounded-xl bg-black/40 border border-green-500/20">
                    <span className="text-[11px] text-gray-400 block mb-1">Total Budget Committed</span>
                    <div className="text-xl font-bold text-green-400 font-mono flex items-center gap-1.5">
                      <DollarSign className="w-4 h-4" />
                      <span>${totalBudgetCommitted.toLocaleString()}</span>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-black/40 border border-green-500/20">
                    <span className="text-[11px] text-gray-400 block mb-1">Total Views Delivered</span>
                    <div className="text-xl font-bold text-white font-mono flex items-center gap-1.5">
                      <Eye className="w-4 h-4 text-green-400" />
                      <span>{totalViewsDelivered.toLocaleString()}</span>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-black/40 border border-green-500/20 col-span-2 sm:col-span-1 flex items-center justify-between">
                    <div>
                      <span className="text-[11px] text-gray-400 block mb-1">My Active Campaigns</span>
                      <span className="text-xl font-bold text-cyan-300 font-mono">
                        {myCampaigns.filter((c) => c.status === 'active').length}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenLaunchModal();
                      }}
                      className="p-2 rounded-xl bg-green-500 text-black hover:bg-green-400 transition-all font-bold text-xs flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>New</span>
                    </button>
                  </div>
                </div>

                {/* My Campaigns List with Edit and Delete options */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-white">Manage My Campaigns</h3>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenLaunchModal();
                      }}
                      className="text-xs text-green-400 hover:text-green-300 font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>+ Launch Another Bounty</span>
                    </button>
                  </div>

                  {myCampaigns.length === 0 ? (
                    <div className="p-8 text-center bg-black/40 border border-white/10 rounded-2xl space-y-3">
                      <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center mx-auto text-green-400">
                        <Layers className="w-6 h-6" />
                      </div>
                      <h4 className="text-base font-bold text-white">No campaigns launched yet</h4>
                      <p className="text-xs text-gray-400 max-w-sm mx-auto">
                        You haven't launched any clipper bounty campaigns under this account yet. Click below to launch your first campaign and start getting short-form video clips.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenLaunchModal();
                        }}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-green-500 hover:bg-green-400 text-black font-extrabold text-xs transition-all shadow-md shadow-green-500/20 cursor-pointer hover:scale-105 active:scale-100"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Launch Your First Campaign</span>
                      </button>
                    </div>
                  ) : (
                    myCampaigns.map((camp) => {
                      const percentFilled = Math.min(100, Math.round((camp.spent / Math.max(1, camp.budget)) * 100));
                      return (
                        <div
                          key={camp.id}
                          className="p-4 rounded-xl bg-black/50 border border-white/10 hover:border-white/20 transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                        >
                          <div className="space-y-1.5 flex-1">
                            <div className="flex items-center gap-2">
                              <span
                                className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                                  camp.status === 'active'
                                    ? 'bg-green-500/20 text-green-300 border border-green-500/30'
                                    : 'bg-red-500/20 text-red-300 border border-red-500/30'
                                }`}
                              >
                                {camp.status === 'active' ? '🟢 Active' : '🔒 Inactive'}
                              </span>
                              <span className="text-xs text-gray-400">{camp.category}</span>
                            </div>

                            <h4 className="text-sm font-bold text-white">{camp.title}</h4>
                            <p className="text-xs text-gray-400 line-clamp-1">{camp.description}</p>

                            {/* Budget progress bar */}
                            <div className="space-y-1 max-w-md pt-1">
                              <div className="flex justify-between text-[11px] text-gray-400">
                                <span>Budget: ${camp.spent.toLocaleString()} / ${camp.budget.toLocaleString()}</span>
                                <span className="font-mono text-green-400">${camp.rateAmount} per 10k views</span>
                              </div>
                              <div className="w-full bg-white/10 rounded-full h-1.5 overflow-hidden">
                                <div
                                  className={`h-full rounded-full ${
                                    camp.status === 'inactive' ? 'bg-amber-500' : 'bg-green-500'
                                  }`}
                                  style={{ width: `${percentFilled}%` }}
                                />
                              </div>
                            </div>
                          </div>

                          {/* Action buttons */}
                          <div className="flex items-center gap-2 w-full sm:w-auto justify-end pt-2 sm:pt-0 border-t sm:border-t-0 border-white/5">
                            <button
                              type="button"
                              onClick={() => {
                                onClose();
                                onOpenEditCampaign(camp);
                              }}
                              className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer border border-white/10"
                            >
                              <Edit3 className="w-3.5 h-3.5 text-green-400" />
                              <span>Edit</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => onDeleteCampaign(camp.id)}
                              className="p-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer border border-red-500/20"
                              title="Remove Campaign"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}

            {/* TAB 3: SETTINGS & PAYOUT PROFILE */}
            {activeTab === 'settings' && (
              <div className="space-y-6 max-w-lg">
                <form onSubmit={handleSaveProfile} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-300 mb-1">
                      Display Name / Alias
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-black/50 border border-white/15 rounded-xl text-sm text-white focus:outline-none focus:border-green-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-300 mb-1">
                      Primary Handle / Channel Link
                    </label>
                    <input
                      type="text"
                      value={handle}
                      onChange={(e) => setHandle(e.target.value)}
                      placeholder="@yourhandle or youtube.com/..."
                      className="w-full px-3.5 py-2.5 bg-black/50 border border-white/15 rounded-xl text-sm text-white focus:outline-none focus:border-green-500"
                    />
                  </div>

                  {currentUser.role === 'clipper' && (
                    <div>
                      <label className="block text-xs font-semibold text-gray-300 mb-1 flex items-center gap-1.5">
                        <CreditCard className="w-3.5 h-3.5 text-green-400" />
                        <span>Payout Method (PayPal Email or Stripe Connect)</span>
                      </label>
                      <input
                        type="text"
                        value={payoutMethod}
                        onChange={(e) => setPayoutMethod(e.target.value)}
                        placeholder="paypal@example.com or Wise ID"
                        className="w-full px-3.5 py-2.5 bg-black/50 border border-white/15 rounded-xl text-sm text-white focus:outline-none focus:border-green-500"
                      />
                      <p className="text-[11px] text-gray-400 mt-1">
                        Clippers are paid automatically per 10k verified views via instant transfer.
                      </p>
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-semibold text-gray-300 mb-1">
                      Bio / Editing Experience
                    </label>
                    <textarea
                      rows={3}
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      placeholder="Short summary of editing specialties..."
                      className="w-full px-3.5 py-2.5 bg-black/50 border border-white/15 rounded-xl text-sm text-white focus:outline-none focus:border-green-500"
                    />
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      className="px-6 py-2.5 rounded-xl bg-green-500 hover:bg-green-400 text-black text-xs font-bold transition-all shadow-lg shadow-green-500/20 cursor-pointer"
                    >
                      Save Profile Settings
                    </button>
                  </div>

                  {profileSaved && (
                    <div className="text-xs text-green-400 bg-green-500/10 border border-green-500/20 p-2.5 rounded-xl flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Profile settings updated successfully!</span>
                    </div>
                  )}
                </form>

                {/* Password & Security Section */}
                <div className="pt-6 border-t border-white/10">
                  <div className="flex items-center gap-2 mb-3">
                    <Lock className="w-4 h-4 text-green-400" />
                    <h4 className="text-sm font-bold text-white">Security & Password</h4>
                  </div>
                  <form onSubmit={handleChangePassword} className="space-y-3 bg-black/40 p-4 rounded-xl border border-white/10">
                    <div>
                      <label className="block text-xs font-semibold text-gray-300 mb-1">
                        Current Password
                      </label>
                      <input
                        type="password"
                        required
                        placeholder="Enter current password"
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-black/50 border border-white/15 rounded-xl text-sm text-white focus:outline-none focus:border-green-500"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-gray-300 mb-1">
                          New Password (Min 6 chars)
                        </label>
                        <input
                          type="password"
                          required
                          placeholder="New password"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          className="w-full px-3.5 py-2.5 bg-black/50 border border-white/15 rounded-xl text-sm text-white focus:outline-none focus:border-green-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-300 mb-1">
                          Confirm New Password
                        </label>
                        <input
                          type="password"
                          required
                          placeholder="Confirm new password"
                          value={confirmNewPassword}
                          onChange={(e) => setConfirmNewPassword(e.target.value)}
                          className="w-full px-3.5 py-2.5 bg-black/50 border border-white/15 rounded-xl text-sm text-white focus:outline-none focus:border-green-500"
                        />
                      </div>
                    </div>

                    {passwordError && (
                      <div className="flex items-center gap-2 text-xs text-red-300 bg-red-500/15 border border-red-500/30 p-2.5 rounded-xl">
                        <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                        <span>{passwordError}</span>
                      </div>
                    )}

                    {passwordMsg && (
                      <div className="flex items-center gap-2 text-xs text-green-300 bg-green-500/15 border border-green-500/30 p-2.5 rounded-xl">
                        <CheckCircle2 className="w-4 h-4 text-green-400 shrink-0" />
                        <span>{passwordMsg}</span>
                      </div>
                    )}

                    <button
                      type="submit"
                      className="px-5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition-colors cursor-pointer border border-white/15"
                    >
                      Update Password
                    </button>
                  </form>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
