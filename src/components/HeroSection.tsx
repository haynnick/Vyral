import React from 'react';
import { ArrowRight, Play, CheckCircle2, TrendingUp, Sparkles, Instagram } from 'lucide-react';
import { motion } from 'motion/react';
import { VyralLogo, VyralMark } from './VyralLogo';

interface HeroSectionProps {
  onLaunchCampaign: () => void;
  onEarnWithVyral: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onLaunchCampaign,
  onEarnWithVyral,
}) => {
  return (
    <section
      id="hero-section"
      className="relative pt-24 pb-14 sm:pt-32 sm:pb-20 bg-[#080D0A] border-b border-green-950/40 overflow-hidden text-white"
    >
      {/* Ambient Emerald & Dark Gradient Glow */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-5xl h-[420px] bg-radial from-green-500/15 via-green-900/5 to-transparent blur-3xl pointer-events-none -z-10" />
      <div className="absolute -top-24 right-10 w-96 h-96 bg-green-600/10 rounded-full blur-3xl pointer-events-none -z-10" />
      <div className="absolute bottom-0 left-10 w-80 h-80 bg-emerald-950/30 rounded-full blur-3xl pointer-events-none -z-10" />

      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Column: Headline, Copy, CTAs */}
          <div className="lg:col-span-7 text-left">
            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-green-950/60 border border-green-500/30 text-green-400 text-xs font-bold uppercase tracking-wider mb-5 shadow-xs"
            >
              <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
              <span>Performance Short-Form Distribution</span>
            </motion.div>

            {/* Large Headline */}
            <motion.h1
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.1] mb-6"
            >
              Turn Content Into <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-400 via-emerald-300 to-green-500">Distribution</span>.
            </motion.h1>

            {/* Supporting Text */}
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="text-base sm:text-lg text-gray-300 leading-relaxed font-normal max-w-xl mb-8"
            >
              Vyral connects brands and creators through performance-based short-form campaigns. Launch a campaign, give creators the content, and let them turn views into measurable reach.
            </motion.p>

            {/* CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5"
            >
              <button
                type="button"
                id="hero-primary-cta"
                onClick={onLaunchCampaign}
                className="inline-flex items-center justify-center gap-2 bg-green-500 hover:bg-green-400 text-black px-8 py-3.5 rounded-xl font-bold hover:scale-105 transition-all shadow-lg shadow-green-500/20 active:scale-100 text-sm sm:text-base"
              >
                <span>Launch a Campaign</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                id="hero-secondary-cta"
                onClick={onEarnWithVyral}
                className="inline-flex items-center justify-center gap-2 bg-[#101913] border border-green-800/60 px-8 py-3.5 rounded-xl font-bold text-white hover:border-green-400 hover:bg-[#14221A] transition-all text-sm sm:text-base shadow-xs hover:scale-105 active:scale-100"
              >
                <span>Earn With Vyral</span>
              </button>
            </motion.div>
          </div>

          {/* Right Column: Bento Orbital / Content-Flow Visual */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="lg:col-span-5 flex items-center justify-center relative py-6"
          >
            <div className="relative w-72 h-72 sm:w-80 sm:h-80 flex items-center justify-center select-none">
              {/* Concentric orbital rings */}
              <div className="absolute w-72 h-72 border border-green-500/20 rounded-full opacity-70 animate-pulse" />
              <div className="absolute w-52 h-52 border border-green-500/30 rounded-full" />
              <div className="absolute w-36 h-36 border border-green-400/40 rounded-full opacity-80" />

              {/* Central Hub with Vyral Mark */}
              <div className="absolute w-24 h-24 bg-gradient-to-br from-green-500 to-green-700 rounded-2xl shadow-2xl shadow-green-500/30 z-20 flex flex-col items-center justify-center text-white transition-transform hover:scale-105 border border-green-400/30">
                <VyralMark size={36} color="#FFFFFF" />
                <span className="text-[10px] font-extrabold tracking-tight mt-1 text-white/90">Vyral Hub</span>
              </div>

              {/* Orbiting Platform Pill Nodes */}
              {/* TikTok Node (Top-Right) */}
              <div className="absolute top-1 right-2 sm:top-2 sm:right-3 w-13 h-13 bg-[#111C15] shadow-lg rounded-2xl flex flex-col items-center justify-center border border-green-800/60 z-20 hover:scale-110 transition-transform">
                <span className="text-xs font-black text-white">TK</span>
                <span className="text-[8px] font-bold text-green-400 uppercase tracking-tighter">TikTok</span>
              </div>

              {/* Instagram Node (Bottom-Left) */}
              <div className="absolute bottom-3 left-2 sm:bottom-4 sm:left-3 w-13 h-13 bg-[#111C15] shadow-lg rounded-2xl flex flex-col items-center justify-center border border-green-800/60 z-20 hover:scale-110 transition-transform">
                <span className="text-xs font-black text-rose-400">IG</span>
                <span className="text-[8px] font-bold text-green-400 uppercase tracking-tighter">Reels</span>
              </div>

              {/* Shorts Node (Top-Left) */}
              <div className="absolute top-12 left-0 sm:top-14 sm:-left-2 w-12 h-12 bg-[#111C15] shadow-md rounded-2xl flex flex-col items-center justify-center border border-green-800/60 z-20 hover:scale-110 transition-transform">
                <span className="text-xs font-black text-red-400">YT</span>
                <span className="text-[8px] font-bold text-green-400 uppercase tracking-tighter">Shorts</span>
              </div>

              {/* Live Status Badge */}
              <div className="absolute -bottom-4 bg-[#0D1711]/95 backdrop-blur-xs border border-green-500/40 px-3.5 py-1.5 rounded-full shadow-lg z-30 flex items-center gap-2 text-gray-100">
                <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                <span className="text-xs font-bold text-green-300">Launching Soon &bull; Early Access Open</span>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Live Content Flow Card: Bento Grid Style */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="mt-12 sm:mt-16 bg-[#0E1712] rounded-2xl border border-green-900/50 p-5 sm:p-6 shadow-xl"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-4 border-b border-white/5">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
              <span className="text-xs font-bold uppercase tracking-wider text-gray-300">
                Campaign Workflow Preview
              </span>
            </div>
            <div className="flex items-center gap-2 text-xs font-semibold text-green-400 bg-green-950/60 px-3 py-1 rounded-full border border-green-500/30">
              <TrendingUp className="w-3.5 h-3.5 text-green-400" />
              <span>Performance Payout Architecture</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            {/* Step 1 Preview */}
            <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#132018] border border-green-900/40 hover:border-green-500/50 hover:bg-[#16271E] transition-all">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-black border border-gray-800 text-white flex items-center justify-center text-xs font-bold shrink-0">
                  TK
                </div>
                <div className="truncate">
                  <div className="text-xs font-bold text-white truncate">TikTok Repurposing</div>
                  <div className="text-[11px] text-gray-400">Hook cut & distributed</div>
                </div>
              </div>
              <div className="text-right shrink-0 pl-2">
                <div className="text-xs font-bold text-gray-300">Format</div>
                <div className="flex items-center justify-end gap-1 text-[10px] text-green-400 font-bold">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>Eligible</span>
                </div>
              </div>
            </div>

            {/* Step 2 Preview */}
            <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#132018] border border-green-900/40 hover:border-green-500/50 hover:bg-[#16271E] transition-all">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-amber-500 via-rose-500 to-purple-600 text-white flex items-center justify-center text-xs font-bold shrink-0">
                  <Instagram className="w-4 h-4" />
                </div>
                <div className="truncate">
                  <div className="text-xs font-bold text-white truncate">Instagram Reels</div>
                  <div className="text-[11px] text-gray-400">Remixed key moments</div>
                </div>
              </div>
              <div className="text-right shrink-0 pl-2">
                <div className="text-xs font-bold text-gray-300">Format</div>
                <div className="flex items-center justify-end gap-1 text-[10px] text-green-400 font-bold">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>Eligible</span>
                </div>
              </div>
            </div>

            {/* Step 3 Preview */}
            <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#132018] border border-green-900/40 hover:border-green-500/50 hover:bg-[#16271E] transition-all">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-black border border-gray-800 text-white flex items-center justify-center text-xs font-bold shrink-0">
                  YT
                </div>
                <div className="truncate">
                  <div className="text-xs font-bold text-white truncate">YouTube Shorts</div>
                  <div className="text-[11px] text-gray-400">Fast reaction & clip cuts</div>
                </div>
              </div>
              <div className="text-right shrink-0 pl-2">
                <div className="text-xs font-bold text-gray-300">Format</div>
                <div className="flex items-center justify-end gap-1 text-[10px] text-green-400 font-bold">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>Eligible</span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
