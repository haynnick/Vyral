import React, { useState, useEffect } from 'react';
import { Menu, X, ArrowRight } from 'lucide-react';
import { VyralLogo } from './VyralLogo';

interface NavbarProps {
  onOpenGetStarted: (role?: 'brand' | 'creator' | 'general') => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenGetStarted }) => {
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
        <nav className="hidden md:flex items-center space-x-8 text-sm font-medium text-gray-300">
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
            For Creators
          </button>

          <button
            type="button"
            id="nav-btn-get-started"
            onClick={() => onOpenGetStarted('general')}
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-green-500 hover:bg-green-400 text-black text-sm font-bold transition-all shadow-md shadow-green-500/20 hover:shadow-green-500/30 hover:scale-105 active:scale-100 cursor-pointer"
          >
            <span>Get Started</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </nav>

        {/* Mobile Hamburger Toggle */}
        <div className="flex md:hidden items-center gap-2">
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
              For Creators
            </button>
          </div>

          <div className="pt-2">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenGetStarted('general');
              }}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-full bg-green-500 text-black font-bold text-sm shadow-md hover:bg-green-400 transition-colors cursor-pointer"
            >
              <span>Get Started</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
