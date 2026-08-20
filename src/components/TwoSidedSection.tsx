import React from 'react';
import { motion } from 'motion/react';
import { Building2, Video, ArrowRight, Check, Zap, Eye, Award } from 'lucide-react';

interface TwoSidedSectionProps {
  onLaunchCampaign: () => void;
  onBecomeCreator: () => void;
}

export const TwoSidedSection: React.FC<TwoSidedSectionProps> = ({
  onLaunchCampaign,
  onBecomeCreator,
}) => {
  return (
    <section id="value-section" className="py-16 sm:py-24 bg-[#080D0A] border-b border-green-950/40">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Section Title */}
        <div className="text-left max-w-2xl mb-12 sm:mb-14">
          <p className="text-[11px] uppercase tracking-widest font-bold text-green-400 mb-2">
            The Marketplace
          </p>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            A Two-Sided Growth Engine
          </h2>
          <p className="mt-2.5 text-base text-gray-300">
            Guaranteed performance for brands. Uncapped earning potential for clippers and creators.
          </p>
        </div>

        {/* 2-Sided Bento Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
          {/* FOR BRANDS BENTO CARD */}
          <motion.div
            id="for-brands"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4 }}
            className="group bg-[#0E1712] rounded-2xl p-8 sm:p-10 border border-green-900/40 shadow-xl hover:border-green-500/50 hover:bg-[#121E17] transition-all duration-200 flex flex-col justify-between"
          >
            <div>
              {/* Category Tag */}
              <div className="flex items-center justify-between mb-6">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-green-400 bg-green-950/60 px-3 py-1 rounded-full border border-green-500/30">
                  <Building2 className="w-3.5 h-3.5" />
                  <span>For Brands</span>
                </span>
                <span className="text-xs font-semibold text-gray-400">Zero Wasted Budget</span>
              </div>

              {/* Headline */}
              <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white mb-3 leading-snug">
                Put Your Content Everywhere.
              </h3>

              {/* Text */}
              <p className="text-base text-gray-300 leading-relaxed mb-6">
                Launch campaigns that turn your existing content into short-form distribution across creator networks.
              </p>

              {/* Feature Highlights */}
              <ul className="space-y-3 mb-8 text-sm text-gray-300">
                <li className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-green-950/80 text-green-400 flex items-center justify-center shrink-0 mt-0.5 border border-green-800/50">
                    <Check className="w-3.5 h-3.5" />
                  </div>
                  <span>Pay strictly for verified organic views and reach</span>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-green-950/80 text-green-400 flex items-center justify-center shrink-0 mt-0.5 border border-green-800/50">
                    <Check className="w-3.5 h-3.5" />
                  </div>
                  <span>Empower hundreds of clippers with your approved assets</span>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-green-950/80 text-green-400 flex items-center justify-center shrink-0 mt-0.5 border border-green-800/50">
                    <Check className="w-3.5 h-3.5" />
                  </div>
                  <span>Native multi-platform distribution on TikTok and Instagram</span>
                </li>
              </ul>
            </div>

            {/* CTA Button */}
            <div className="pt-5 border-t border-white/5 flex items-center justify-between">
              <button
                type="button"
                id="brands-launch-campaign-btn"
                onClick={onLaunchCampaign}
                className="inline-flex items-center gap-2 text-green-400 hover:text-green-300 font-bold text-sm sm:text-base group/btn"
              >
                <span>Launch Campaign</span>
                <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
              </button>
              <span className="text-xs text-gray-500 font-medium">Instant Setup</span>
            </div>
          </motion.div>

          {/* FOR CREATORS BENTO CARD */}
          <motion.div
            id="for-creators"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="group bg-[#0E1712] rounded-2xl p-8 sm:p-10 border border-green-900/40 shadow-xl hover:border-green-500/50 hover:bg-[#121E17] transition-all duration-200 flex flex-col justify-between"
          >
            <div>
              {/* Category Tag */}
              <div className="flex items-center justify-between mb-6">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-gray-200 bg-white/5 px-3 py-1 rounded-full border border-white/10">
                  <Video className="w-3.5 h-3.5 text-green-400" />
                  <span>For Creators</span>
                </span>
                <span className="text-xs font-semibold text-gray-400">Weekly Payouts</span>
              </div>

              {/* Headline */}
              <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white mb-3 leading-snug">
                Turn Views Into Money.
              </h3>

              {/* Text */}
              <p className="text-base text-gray-300 leading-relaxed mb-6">
                Find campaigns, create content, publish it, and earn based on eligible performance.
              </p>

              {/* Feature Highlights */}
              <ul className="space-y-3 mb-8 text-sm text-gray-300">
                <li className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-green-950/80 text-green-400 flex items-center justify-center shrink-0 mt-0.5 border border-green-800/50">
                    <Check className="w-3.5 h-3.5" />
                  </div>
                  <span>Browse high-paying active brand campaigns on demand</span>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-green-950/80 text-green-400 flex items-center justify-center shrink-0 mt-0.5 border border-green-800/50">
                    <Check className="w-3.5 h-3.5" />
                  </div>
                  <span>Access ready-to-clip approved source files and hooks</span>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-green-950/80 text-green-400 flex items-center justify-center shrink-0 mt-0.5 border border-green-800/50">
                    <Check className="w-3.5 h-3.5" />
                  </div>
                  <span>Earn predictable revenue on every verified 1,000 views</span>
                </li>
              </ul>
            </div>

            {/* CTA Button */}
            <div className="pt-5 border-t border-white/5 flex items-center justify-between">
              <button
                type="button"
                id="creators-become-creator-btn"
                onClick={onBecomeCreator}
                className="inline-flex items-center gap-2 text-green-400 hover:text-green-300 font-bold text-sm sm:text-base group/btn"
              >
                <span>Become a Creator</span>
                <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
              </button>
              <span className="text-xs text-gray-500 font-medium">Weekly Direct Deposits</span>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
