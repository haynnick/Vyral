/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { HowItWorksSection } from './components/HowItWorksSection';
import { TwoSidedSection } from './components/TwoSidedSection';
import { FinalCtaSection } from './components/FinalCtaSection';
import { Footer } from './components/Footer';
import { GetStartedModal, UserRoleType } from './components/GetStartedModal';
import { InfoModal, InfoModalType } from './components/InfoModal';

export default function App() {
  const [getStartedOpen, setGetStartedOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState<UserRoleType>('general');
  const [infoModalType, setInfoModalType] = useState<InfoModalType>(null);

  const handleOpenGetStarted = (role: UserRoleType = 'general') => {
    setSelectedRole(role);
    setGetStartedOpen(true);
  };

  const handleOpenInfo = (type: 'terms' | 'privacy' | 'contact') => {
    setInfoModalType(type);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#080D0A] text-[#F3F4F6] selection:bg-green-500 selection:text-black">
      {/* 1. NAVBAR */}
      <Navbar onOpenGetStarted={handleOpenGetStarted} />

      {/* MAIN CONTENT */}
      <main className="flex-1">
        {/* 2. HERO SECTION */}
        <HeroSection
          onLaunchCampaign={() => handleOpenGetStarted('brand')}
          onEarnWithVyral={() => handleOpenGetStarted('creator')}
        />

        {/* 3. HOW IT WORKS */}
        <HowItWorksSection />

        {/* 4. TWO-SIDED VALUE SECTION */}
        <TwoSidedSection
          onLaunchCampaign={() => handleOpenGetStarted('brand')}
          onBecomeCreator={() => handleOpenGetStarted('creator')}
        />

        {/* 5. FINAL CTA */}
        <FinalCtaSection onGetStarted={() => handleOpenGetStarted('general')} />
      </main>

      {/* 6. FOOTER */}
      <Footer onOpenInfo={handleOpenInfo} />

      {/* MODALS */}
      <GetStartedModal
        isOpen={getStartedOpen}
        onClose={() => setGetStartedOpen(false)}
        initialRole={selectedRole}
      />

      <InfoModal
        type={infoModalType}
        onClose={() => setInfoModalType(null)}
      />
    </div>
  );
}
