import React from 'react';
import { motion } from 'motion/react';
import { Rocket, Video, DollarSign, ArrowRight } from 'lucide-react';

export const HowItWorksSection: React.FC = () => {
  const steps = [
    {
      step: '01',
      title: 'Launch',
      description:
        'Brands create a campaign, set a budget, and choose their performance payout.',
      icon: Rocket,
      badge: 'For Brands',
    },
    {
      step: '02',
      title: 'Create',
      description:
        'Creators choose approved content and turn it into short-form posts.',
      icon: Video,
      badge: 'For Creators',
    },
    {
      step: '03',
      title: 'Earn',
      description:
        'Creators get rewarded based on eligible performance while brands gain additional distribution.',
      icon: DollarSign,
      badge: 'Mutual Growth',
    },
  ];

  return (
    <section
      id="how-it-works"
      className="py-16 sm:py-24 bg-[#0A100C] border-b border-green-950/40 relative"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Section Header */}
        <div className="text-left max-w-2xl mb-12 sm:mb-14">
          <p className="text-[11px] uppercase tracking-widest font-bold text-green-400 mb-2">
            The Process
          </p>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            How It Works
          </h2>
          <p className="mt-2.5 text-base text-gray-300">
            A three-step performance pipeline engineered for short-form velocity.
          </p>
        </div>

        {/* Bento Grid 3 Step Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {steps.map((item, index) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
                className="group bg-[#0F1812] hover:bg-[#132018] border border-green-900/40 hover:border-green-500/50 rounded-2xl p-7 transition-all duration-200 hover:shadow-xl hover:shadow-green-950/40 flex flex-col justify-between"
              >
                <div>
                  {/* Step Number & Icon */}
                  <div className="flex items-center justify-between mb-5">
                    <span className="font-serif italic text-3xl sm:text-4xl text-gray-500 group-hover:text-green-400 transition-colors font-medium">
                      {item.step}
                    </span>
                    <div className="w-10 h-10 rounded-xl bg-[#17251C] border border-green-800/50 group-hover:border-green-500/40 text-gray-300 group-hover:text-green-400 flex items-center justify-center transition-colors shadow-2xs">
                      <Icon className="w-5 h-5" />
                    </div>
                  </div>

                  {/* Step Title */}
                  <h3 className="text-xl font-bold text-white mb-2.5">
                    {item.title}
                  </h3>

                  {/* Step Description */}
                  <p className="text-sm text-gray-300 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                {/* Bottom meta */}
                <div className="mt-6 pt-4 border-t border-white/5 flex items-center justify-between">
                  <span className="text-[11px] uppercase font-bold tracking-wider text-gray-400 group-hover:text-green-400 transition-colors">
                    {item.badge}
                  </span>
                  <div className="w-2 h-2 rounded-full bg-gray-600 group-hover:bg-green-400 transition-colors" />
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
