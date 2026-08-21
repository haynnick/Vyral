import React, { useState } from 'react';
import {
  X,
  Sparkles,
  DollarSign,
  Eye,
  CheckCircle2,
  FolderOpen,
  ArrowRight,
  Calculator,
  ShieldCheck,
} from 'lucide-react';
import { Campaign, CampaignCategory, PlatformType, LaunchCampaignForm, UserProfile } from '../types';
import { createNewCampaign } from '../utils/campaignStore';
import { submitWaitlistEntry } from '../utils/sheetService';

interface LaunchCampaignModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCampaignCreated: (newCamp: Campaign) => void;
  currentUser?: UserProfile | null;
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

const PRESET_BUDGETS = [1000, 2000, 3500, 5000, 10000];

export const LaunchCampaignModal: React.FC<LaunchCampaignModalProps> = ({
  isOpen,
  onClose,
  onCampaignCreated,
  currentUser,
}) => {
  const [title, setTitle] = useState('');
  const [brandOrCreator, setBrandOrCreator] = useState('');
  const [category, setCategory] = useState<CampaignCategory>('Beauty & Hair');
  const [description, setDescription] = useState('');
  const [budget, setBudget] = useState<number>(2000);
  const [rateAmount, setRateAmount] = useState<number>(25);
  const [rateViews, setRateViews] = useState<number>(10000);
  const [guidelinesText, setGuidelinesText] = useState(
    '• Hook viewers in the first 3 seconds\n• Highlight key product/content moment\n• Include official audio and tag brand in caption'
  );
  const [assetsUrl, setAssetsUrl] = useState('');
  const [platforms, setPlatforms] = useState<PlatformType[]>([
    'TikTok',
    'Instagram Reels',
    'YouTube Shorts',
  ]);
  const [contactEmail, setContactEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [createdCampaign, setCreatedCampaign] = useState<Campaign | null>(null);

  React.useEffect(() => {
    if (currentUser) {
      if (currentUser.name && !brandOrCreator) {
        setBrandOrCreator(currentUser.name);
      }
      if (currentUser.email && !contactEmail) {
        setContactEmail(currentUser.email);
      }
    }
  }, [currentUser, isOpen]);

  if (!isOpen) return null;

  // Live Math
  const ratePerView = rateAmount / Math.max(1, rateViews);
  const totalFundedViews = Math.round(budget / Math.max(0.00001, ratePerView));
  const effectiveCPM = (ratePerView * 1000).toFixed(2);

  const togglePlatform = (p: PlatformType) => {
    if (platforms.includes(p)) {
      if (platforms.length > 1) {
        setPlatforms(platforms.filter((item) => item !== p));
      }
    } else {
      setPlatforms([...platforms, p]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !brandOrCreator || !contactEmail || budget <= 0 || rateAmount <= 0) {
      return;
    }

    setLoading(true);

    const formData: LaunchCampaignForm = {
      title,
      brandOrCreator,
      category,
      description: description || `Campaign for ${brandOrCreator} rewarding clippers $${rateAmount} per ${rateViews.toLocaleString()} views.`,
      budget,
      rateAmount,
      rateViews,
      guidelinesText,
      assetsUrl: assetsUrl || 'https://drive.google.com/drive/folders/brand-assets',
      targetPlatforms: platforms,
      contactEmail,
    };

    // 1. Create locally in campaign store
    const newCamp = createNewCampaign(
      formData,
      currentUser ? { id: currentUser.id, email: currentUser.email } : undefined
    );

    // 2. Also forward to Google Sheets Webhook so project owner gets campaign launch lead
    try {
      await submitWaitlistEntry({
        name: `${brandOrCreator} (Campaign: ${title})`,
        email: contactEmail,
        role: 'brand',
        source: `Launched Campaign ($${budget} Budget @ $${rateAmount}/${rateViews} Views)`,
      });
    } catch (err) {
      console.warn('Sheet submission error during campaign launch', err);
    }

    setLoading(false);
    setCreatedCampaign(newCamp);
    onCampaignCreated(newCamp);
  };

  const handleResetAndClose = () => {
    setCreatedCampaign(null);
    onClose();
  };

  return (
    <div
      id="launch-campaign-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleResetAndClose();
      }}
    >
      <div className="relative w-full max-w-2xl bg-[#0C140F] border border-green-500/30 rounded-2xl shadow-2xl overflow-hidden my-8 text-white">
        {/* Glow Header */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-green-500 via-emerald-400 to-green-600" />

        {/* Close Button */}
        <button
          type="button"
          onClick={handleResetAndClose}
          className="absolute top-4 right-4 p-2 rounded-full text-gray-400 hover:text-white hover:bg-white/10 transition-colors z-10"
          aria-label="Close Modal"
        >
          <X className="w-5 h-5" />
        </button>

        {createdCampaign ? (
          /* SUCCESS CONFIRMATION */
          <div className="p-8 text-center space-y-6">
            <div className="w-16 h-16 rounded-full bg-green-500/20 border border-green-400/40 flex items-center justify-center mx-auto text-green-400 animate-bounce">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div className="space-y-2">
              <h3 className="text-2xl font-black text-white">Campaign Live on Vyral!</h3>
              <p className="text-gray-300 text-sm max-w-md mx-auto">
                <span className="text-green-400 font-bold">{createdCampaign.title}</span> has been
                published to the active clipper directory.
              </p>
            </div>

            <div className="bg-[#121E17] border border-green-900/50 rounded-xl p-5 text-left space-y-3 max-w-md mx-auto">
              <div className="flex justify-between items-center text-sm border-b border-white/5 pb-2">
                <span className="text-gray-400">Total Budget:</span>
                <span className="text-white font-bold">${createdCampaign.budget.toLocaleString()} USD</span>
              </div>
              <div className="flex justify-between items-center text-sm border-b border-white/5 pb-2">
                <span className="text-gray-400">Payout Rate:</span>
                <span className="text-green-400 font-bold">
                  ${createdCampaign.rateAmount} per {createdCampaign.rateViews.toLocaleString()} Views
                </span>
              </div>
              <div className="flex justify-between items-center text-sm border-b border-white/5 pb-2">
                <span className="text-gray-400">Total Views Funded:</span>
                <span className="text-white font-bold">{createdCampaign.totalViewsTarget.toLocaleString()} Views</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-400">Status:</span>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-green-400 bg-green-950/80 px-2 py-0.5 rounded-full border border-green-500/30">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                  Active (0% Filled)
                </span>
              </div>
            </div>

            <div className="pt-2 flex flex-col sm:flex-row gap-3 justify-center">
              <button
                type="button"
                onClick={handleResetAndClose}
                className="px-6 py-3 rounded-full bg-green-500 hover:bg-green-400 text-black font-bold text-sm shadow-lg shadow-green-500/20 transition-all cursor-pointer"
              >
                View in Campaign Directory
              </button>
            </div>
          </div>
        ) : (
          /* FORM VIEW */
          <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6 max-h-[85vh] overflow-y-auto">
            {/* Header Title */}
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-green-400 bg-green-950/60 px-2.5 py-1 rounded-full border border-green-500/20">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Launch Clipping Bounty</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white">Create a Campaign</h2>
              <p className="text-xs sm:text-sm text-gray-400">
                Set your budget and payout rate per views. Clippers will cut and distribute your content across social platforms.
              </p>
            </div>

            {/* Campaign Title & Brand */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-300">
                  Campaign Title <span className="text-green-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. SilkLuxe Hair Oil Launch"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 text-sm focus:outline-hidden focus:border-green-400 transition-colors"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-300">
                  Brand or Creator Name <span className="text-green-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={brandOrCreator}
                  onChange={(e) => setBrandOrCreator(e.target.value)}
                  placeholder="e.g. SilkLuxe or @JakeVlogs"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 text-sm focus:outline-hidden focus:border-green-400 transition-colors"
                />
              </div>
            </div>

            {/* Category & Contact Email */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-300">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as CampaignCategory)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#121E17] border border-white/10 text-white text-sm focus:outline-hidden focus:border-green-400 transition-colors cursor-pointer"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-300">
                  Contact / Billing Email <span className="text-green-400">*</span>
                </label>
                <input
                  type="email"
                  required
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 text-sm focus:outline-hidden focus:border-green-400 transition-colors"
                />
              </div>
            </div>

            {/* Budget & Rate Calculation Section */}
            <div className="p-4 rounded-xl bg-[#121E17] border border-green-900/60 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm font-bold text-white">
                  <Calculator className="w-4 h-4 text-green-400" />
                  <span>Budget & Rate Structure</span>
                </div>
                <span className="text-[11px] text-green-400 bg-green-950/80 px-2 py-0.5 rounded-md border border-green-500/20">
                  Auto-Calculated
                </span>
              </div>

              {/* Total Budget */}
              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-gray-300 font-bold">Total Campaign Budget ($ USD)</span>
                  <span className="text-green-400 font-bold">${budget.toLocaleString()} USD</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 font-bold">$</span>
                    <input
                      type="number"
                      min={100}
                      step={50}
                      value={budget}
                      onChange={(e) => setBudget(Math.max(0, Number(e.target.value)))}
                      className="w-full pl-8 pr-3.5 py-2 rounded-lg bg-black/40 border border-white/10 text-white text-sm font-bold focus:border-green-400 focus:outline-hidden"
                    />
                  </div>
                </div>

                {/* Preset Pills */}
                <div className="flex flex-wrap gap-2 pt-1">
                  {PRESET_BUDGETS.map((b) => (
                    <button
                      key={b}
                      type="button"
                      onClick={() => setBudget(b)}
                      className={`text-xs px-2.5 py-1 rounded-md border transition-all cursor-pointer ${
                        budget === b
                          ? 'bg-green-500 text-black font-bold border-green-400'
                          : 'bg-white/5 text-gray-300 hover:text-white border-white/10 hover:border-white/20'
                      }`}
                    >
                      ${b.toLocaleString()}
                    </button>
                  ))}
                </div>
              </div>

              {/* Payout Rate Inputs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-white/5">
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-gray-300">
                    Payout Amount ($)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-bold">$</span>
                    <input
                      type="number"
                      min={1}
                      value={rateAmount}
                      onChange={(e) => setRateAmount(Math.max(1, Number(e.target.value)))}
                      className="w-full pl-7 pr-3 py-2 rounded-lg bg-black/40 border border-white/10 text-white text-sm font-bold focus:border-green-400 focus:outline-hidden"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-gray-300">
                    Per Verified Views
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      min={1000}
                      step={1000}
                      value={rateViews}
                      onChange={(e) => setRateViews(Math.max(100, Number(e.target.value)))}
                      className="w-full px-3 py-2 rounded-lg bg-black/40 border border-white/10 text-white text-sm font-bold focus:border-green-400 focus:outline-hidden"
                    />
                  </div>
                </div>
              </div>

              {/* Real-time Math Summary Card */}
              <div className="bg-[#0A100C] rounded-lg p-3 border border-green-500/20 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-[11px] text-gray-400">Total Views Funded at this Rate:</div>
                  <div className="text-base sm:text-lg font-extrabold text-green-400">
                    {totalFundedViews.toLocaleString()} Verified Views
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[11px] text-gray-400">Effective CPM:</div>
                  <div className="text-sm font-bold text-white">${effectiveCPM} / 1k views</div>
                </div>
              </div>
            </div>

            {/* Target Platforms */}
            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-300">
                Target Platforms
              </label>
              <div className="flex flex-wrap gap-2">
                {(['TikTok', 'Instagram Reels', 'YouTube Shorts'] as PlatformType[]).map((plat) => (
                  <button
                    key={plat}
                    type="button"
                    onClick={() => togglePlatform(plat)}
                    className={`text-xs px-3.5 py-2 rounded-xl border font-semibold transition-all cursor-pointer ${
                      platforms.includes(plat)
                        ? 'bg-green-500 text-black border-green-400 shadow-sm shadow-green-500/20'
                        : 'bg-white/5 text-gray-400 border-white/10 hover:text-white'
                    }`}
                  >
                    {plat}
                  </button>
                ))}
              </div>
            </div>

            {/* Raw Footage / Assets Link */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-300">
                Raw Footage / Assets Folder Link (Drive, Dropbox, Twitch)
              </label>
              <div className="relative">
                <FolderOpen className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="url"
                  value={assetsUrl}
                  onChange={(e) => setAssetsUrl(e.target.value)}
                  placeholder="https://drive.google.com/drive/folders/..."
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 text-sm focus:outline-hidden focus:border-green-400 transition-colors"
                />
              </div>
            </div>

            {/* Guidelines */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-300">
                Clip Guidelines & Rules
              </label>
              <textarea
                rows={3}
                value={guidelinesText}
                onChange={(e) => setGuidelinesText(e.target.value)}
                placeholder="Bullet points for clippers to follow..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 text-sm focus:outline-hidden focus:border-green-400 transition-colors resize-none font-mono text-xs"
              />
            </div>

            {/* Submit Button */}
            <div className="pt-2 space-y-3">
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 px-6 rounded-full bg-green-500 hover:bg-green-400 text-black font-extrabold text-sm shadow-lg shadow-green-500/25 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {loading ? (
                  <span>Publishing Campaign...</span>
                ) : (
                  <>
                    <span>Launch Campaign (${budget.toLocaleString()} Budget)</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              <div className="flex items-center justify-center gap-1.5 text-xs text-gray-400">
                <ShieldCheck className="w-4 h-4 text-green-400" />
                <span>Automatic escrow protection — budget is only released on verified views.</span>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
