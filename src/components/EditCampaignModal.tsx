import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Sparkles, DollarSign, Eye, Trash2, CheckCircle2, AlertTriangle, Save, RefreshCw } from 'lucide-react';
import { Campaign, CampaignCategory, PlatformType } from '../types';

interface EditCampaignModalProps {
  isOpen: boolean;
  onClose: () => void;
  campaign: Campaign | null;
  onUpdateCampaign: (campaignId: string, updates: Partial<Campaign>) => void;
  onDeleteCampaign: (campaignId: string) => void;
}

const CATEGORIES: CampaignCategory[] = [
  'Beauty & Hair',
  'YouTube & Gaming',
  'Fitness & Health',
  'Tech & Apps',
  'E-Commerce',
  'Music & Entertainment',
  'Other',
];

const PLATFORMS: PlatformType[] = ['TikTok', 'Instagram Reels', 'YouTube Shorts'];

export const EditCampaignModal: React.FC<EditCampaignModalProps> = ({
  isOpen,
  onClose,
  campaign,
  onUpdateCampaign,
  onDeleteCampaign,
}) => {
  const [title, setTitle] = useState('');
  const [brandOrCreator, setBrandOrCreator] = useState('');
  const [category, setCategory] = useState<CampaignCategory>('Beauty & Hair');
  const [description, setDescription] = useState('');
  const [budget, setBudget] = useState<number>(2000);
  const [spent, setSpent] = useState<number>(0);
  const [rateAmount, setRateAmount] = useState<number>(25);
  const [rateViews, setRateViews] = useState<number>(10000);
  const [guidelinesText, setGuidelinesText] = useState('');
  const [assetsUrl, setAssetsUrl] = useState('');
  const [targetPlatforms, setTargetPlatforms] = useState<PlatformType[]>(['TikTok', 'Instagram Reels']);
  const [status, setStatus] = useState<'active' | 'inactive'>('active');

  const [confirmDelete, setConfirmDelete] = useState(false);
  const [successToast, setSuccessToast] = useState(false);

  useEffect(() => {
    if (campaign) {
      setTitle(campaign.title);
      setBrandOrCreator(campaign.brandOrCreator);
      setCategory(campaign.category);
      setDescription(campaign.description);
      setBudget(campaign.budget);
      setSpent(campaign.spent || 0);
      setRateAmount(campaign.rateAmount || 25);
      setRateViews(campaign.rateViews || 10000);
      setGuidelinesText((campaign.guidelines || []).join('\n'));
      setAssetsUrl(campaign.assetsUrl || '');
      setTargetPlatforms(campaign.targetPlatforms || ['TikTok', 'Instagram Reels']);
      setStatus(campaign.status);
      setConfirmDelete(false);
    }
  }, [campaign]);

  if (!isOpen || !campaign) return null;

  // Real-time calculations
  const ratePerView = rateAmount / Math.max(1, rateViews);
  const totalViewsFunded = Math.round(budget / Math.max(0.0001, ratePerView));
  const effectiveCpm = (rateAmount / rateViews) * 1000;

  const togglePlatform = (p: PlatformType) => {
    setTargetPlatforms((prev) =>
      prev.includes(p) ? (prev.length > 1 ? prev.filter((item) => item !== p) : prev) : [...prev, p]
    );
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const guidelines = guidelinesText
      .split('\n')
      .map((s) => s.trim().replace(/^[-*•]\s*/, ''))
      .filter(Boolean);

    onUpdateCampaign(campaign.id, {
      title: title.trim(),
      brandOrCreator: brandOrCreator.trim(),
      category,
      description: description.trim(),
      budget: Number(budget),
      spent: Number(spent),
      rateAmount: Number(rateAmount),
      rateViews: Number(rateViews),
      guidelines: guidelines.length > 0 ? guidelines : campaign.guidelines,
      assetsUrl: assetsUrl.trim() || undefined,
      targetPlatforms,
      status,
    });

    setSuccessToast(true);
    setTimeout(() => {
      setSuccessToast(false);
      onClose();
    }, 600);
  };

  const handleDelete = () => {
    onDeleteCampaign(campaign.id);
    onClose();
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
          className="relative w-full max-w-2xl bg-[#0F1712] border border-white/20 rounded-2xl p-5 sm:p-7 shadow-2xl z-10 my-8 overflow-hidden text-white max-h-[90vh] overflow-y-auto"
        >
          {/* Ambient Glow */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-green-500/10 rounded-full blur-3xl pointer-events-none" />

          {/* Close button */}
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full text-gray-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Header */}
          <div className="mb-5 pr-8">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-semibold mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Campaign Manager</span>
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-white">
              Edit Campaign Details
            </h2>
            <p className="text-xs text-gray-400 mt-1">
              Update your clipping bounty rules, budget, rate formula, or remove this listing from the active pool.
            </p>
          </div>

          <form onSubmit={handleSave} className="space-y-4">
            {/* Title & Brand */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">
                  Campaign Title *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-black/50 border border-white/15 rounded-xl text-sm text-white focus:outline-none focus:border-green-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">
                  Brand / Creator Name *
                </label>
                <input
                  type="text"
                  required
                  value={brandOrCreator}
                  onChange={(e) => setBrandOrCreator(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-black/50 border border-white/15 rounded-xl text-sm text-white focus:outline-none focus:border-green-500"
                />
              </div>
            </div>

            {/* Category & Status */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">
                  Category *
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as CampaignCategory)}
                  className="w-full px-3.5 py-2.5 bg-black/50 border border-white/15 rounded-xl text-sm text-white focus:outline-none focus:border-green-500"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat} className="bg-[#0F1712] text-white">
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">
                  Campaign Status *
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as 'active' | 'inactive')}
                  className={`w-full px-3.5 py-2.5 border rounded-xl text-sm font-semibold focus:outline-none ${
                    status === 'active'
                      ? 'bg-green-500/10 border-green-500 text-green-400'
                      : 'bg-amber-500/10 border-amber-500 text-amber-300'
                  }`}
                >
                  <option value="active" className="bg-[#0F1712] text-green-400">
                    🟢 Active (Accepting New Clips)
                  </option>
                  <option value="inactive" className="bg-[#0F1712] text-amber-400">
                    🔒 Inactive / Budget Filled (Locked)
                  </option>
                </select>
              </div>
            </div>

            {/* Budget & Rate Formula Box */}
            <div className="p-4 rounded-xl bg-black/40 border border-white/10 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-green-400 flex items-center gap-1.5">
                  <DollarSign className="w-3.5 h-3.5" />
                  <span>Budget & Clipper Payout Formula</span>
                </span>
                <span className="text-[11px] text-gray-400">
                  Effective CPM: <strong className="text-white">${effectiveCpm.toFixed(2)}</strong>
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] text-gray-400 mb-1">Total Budget ($)</label>
                  <input
                    type="number"
                    min="100"
                    step="50"
                    value={budget}
                    onChange={(e) => setBudget(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-black/60 border border-white/15 rounded-lg text-sm text-white font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[11px] text-gray-400 mb-1">Current Claimed ($)</label>
                  <input
                    type="number"
                    min="0"
                    max={budget}
                    step="10"
                    value={spent}
                    onChange={(e) => setSpent(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-black/60 border border-white/15 rounded-lg text-sm text-white font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[11px] text-gray-400 mb-1">Payout per Views</label>
                  <div className="flex items-center gap-1">
                    <span className="text-xs text-green-400 font-bold">$</span>
                    <input
                      type="number"
                      min="1"
                      value={rateAmount}
                      onChange={(e) => setRateAmount(Number(e.target.value))}
                      className="w-16 px-2 py-2 bg-black/60 border border-white/15 rounded-lg text-sm text-white font-mono"
                    />
                    <span className="text-xs text-gray-400">/ 10k</span>
                  </div>
                </div>
              </div>

              {/* Real-time stats pill */}
              <div className="p-2.5 rounded-lg bg-green-500/10 border border-green-500/20 flex items-center justify-between text-xs text-gray-300">
                <span className="flex items-center gap-1.5">
                  <Eye className="w-4 h-4 text-green-400" />
                  <span>Views Target Funded:</span>
                </span>
                <span className="font-bold text-green-300 font-mono">
                  {totalViewsFunded.toLocaleString()} Views
                </span>
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1">
                Campaign Description *
              </label>
              <textarea
                rows={2}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-black/50 border border-white/15 rounded-xl text-sm text-white focus:outline-none focus:border-green-500"
              />
            </div>

            {/* Assets Link */}
            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1">
                Media Kit / Raw Footage Folder URL
              </label>
              <input
                type="url"
                placeholder="https://drive.google.com/..."
                value={assetsUrl}
                onChange={(e) => setAssetsUrl(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-black/50 border border-white/15 rounded-xl text-sm text-white focus:outline-none focus:border-green-500"
              />
            </div>

            {/* Guidelines */}
            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1">
                Clip Guidelines & Hooks (One per line)
              </label>
              <textarea
                rows={3}
                value={guidelinesText}
                onChange={(e) => setGuidelinesText(e.target.value)}
                placeholder="Show hook in first 3s&#10;Tag @handle in caption"
                className="w-full px-3.5 py-2.5 bg-black/50 border border-white/15 rounded-xl text-xs text-white focus:outline-none focus:border-green-500 font-mono"
              />
            </div>

            {/* Target Platforms */}
            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1.5">
                Target Short-Form Platforms
              </label>
              <div className="flex flex-wrap gap-2">
                {PLATFORMS.map((p) => {
                  const active = targetPlatforms.includes(p);
                  return (
                    <button
                      key={p}
                      type="button"
                      onClick={() => togglePlatform(p)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all cursor-pointer ${
                        active
                          ? 'bg-green-500 text-black border-green-400 font-bold'
                          : 'bg-white/5 border-white/10 text-gray-400 hover:text-white'
                      }`}
                    >
                      {p}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Action Buttons & Danger Zone */}
            <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3">
              {/* Delete / Remove button */}
              {!confirmDelete ? (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Remove Campaign</span>
                </button>
              ) : (
                <div className="w-full sm:w-auto flex items-center gap-2 p-1.5 bg-red-950/60 border border-red-500/50 rounded-xl">
                  <span className="text-[11px] text-red-300 font-semibold px-2">Are you sure?</span>
                  <button
                    type="button"
                    onClick={handleDelete}
                    className="px-3 py-1.5 bg-red-600 hover:bg-red-500 text-white rounded-lg text-xs font-bold cursor-pointer"
                  >
                    Confirm Delete
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="px-2 py-1.5 text-gray-400 hover:text-white text-xs cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              )}

              {/* Save changes */}
              <div className="w-full sm:w-auto flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300 text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="flex-1 sm:flex-initial px-6 py-2.5 rounded-xl bg-green-500 hover:bg-green-400 text-black text-xs font-bold flex items-center justify-center gap-2 transition-all shadow-lg shadow-green-500/20 cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>Save Changes</span>
                </button>
              </div>
            </div>

            {successToast && (
              <div className="flex items-center gap-2 text-xs text-green-400 bg-green-500/10 border border-green-500/30 p-2.5 rounded-xl">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Campaign updated successfully!</span>
              </div>
            )}
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
