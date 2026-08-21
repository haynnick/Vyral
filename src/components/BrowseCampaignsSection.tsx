import React, { useState } from 'react';
import {
  Sparkles,
  Search,
  Filter,
  Lock,
  DollarSign,
  Eye,
  Video,
  ArrowUpRight,
  PlusCircle,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Edit3,
  Scissors,
} from 'lucide-react';
import { Campaign, CampaignCategory, UserProfile } from '../types';

interface BrowseCampaignsSectionProps {
  campaigns: Campaign[];
  onSelectCampaign: (campaign: Campaign) => void;
  onOpenLaunchModal: () => void;
  currentUser?: UserProfile | null;
  onOpenEditCampaign?: (campaign: Campaign) => void;
}

type TabType = 'active' | 'inactive' | 'all';

export const BrowseCampaignsSection: React.FC<BrowseCampaignsSectionProps> = ({
  campaigns,
  onSelectCampaign,
  onOpenLaunchModal,
  currentUser,
  onOpenEditCampaign,
}) => {
  const [activeTab, setActiveTab] = useState<TabType>('active');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const activeCount = campaigns.filter((c) => c.status === 'active').length;
  const inactiveCount = campaigns.filter((c) => c.status === 'inactive').length;

  // Filter logic
  const filteredCampaigns = campaigns.filter((c) => {
    // 1. Tab filter
    if (activeTab === 'active' && c.status !== 'active') return false;
    if (activeTab === 'inactive' && c.status !== 'inactive') return false;

    // 2. Category filter
    if (selectedCategory !== 'All' && c.category !== selectedCategory) return false;

    // 3. Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = c.title.toLowerCase().includes(q);
      const matchBrand = c.brandOrCreator.toLowerCase().includes(q);
      const matchDesc = c.description.toLowerCase().includes(q);
      const matchCat = c.category.toLowerCase().includes(q);
      if (!matchTitle && !matchBrand && !matchDesc && !matchCat) return false;
    }

    return true;
  });

  const categories = ['All', 'Beauty & Hair', 'YouTube & Gaming', 'Fitness & Health'];

  return (
    <section id="campaigns" className="py-20 sm:py-28 bg-[#060A08] relative overflow-hidden border-t border-b border-green-950/40">
      {/* Ambient background glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[350px] bg-green-500/5 blur-[120px] rounded-full pointer-events-none" />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 relative z-10">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-green-400 bg-green-950/60 px-3 py-1.5 rounded-full border border-green-500/20">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Clipper Bounty Marketplace</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              Browse Active & Inactive Campaigns
            </h2>
            <p className="text-gray-400 text-sm sm:text-base leading-relaxed">
              Anyone can create an account as a Brand, Creator, or Clipper. Clippers download footage and get paid per 10k verified views. Campaign owners can edit or remove listings anytime.
            </p>
          </div>

          {/* Launch Campaign Action Button */}
          <div className="shrink-0 flex items-center gap-3">
            <button
              type="button"
              id="browse-section-launch-btn"
              onClick={onOpenLaunchModal}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-green-500 hover:bg-green-400 text-black font-extrabold text-sm shadow-lg shadow-green-500/25 hover:shadow-green-500/40 hover:scale-105 active:scale-100 transition-all cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Launch a Campaign</span>
            </button>
          </div>
        </div>

        {/* Filter Controls Bar */}
        <div className="bg-[#0C140F] border border-green-900/50 rounded-2xl p-4 sm:p-5 mb-8 space-y-4 shadow-xl">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            {/* Status Tabs */}
            <div className="flex items-center p-1 bg-black/60 rounded-xl border border-white/10 shrink-0">
              <button
                type="button"
                id="tab-active-campaigns"
                onClick={() => setActiveTab('active')}
                className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all flex items-center gap-2 cursor-pointer ${
                  activeTab === 'active'
                    ? 'bg-green-500 text-black shadow-md shadow-green-500/20'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                <span>Active Bounties</span>
                <span
                  className={`text-xs px-1.5 py-0.5 rounded-full ${
                    activeTab === 'active' ? 'bg-black/30 text-black' : 'bg-white/10 text-gray-400'
                  }`}
                >
                  {activeCount}
                </span>
              </button>

              <button
                type="button"
                id="tab-inactive-campaigns"
                onClick={() => setActiveTab('inactive')}
                className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all flex items-center gap-2 cursor-pointer ${
                  activeTab === 'inactive'
                    ? 'bg-zinc-800 text-white shadow-md border border-zinc-700'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Inactive Archive</span>
                <span
                  className={`text-xs px-1.5 py-0.5 rounded-full ${
                    activeTab === 'inactive' ? 'bg-zinc-700 text-white' : 'bg-white/10 text-gray-400'
                  }`}
                >
                  {inactiveCount}
                </span>
              </button>

              <button
                type="button"
                id="tab-all-campaigns"
                onClick={() => setActiveTab('all')}
                className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all flex items-center gap-2 cursor-pointer ${
                  activeTab === 'all'
                    ? 'bg-white/20 text-white shadow-md'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                <span>All</span>
                <span className="text-xs px-1.5 py-0.5 rounded-full bg-white/10 text-gray-400">
                  {campaigns.length}
                </span>
              </button>
            </div>

            {/* Search Input */}
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search campaigns, brands, or niches..."
                className="w-full pl-10 pr-4 py-2.5 bg-black/60 border border-white/10 rounded-xl text-xs sm:text-sm text-white placeholder-gray-500 focus:outline-hidden focus:border-green-400"
              />
            </div>
          </div>

          {/* Category Chips */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 pt-1 scrollbar-none">
            <span className="text-xs font-semibold text-gray-400 flex items-center gap-1 shrink-0 mr-1">
              <Filter className="w-3.5 h-3.5 text-green-400" />
              <span>Filter:</span>
            </span>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 transition-all cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-green-950 text-green-400 border border-green-500/40 shadow-sm'
                    : 'bg-white/5 text-gray-400 hover:text-white hover:bg-white/10 border border-white/5'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Campaign Cards Grid */}
        {filteredCampaigns.length === 0 ? (
          <div className="text-center py-16 px-4 bg-[#0C140F] border border-white/5 rounded-2xl space-y-3">
            <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center mx-auto text-gray-500">
              <Search className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white">No campaigns found</h3>
            <p className="text-sm text-gray-400 max-w-sm mx-auto">
              Try adjusting your category filters or search query to find available campaigns.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCampaigns.map((camp) => {
              const isInactive = camp.status === 'inactive';
              const fillPercent = Math.min(100, Math.round((camp.spent / Math.max(1, camp.budget)) * 100));

              // Check if user is the true owner of this specific campaign
              const isOwner = Boolean(
                currentUser &&
                  ((camp.ownerId && camp.ownerId === currentUser.id) ||
                    (camp.ownerEmail && currentUser.email && camp.ownerEmail.toLowerCase() === currentUser.email.toLowerCase()))
              );

              /* ----------------------------------------------------
                 1. INACTIVE CAMPAIGN CARD (Unclickable, but owner can edit/remove)
                 ---------------------------------------------------- */
              if (isInactive) {
                return (
                  <div
                    key={camp.id}
                    id={`campaign-card-${camp.id}`}
                    className="relative bg-[#0A0E0B]/80 border border-zinc-800 rounded-2xl p-5 sm:p-6 space-y-4 opacity-75 grayscale-[0.2] select-none overflow-hidden transition-all shadow-inner"
                  >
                    {/* Top Inactive Banner */}
                    <div className="flex items-center justify-between gap-2 border-b border-zinc-800/80 pb-3">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 bg-zinc-900 px-2 py-0.5 rounded border border-zinc-700">
                        {camp.category}
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-zinc-300 bg-zinc-900 px-2.5 py-1 rounded-full border border-zinc-700">
                        <Lock className="w-3 h-3 text-zinc-400" />
                        <span>100% FILLED (INACTIVE)</span>
                      </span>
                    </div>

                    {/* Title & Brand */}
                    <div className="space-y-1">
                      <h3 className="text-base sm:text-lg font-bold text-zinc-200 line-clamp-1">
                        {camp.title}
                      </h3>
                      <p className="text-xs text-zinc-400 font-medium">By {camp.brandOrCreator}</p>
                    </div>

                    {/* Description */}
                    <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed">
                      {camp.description}
                    </p>

                    {/* Budget & Rate Numbers */}
                    <div className="p-3 rounded-xl bg-zinc-900/60 border border-zinc-800 space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-zinc-400">Total Budget:</span>
                        <span className="font-bold text-zinc-300">${camp.budget.toLocaleString()} USD</span>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-zinc-400">Payout Rate:</span>
                        <span className="font-bold text-zinc-300">
                          ${camp.rateAmount} / {camp.rateViews.toLocaleString()} Views
                        </span>
                      </div>

                      {/* 100% Filled Progress Bar */}
                      <div className="space-y-1 pt-1">
                        <div className="w-full h-1.5 rounded-full bg-zinc-800 overflow-hidden">
                          <div className="h-full bg-zinc-500 w-full" />
                        </div>
                        <div className="flex justify-between text-[10px] text-zinc-400">
                          <span>${camp.spent.toLocaleString()} / ${camp.budget.toLocaleString()} Paid</span>
                          <span className="font-bold text-zinc-300">100% Filled</span>
                        </div>
                      </div>
                    </div>

                    {/* Owner Edit or Closed Notice */}
                    {isOwner && onOpenEditCampaign ? (
                      <button
                        type="button"
                        onClick={() => onOpenEditCampaign(camp)}
                        className="w-full py-2.5 px-4 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold border border-white/20 flex items-center justify-center gap-2 cursor-pointer transition-all"
                      >
                        <Edit3 className="w-3.5 h-3.5 text-green-400" />
                        <span>Manage / Edit Your Listing</span>
                      </button>
                    ) : (
                      <div className="w-full py-2.5 px-4 rounded-xl bg-zinc-800/60 text-zinc-500 text-xs font-bold border border-zinc-700/50 flex items-center justify-center gap-2 cursor-not-allowed">
                        <Lock className="w-3.5 h-3.5" />
                        <span>Campaign Filled (Closed)</span>
                      </div>
                    )}
                  </div>
                );
              }

              /* ----------------------------------------------------
                 2. ACTIVE CAMPAIGN CARD (Interactive & Clickable)
                 ---------------------------------------------------- */
              return (
                <div
                  key={camp.id}
                  id={`campaign-card-${camp.id}`}
                  onClick={() => onSelectCampaign(camp)}
                  className="group relative bg-[#0D1611] border border-green-900/50 hover:border-green-500/60 rounded-2xl p-5 sm:p-6 space-y-4 cursor-pointer transition-all duration-200 hover:-translate-y-1 hover:shadow-xl hover:shadow-green-500/10 flex flex-col justify-between"
                >
                  {/* Top Bar */}
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-green-300 bg-green-950/80 px-2.5 py-0.5 rounded-md border border-green-500/30">
                        {camp.category}
                      </span>

                      <div className="flex items-center gap-2">
                        {isOwner && onOpenEditCampaign && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onOpenEditCampaign(camp);
                            }}
                            className="px-2 py-0.5 rounded-md bg-white/10 hover:bg-white/20 text-[10px] font-bold text-green-300 border border-white/15 flex items-center gap-1 transition-colors"
                          >
                            <Edit3 className="w-3 h-3" />
                            <span>Edit</span>
                          </button>
                        )}

                        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-green-400 bg-green-950/90 px-2.5 py-0.5 rounded-full border border-green-500/40">
                          <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                          <span>Active Bounty</span>
                        </span>
                      </div>
                    </div>

                    {/* Title & Brand */}
                    <h3 className="text-lg font-extrabold text-white group-hover:text-green-300 transition-colors line-clamp-1">
                      {camp.title}
                    </h3>
                    <p className="text-xs text-gray-400 font-medium mb-3">By {camp.brandOrCreator}</p>

                    <p className="text-xs text-gray-300 line-clamp-2 leading-relaxed mb-4">
                      {camp.description}
                    </p>
                  </div>

                  {/* Rate & Budget Highlights */}
                  <div className="space-y-3 pt-2 border-t border-white/5">
                    {/* Rate Badge */}
                    <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#121F17] border border-green-500/30">
                      <div>
                        <div className="text-[10px] text-gray-400 uppercase font-bold">Payout Rate</div>
                        <div className="text-base font-black text-green-400">
                          ${camp.rateAmount}{' '}
                          <span className="text-xs font-normal text-gray-300">
                            / {camp.rateViews.toLocaleString()} Views
                          </span>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-[10px] text-gray-400">Total Budget</div>
                        <div className="text-xs font-bold text-white">${camp.budget.toLocaleString()} USD</div>
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-[11px] font-semibold">
                        <span className="text-gray-400">Budget Claimed</span>
                        <span className="text-green-400">{fillPercent}% Filled</span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-black/60 overflow-hidden border border-white/5">
                        <div
                          className="h-full bg-gradient-to-r from-green-500 to-emerald-400 rounded-full transition-all"
                          style={{ width: `${fillPercent}%` }}
                        />
                      </div>
                      <div className="flex justify-between text-[10px] text-gray-400">
                        <span>${camp.spent.toLocaleString()} claimed</span>
                        <span>${(camp.budget - camp.spent).toLocaleString()} left</span>
                      </div>
                    </div>

                    {/* Platforms */}
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {camp.targetPlatforms.map((p) => (
                        <span
                          key={p}
                          className="text-[10px] px-2 py-0.5 rounded bg-white/5 text-gray-300 border border-white/5"
                        >
                          {p}
                        </span>
                      ))}
                    </div>

                    {/* Action Button */}
                    <button
                      type="button"
                      className="w-full mt-2 py-2.5 px-4 rounded-xl bg-green-500/20 group-hover:bg-green-500 text-green-300 group-hover:text-black text-xs font-bold border border-green-500/40 group-hover:border-green-400 transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
                    >
                      <span>View Brief & Submit Clip</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
