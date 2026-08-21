/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { HowItWorksSection } from './components/HowItWorksSection';
import { TwoSidedSection } from './components/TwoSidedSection';
import { BrowseCampaignsSection } from './components/BrowseCampaignsSection';
import { LaunchCampaignModal } from './components/LaunchCampaignModal';
import { CampaignDetailsModal } from './components/CampaignDetailsModal';
import { EditCampaignModal } from './components/EditCampaignModal';
import { UserDashboardModal } from './components/UserDashboardModal';
import { AuthModal } from './components/AuthModal';
import { FinalCtaSection } from './components/FinalCtaSection';
import { Footer } from './components/Footer';
import { GetStartedModal, UserRoleType } from './components/GetStartedModal';
import { InfoModal, InfoModalType } from './components/InfoModal';
import { Campaign, UserProfile, UserRole } from './types';
import {
  getStoredCampaigns,
  fillCampaignBudget,
  updateCampaign,
  deleteCampaign,
} from './utils/campaignStore';
import { getCurrentUser, signOutUser } from './utils/authStore';

export default function App() {
  // Authentication State
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signup');
  const [authRole, setAuthRole] = useState<UserRole>('clipper');

  // Account Dashboard State
  const [dashboardOpen, setDashboardOpen] = useState(false);

  // Campaign State
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [launchModalOpen, setLaunchModalOpen] = useState(false);
  const [selectedCampaign, setSelectedCampaign] = useState<Campaign | null>(null);
  const [editCampaignModalOpen, setEditCampaignModalOpen] = useState(false);
  const [campaignToEdit, setCampaignToEdit] = useState<Campaign | null>(null);

  // Generic Get Started / Info Modals
  const [getStartedOpen, setGetStartedOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState<UserRoleType>('general');
  const [infoModalType, setInfoModalType] = useState<InfoModalType>(null);

  useEffect(() => {
    // 1. Load user from store
    const user = getCurrentUser();
    setCurrentUser(user);

    // 2. Load stored campaigns + mockups
    const initial = getStoredCampaigns();
    setCampaigns(initial);
  }, []);

  const handleOpenAuth = (mode: 'signin' | 'signup' = 'signup', role: UserRole = 'clipper') => {
    setAuthMode(mode);
    setAuthRole(role);
    setAuthModalOpen(true);
  };

  const handleAuthSuccess = (user: UserProfile) => {
    setCurrentUser(user);
  };

  const handleSignOut = () => {
    signOutUser();
    setCurrentUser(null);
  };

  const handleOpenLaunchModal = () => {
    setLaunchModalOpen(true);
  };

  const handleCampaignCreated = (newCamp: Campaign) => {
    setCampaigns((prev) => [newCamp, ...prev]);
  };

  const handleOpenEditCampaign = (camp: Campaign) => {
    setCampaignToEdit(camp);
    setEditCampaignModalOpen(true);
  };

  const handleUpdateCampaign = (campaignId: string, updates: Partial<Campaign>) => {
    const updated = updateCampaign(campaignId, updates);
    if (updated) {
      setCampaigns((prev) => prev.map((c) => (c.id === campaignId ? updated : c)));
      if (selectedCampaign?.id === campaignId) {
        setSelectedCampaign(updated);
      }
    }
  };

  const handleDeleteCampaign = (campaignId: string) => {
    const updated = deleteCampaign(campaignId);
    setCampaigns(updated);
    if (selectedCampaign?.id === campaignId) {
      setSelectedCampaign(null);
    }
    if (campaignToEdit?.id === campaignId) {
      setCampaignToEdit(null);
      setEditCampaignModalOpen(false);
    }
  };

  const handleFillCampaign = (campaignId: string) => {
    const updated = fillCampaignBudget(campaignId);
    setCampaigns(updated);
  };

  const scrollToCampaigns = () => {
    const element = document.getElementById('campaigns');
    if (element) {
      const yOffset = -72;
      const y = element.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  const handleOpenInfo = (type: 'terms' | 'privacy' | 'contact') => {
    setInfoModalType(type);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#080D0A] text-[#F3F4F6] selection:bg-green-500 selection:text-black">
      {/* 1. NAVBAR */}
      <Navbar
        currentUser={currentUser}
        onOpenAuthModal={handleOpenAuth}
        onOpenDashboardModal={() => setDashboardOpen(true)}
        onSignOut={handleSignOut}
        onOpenGetStarted={() => handleOpenAuth('signup', 'brand')}
        onOpenLaunchModal={handleOpenLaunchModal}
      />

      {/* MAIN CONTENT */}
      <main className="flex-1">
        {/* 2. HERO SECTION */}
        <HeroSection
          onLaunchCampaign={handleOpenLaunchModal}
          onEarnWithVyral={scrollToCampaigns}
        />

        {/* 3. BROWSE CAMPAIGNS (ACTIVE & INACTIVE BOUNTIES) */}
        <BrowseCampaignsSection
          campaigns={campaigns}
          currentUser={currentUser}
          onSelectCampaign={(camp) => setSelectedCampaign(camp)}
          onOpenLaunchModal={handleOpenLaunchModal}
          onOpenEditCampaign={handleOpenEditCampaign}
        />

        {/* 4. HOW IT WORKS */}
        <HowItWorksSection />

        {/* 5. TWO-SIDED VALUE SECTION */}
        <TwoSidedSection
          onLaunchCampaign={handleOpenLaunchModal}
          onBecomeCreator={scrollToCampaigns}
        />

        {/* 6. FINAL CTA */}
        <FinalCtaSection onGetStarted={() => handleOpenAuth('signup', 'clipper')} />
      </main>

      {/* 7. FOOTER */}
      <Footer onOpenInfo={handleOpenInfo} />

      {/* MODALS */}
      {/* Auth Modal (Sign in / Sign Up for Brands, Creators, Clippers) */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onAuthSuccess={handleAuthSuccess}
        initialMode={authMode}
        initialRole={authRole}
      />

      {/* Account Dashboard Modal (My Campaigns, Edit/Remove, Clipper Submissions, Earnings) */}
      <UserDashboardModal
        isOpen={dashboardOpen}
        onClose={() => setDashboardOpen(false)}
        currentUser={currentUser}
        onSignOut={handleSignOut}
        onUserUpdated={(u) => setCurrentUser(u)}
        campaigns={campaigns}
        onOpenEditCampaign={handleOpenEditCampaign}
        onDeleteCampaign={handleDeleteCampaign}
        onOpenLaunchModal={handleOpenLaunchModal}
        onSelectCampaignForClip={(camp) => setSelectedCampaign(camp)}
      />

      {/* Edit Campaign Modal */}
      <EditCampaignModal
        isOpen={editCampaignModalOpen}
        onClose={() => setEditCampaignModalOpen(false)}
        campaign={campaignToEdit}
        onUpdateCampaign={handleUpdateCampaign}
        onDeleteCampaign={handleDeleteCampaign}
      />

      {/* Launch Campaign Modal */}
      <LaunchCampaignModal
        isOpen={launchModalOpen}
        onClose={() => setLaunchModalOpen(false)}
        onCampaignCreated={handleCampaignCreated}
        currentUser={currentUser}
      />

      {/* Campaign Details Modal (Bounty View & Clip Submission) */}
      <CampaignDetailsModal
        campaign={selectedCampaign}
        isOpen={Boolean(selectedCampaign)}
        onClose={() => setSelectedCampaign(null)}
        onFillCampaign={handleFillCampaign}
        currentUser={currentUser}
        onOpenEditCampaign={handleOpenEditCampaign}
        onDeleteCampaign={handleDeleteCampaign}
      />

      {/* Generic Info Modal */}
      <InfoModal
        type={infoModalType}
        onClose={() => setInfoModalType(null)}
      />
    </div>
  );
}
