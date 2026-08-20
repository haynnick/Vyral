import React, { useState, useEffect } from 'react';
import { X, CheckCircle2, ArrowRight, Sparkles, Building2, Video, ShieldCheck } from 'lucide-react';
import { VyralLogo } from './VyralLogo';

export type UserRoleType = 'brand' | 'creator' | 'general';

interface GetStartedModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialRole?: UserRoleType;
}

export const GetStartedModal: React.FC<GetStartedModalProps> = ({
  isOpen,
  onClose,
  initialRole = 'general',
}) => {
  const [role, setRole] = useState<'brand' | 'creator'>('brand');
  const [email, setEmail] = useState('');
  const [nameOrHandle, setNameOrHandle] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (initialRole === 'creator') {
      setRole('creator');
    } else {
      setRole('brand');
    }
    if (isOpen) {
      setSubmitted(false);
      setEmail('');
      setNameOrHandle('');
    }
  }, [initialRole, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    try {
      await fetch('/api/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: nameOrHandle || email.split('@')[0],
          email: email.trim().toLowerCase(),
          role: role === 'creator' ? 'creator' : 'brand',
          source: 'Modal Early Access Form',
        }),
      });
      setSubmitted(true);
    } catch (err) {
      console.error('Waitlist modal submission error:', err);
      setSubmitted(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      id="modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200"
      onClick={(e) => {
        if ((e.target as HTMLElement).id === 'modal-backdrop') {
          onClose();
        }
      }}
    >
      <div
        id="get-started-modal"
        className="relative w-full max-w-lg bg-[#0E1712] rounded-2xl p-6 sm:p-8 shadow-2xl border border-green-900/50 overflow-hidden text-white"
      >
        {/* Close Button */}
        <button
          id="close-modal-btn"
          onClick={onClose}
          className="absolute top-5 right-5 p-1.5 text-gray-400 hover:text-white hover:bg-white/10 rounded-full transition-colors"
          aria-label="Close dialog"
        >
          <X className="w-5 h-5" />
        </button>

        {!submitted ? (
          <div>
            <div className="flex items-center gap-3 mb-4">
              <VyralLogo size={32} textColor="#FFFFFF" />
            </div>

            <h3 className="text-2xl font-bold tracking-tight text-white mb-2">
              {role === 'brand' ? 'Launch Your Campaign' : 'Earn With Short-Form Views'}
            </h3>
            <p className="text-sm text-gray-300 mb-6 leading-relaxed">
              {role === 'brand'
                ? 'Scale your reach on TikTok and Instagram with performance-verified clippers and creators.'
                : 'Get paid based on verified view milestones for distributing approved brand content.'}
            </p>

            {/* Role Switcher */}
            <div className="grid grid-cols-2 gap-2 p-1 bg-[#14221A] rounded-xl mb-6 border border-green-900/40">
              <button
                type="button"
                id="select-brand-role-btn"
                onClick={() => setRole('brand')}
                className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-sm font-semibold transition-all ${
                  role === 'brand'
                    ? 'bg-green-500 text-black shadow-xs'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                <Building2 className={`w-4 h-4 ${role === 'brand' ? 'text-black' : 'text-green-400'}`} />
                <span>I'm a Brand</span>
              </button>
              <button
                type="button"
                id="select-creator-role-btn"
                onClick={() => setRole('creator')}
                className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-sm font-semibold transition-all ${
                  role === 'creator'
                    ? 'bg-green-500 text-black shadow-xs'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                <Video className={`w-4 h-4 ${role === 'creator' ? 'text-black' : 'text-green-400'}`} />
                <span>I'm a Creator</span>
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1.5">
                  {role === 'brand' ? 'Company or Brand Name' : 'Social Handle / Creator Name'}
                </label>
                <input
                  id="user-name-input"
                  type="text"
                  required
                  placeholder={role === 'brand' ? 'e.g. Acme Studio' : 'e.g. @alex_clips'}
                  value={nameOrHandle}
                  onChange={(e) => setNameOrHandle(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-[#142018] border border-green-900/50 text-sm text-white placeholder-gray-500 focus:outline-hidden focus:ring-2 focus:ring-green-400 focus:border-transparent transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1.5">
                  Work / Contact Email
                </label>
                <input
                  id="user-email-input"
                  type="email"
                  required
                  placeholder="you@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-[#142018] border border-green-900/50 text-sm text-white placeholder-gray-500 focus:outline-hidden focus:ring-2 focus:ring-green-400 focus:border-transparent transition-all"
                />
              </div>

              <div className="pt-2">
                <button
                  id="submit-early-access-btn"
                  type="submit"
                  disabled={loading}
                  className="w-full flex items-center justify-center gap-2 py-3.5 px-6 rounded-full bg-green-500 hover:bg-green-400 text-black font-bold text-sm transition-all shadow-md shadow-green-500/20 hover:shadow-lg disabled:opacity-60"
                >
                  {loading ? (
                    <div className="w-5 h-5 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                  ) : (
                    <>
                      <span>{role === 'brand' ? 'Request Brand Access' : 'Join Creator Waitlist'}</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>

              <div className="flex items-center justify-center gap-1.5 pt-1 text-xs text-gray-400">
                <ShieldCheck className="w-3.5 h-3.5 text-green-400" />
                <span>Verified view-based distribution. No spam, ever.</span>
              </div>
            </form>
          </div>
        ) : (
          <div className="text-center py-6">
            <div className="w-14 h-14 bg-green-950 text-green-400 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-green-500/40">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-2">You're on the list!</h3>
            <p className="text-sm text-gray-300 max-w-sm mx-auto mb-6 leading-relaxed">
              Thank you for your interest in Vyral. Our team will reach out to{' '}
              <span className="font-semibold text-white">{email}</span> with your early access invite and campaign setup details.
            </p>
            <button
              id="success-dismiss-btn"
              onClick={onClose}
              className="py-2.5 px-6 rounded-full bg-green-500 hover:bg-green-400 text-black text-sm font-bold transition-all"
            >
              Done
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
