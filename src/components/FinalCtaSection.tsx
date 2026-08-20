import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { VyralMark } from './VyralLogo';

interface FinalCtaSectionProps {
  onGetStarted: () => void;
}

export const FinalCtaSection: React.FC<FinalCtaSectionProps> = ({ onGetStarted }) => {
  return (
    <section id="final-cta" className="py-16 sm:py-24 bg-[#0A100C] border-b border-green-950/40">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4 }}
          className="relative overflow-hidden rounded-3xl bg-gradient-to-b from-[#101C14] to-[#0B130E] text-white p-8 sm:p-12 md:p-16 text-center border border-green-500/30 shadow-2xl shadow-green-950/50"
        >
          {/* Subtle Ambient Background Gradient */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[480px] h-[480px] bg-green-500/15 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 max-w-2xl mx-auto">
            {/* Small icon mark */}
            <div className="w-12 h-12 rounded-2xl bg-green-500 text-black flex items-center justify-center mx-auto mb-6 shadow-xl shadow-green-500/30">
              <VyralMark size={28} color="#000000" />
            </div>

            {/* Headline */}
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-white leading-tight">
              Ready to Go Vyral?
            </h2>

            {/* Supporting text */}
            <p className="mt-4 text-base sm:text-lg text-gray-300 max-w-xl mx-auto leading-relaxed">
              Connect your content with creators and turn attention into measurable distribution.
            </p>

            {/* CTA Button */}
            <div className="mt-8 flex justify-center">
              <button
                type="button"
                id="final-cta-get-started-btn"
                onClick={onGetStarted}
                className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full bg-green-500 hover:bg-green-400 text-black font-bold text-base transition-all shadow-lg shadow-green-500/25 hover:scale-105 active:scale-100"
              >
                <span>Get Started Now</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
