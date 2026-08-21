import React, { useState, useEffect } from 'react';
import { Menu, X, ArrowRight, User, LogIn, Scissors, Building2, Video, Sparkles, LayoutDashboard } from 'lucide-react';
import { VyralLogo } from './VyralLogo';
import { UserProfile, UserRole } from '../types';

interface NavbarProps {
  onOpenGetStarted: (role?: 'brand' | 'creator' | 'general') => void;
  onOpenLaunchModal?: () => void;
  currentUser?: UserProfile | null;
  onOpenAuthModal?: (mode?: 'signin' | 'signup', role?: UserRole) => void;
  onOpenDashboardModal?: () => void;
  onSignOut?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenGetStarted,
  onOpenLaunchModal,
  currentUser,
  onOpenAuthModal,
  onOpenDashboardModal,
  onSignOut,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const element = document.getElementById(id);
    if (element) {
      const yOffset = -72;
      const y = element.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  const getRoleIcon = () => {
    if (!currentUser) return null;
    switch (currentUser.role) {
      case 'clipper':
        return <Scissors className="w-3 h-3 text-green-400" />;
      case 'brand':
        return <Building2 className="w-3 h-3 text-emerald-400" />;
      case 'creator':
        return <Video className="w-3 h-3 text-cyan-400" />;
      default:
        return <User className="w-3 h-3 text-gray-300" />;
    }
  };

  return (
    <header
      id="main-navbar"
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-200 ${
        scrolled
          ? 'bg-[#080D0A]/90 backdrop-blur-md border-b border-green-950/60 shadow-lg shadow-black/40 py-3'
          : 'bg-[#080D0A]/70 backdrop-blur-xs border-b border-white/5 py-3.5 sm:py-4'
      }`}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 flex items-center justify-between">
        {/* Left: Vyral Logo + Wordmark */}
        <a
          href="#"
          className="flex items-center gap-2.5 focus:outline-hidden rounded-lg group"
          aria-label="Vyral Home"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        >
          <VyralLogo size={32} textColor="#FFFFFF" />
        </a>

        {/* Right: Desktop Navigation */}
        <nav className="hidden md:flex items-center space-x-6 text-sm font-medium text-gray-300">
          <button
            type="button"
            id="nav-link-campaigns"
            onClick={() => scrollToSection('campaigns')}
            className="hover:text-green-400 transition-colors flex items-center gap-1.5 font-semibold text-green-300"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
            <span>Browse Campaigns</span>
          </button>
          <button
            type="button"
            id="nav-link-how-it-works"
            onClick={() => scrollToSection('how-it-works')}
            className="hover:text-green-400 transition-colors"
          >
            How It Works
          </button>
          <button
            type="button"
            id="nav-link-brands"
            onClick={() => scrollToSection('for-brands')}
            className="hover:text-green-400 transition-colors"
          >
            For Brands
          </button>
          <button
            type="button"
            id="nav-link-creators"
            onClick={() => scrollToSection('for-creators')}
            className="hover:text-green-400 transition-colors"
          >
            For Clippers
          </button>

          <button
            type="button"
            id="nav-btn-launch-campaign"
            onClick={onOpenLaunchModal || (() => onOpenGetStarted('brand'))}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition-all border border-white/15 cursor-pointer"
          >
            <span>+ Launch Campaign</span>
          </button>

          {/* User Account Controls */}
          {currentUser ? (
            <button
              type="button"
              id="nav-user-account-btn"
              onClick={onOpenDashboardModal}
              className="inline-flex items-center gap-2 pl-2 pr-3 py-1 rounded-full bg-green-950/80 hover:bg-green-900/80 border border-green-500/40 text-white text-xs font-bold transition-all shadow-md shadow-green-500/10 cursor-pointer"
            >
              <div className="w-6 h-6 rounded-full bg-green-500 text-black flex items-center justify-center text-xs font-black">
                {currentUser.name.charAt(0).toUpperCase()}
              </div>
              <span className="max-w-[100px] truncate">{currentUser.name}</span>
              <span className="px-1.5 py-0.5 rounded bg-black/40 text-[10px] text-green-300 uppercase tracking-wider flex items-center gap-1">
                {getRoleIcon()}
                <span>{currentUser.role}</span>
              </span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                id="nav-signin-btn"
                onClick={() => onOpenAuthModal && onOpenAuthModal('signin')}
                className="px-3.5 py-1.5 text-xs font-semibold text-gray-300 hover:text-white transition-colors cursor-pointer"
              >
                Sign In
              </button>

              <button
                type="button"
                id="nav-btn-get-started"
                onClick={() => onOpenAuthModal ? onOpenAuthModal('signup', 'clipper') : onOpenGetStarted('general')}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-green-500 hover:bg-green-400 text-black text-xs font-bold transition-all shadow-md shadow-green-500/20 hover:shadow-green-500/30 hover:scale-105 active:scale-100 cursor-pointer"
              >
                <span>Create Account</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          )}
        </nav>

        {/* Mobile Controls */}
        <div className="flex md:hidden items-center gap-2">
          {currentUser && (
            <button
              type="button"
              onClick={onOpenDashboardModal}
              className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-green-950 border border-green-500/30 text-green-300 text-xs font-bold"
            >
              <span className="w-5 h-5 rounded-full bg-green-500 text-black flex items-center justify-center text-[10px] font-black">
                {currentUser.name.charAt(0).toUpperCase()}
              </span>
              <span className="capitalize">{currentUser.role}</span>
            </button>
          )}

          <button
            type="button"
            id="mobile-menu-toggle-btn"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-gray-300 hover:text-white rounded-lg hover:bg-white/10 transition-colors"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Collapsed Menu */}
      {mobileMenuOpen && (
        <div
          id="mobile-nav-drawer"
          className="md:hidden bg-[#0D1510] border-b border-green-950 px-5 pt-3 pb-6 space-y-4 shadow-2xl animate-in slide-in-from-top-2 duration-150"
        >
          <div className="flex flex-col space-y-3 pt-1">
            {currentUser && (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  if (onOpenDashboardModal) onOpenDashboardModal();
                }}
                className="text-left text-sm font-bold text-green-400 py-2 border-b border-white/10 flex items-center justify-between"
              >
                <div className="flex items-center gap-2">
                  <LayoutDashboard className="w-4 h-4" />
                  <span>My Account & {currentUser.role === 'clipper' ? 'Clips' : 'Campaigns'}</span>
                </div>
                <span className="text-xs text-gray-400">({currentUser.name})</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => scrollToSection('campaigns')}
              className="text-left text-base font-semibold text-green-400 py-2 border-b border-white/5 flex items-center gap-2"
            >
              <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
              <span>Browse Campaigns</span>
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('how-it-works')}
              className="text-left text-base font-medium text-gray-200 py-2 border-b border-white/5 hover:text-green-400"
            >
              How It Works
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('for-brands')}
              className="text-left text-base font-medium text-gray-200 py-2 border-b border-white/5 hover:text-green-400"
            >
              For Brands
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('for-creators')}
              className="text-left text-base font-medium text-gray-200 py-2 border-b border-white/5 hover:text-green-400"
            >
              For Clippers & Editors
            </button>
          </div>

          <div className="pt-2 space-y-2">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                if (onOpenLaunchModal) onOpenLaunchModal();
              }}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-full bg-white/10 text-white font-bold text-xs border border-white/15 cursor-pointer"
            >
              <span>+ Launch a Campaign</span>
            </button>

            {currentUser ? (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  if (onSignOut) onSignOut();
                }}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-full bg-red-500/15 text-red-300 font-bold text-xs border border-red-500/30 cursor-pointer"
              >
                <span>Sign Out ({currentUser.email})</span>
              </button>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    if (onOpenAuthModal) onOpenAuthModal('signin');
                  }}
                  className="w-full py-2.5 px-3 rounded-full bg-white/5 text-gray-300 font-bold text-xs border border-white/10 text-center"
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    if (onOpenAuthModal) onOpenAuthModal('signup', 'clipper');
                  }}
                  className="w-full py-2.5 px-3 rounded-full bg-green-500 text-black font-bold text-xs text-center"
                >
                  Sign Up
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
