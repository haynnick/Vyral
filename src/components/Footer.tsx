import React from 'react';
import { VyralLogo } from './VyralLogo';

interface FooterProps {
  onOpenInfo: (type: 'terms' | 'privacy' | 'contact') => void;
}

export const Footer: React.FC<FooterProps> = ({ onOpenInfo }) => {
  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      const yOffset = -72;
      const y = element.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  return (
    <footer id="main-footer" className="bg-[#060A08] border-t border-green-950/60 py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          {/* Brand Logo */}
          <div className="flex items-center">
            <VyralLogo size={28} textColor="#FFFFFF" />
          </div>

          {/* Navigation Links */}
          <nav className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs sm:text-sm font-medium text-gray-400">
            <button
              type="button"
              id="footer-link-how-it-works"
              onClick={() => scrollToSection('how-it-works')}
              className="hover:text-green-400 transition-colors"
            >
              How It Works
            </button>
            <button
              type="button"
              id="footer-link-brands"
              onClick={() => scrollToSection('for-brands')}
              className="hover:text-green-400 transition-colors"
            >
              For Brands
            </button>
            <button
              type="button"
              id="footer-link-creators"
              onClick={() => scrollToSection('for-creators')}
              className="hover:text-green-400 transition-colors"
            >
              For Creators
            </button>
            <button
              type="button"
              id="footer-link-contact"
              onClick={() => onOpenInfo('contact')}
              className="hover:text-green-400 transition-colors"
            >
              Contact
            </button>
            <button
              type="button"
              id="footer-link-terms"
              onClick={() => onOpenInfo('terms')}
              className="hover:text-green-400 transition-colors"
            >
              Terms
            </button>
            <button
              type="button"
              id="footer-link-privacy"
              onClick={() => onOpenInfo('privacy')}
              className="hover:text-green-400 transition-colors"
            >
              Privacy
            </button>
          </nav>

          {/* Copyright */}
          <div className="text-xs text-gray-500 text-center md:text-right">
            © 2026 Vyral. All rights reserved.
          </div>
        </div>
      </div>
    </footer>
  );
};
