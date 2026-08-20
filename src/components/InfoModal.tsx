import React from 'react';
import { X, Mail, Shield, FileText } from 'lucide-react';
import { VyralLogo } from './VyralLogo';

export type InfoModalType = 'terms' | 'privacy' | 'contact' | null;

interface InfoModalProps {
  type: InfoModalType;
  onClose: () => void;
}

export const InfoModal: React.FC<InfoModalProps> = ({ type, onClose }) => {
  if (!type) return null;

  return (
    <div
      id="info-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200"
      onClick={(e) => {
        if ((e.target as HTMLElement).id === 'info-modal-backdrop') {
          onClose();
        }
      }}
    >
      <div
        id="info-modal-card"
        className="relative w-full max-w-lg bg-[#0E1712] rounded-2xl p-6 sm:p-8 shadow-2xl border border-green-900/50 max-h-[85vh] overflow-y-auto text-white"
      >
        <button
          id="close-info-modal-btn"
          onClick={onClose}
          className="absolute top-5 right-5 p-1.5 text-gray-400 hover:text-white hover:bg-white/10 rounded-full transition-colors"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-5">
          <VyralLogo size={28} textColor="#FFFFFF" />
        </div>

        {type === 'contact' && (
          <div>
            <div className="flex items-center gap-2 text-xl font-bold text-white mb-2">
              <Mail className="w-5 h-5 text-green-400" />
              <h4>Get in Touch</h4>
            </div>
            <p className="text-sm text-gray-300 mb-6 leading-relaxed">
              Have questions about launching a campaign on Vyral or joining as a partner clipper network?
            </p>
            <div className="p-4 bg-[#142018] border border-green-900/40 rounded-xl space-y-3">
              <div>
                <span className="text-xs uppercase font-semibold text-gray-400">Direct Inquiries</span>
                <p className="text-sm font-medium text-white mt-0.5">hello@vyral.app</p>
              </div>
              <div>
                <span className="text-xs uppercase font-semibold text-gray-400">Brand Partnerships</span>
                <p className="text-sm font-medium text-white mt-0.5">brands@vyral.app</p>
              </div>
              <div>
                <span className="text-xs uppercase font-semibold text-gray-400">Creator Community</span>
                <p className="text-sm font-medium text-white mt-0.5">creators@vyral.app</p>
              </div>
            </div>
          </div>
        )}

        {type === 'terms' && (
          <div>
            <div className="flex items-center gap-2 text-xl font-bold text-white mb-3">
              <FileText className="w-5 h-5 text-green-400" />
              <h4>Terms of Service</h4>
            </div>
            <div className="text-xs text-gray-300 space-y-3 leading-relaxed">
              <p>
                <strong className="text-white">1. Performance-Based Campaigns:</strong> Campaigns hosted on Vyral are evaluated on verified, organic view counts across eligible social platforms (TikTok and Instagram Reels).
              </p>
              <p>
                <strong className="text-white">2. Approved Content Usage:</strong> Creators must use brand-provided or approved assets in compliance with brand guidelines and applicable platform community rules.
              </p>
              <p>
                <strong className="text-white">3. Payout Eligibility:</strong> Payouts are computed strictly based on verified genuine human views. Automated, artificial, or fraudulent traffic is disqualified.
              </p>
              <p>
                <strong className="text-white">4. Platform Rights:</strong> Vyral serves as an infrastructure platform facilitating relationships between brand advertisers and independent creators.
              </p>
            </div>
          </div>
        )}

        {type === 'privacy' && (
          <div>
            <div className="flex items-center gap-2 text-xl font-bold text-white mb-3">
              <Shield className="w-5 h-5 text-green-400" />
              <h4>Privacy Policy</h4>
            </div>
            <div className="text-xs text-gray-300 space-y-3 leading-relaxed">
              <p>
                Vyral respects your privacy. We collect minimal information required to facilitate campaign coordination, verified view auditing, and creator distribution rewards.
              </p>
              <p>
                We do not sell personal data to third parties. Performance metrics are read securely via authorized platform metrics for audit and distribution verification.
              </p>
              <p>
                For questions regarding data retention or data deletion requests, contact privacy@vyral.app.
              </p>
            </div>
          </div>
        )}

        <div className="mt-6 pt-4 border-t border-white/5 flex justify-end">
          <button
            onClick={onClose}
            className="py-2 px-5 bg-green-500 hover:bg-green-400 text-black text-xs font-bold rounded-lg transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
