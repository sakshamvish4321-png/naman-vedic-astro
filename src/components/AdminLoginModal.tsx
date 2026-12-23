import React, { useEffect, useState } from 'react';
import { Eye, EyeOff, Lock, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { apiFetch } from '../lib/api';

export const AdminLoginModal: React.FC = () => {
  const { showAdminModal, setShowAdminModal, setIsAdmin, t } = useApp();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [needsSetup, setNeedsSetup] = useState(false);

  useEffect(() => {
    if (!showAdminModal) return;
    setError('');
    setPassword('');
    apiFetch<{ loggedIn: boolean; needsInitialSetup: boolean }>('/api/admin/status')
      .then((res) => {
        if (res.loggedIn) {
          setIsAdmin(true);
          setShowAdminModal(false);
          navigate('/admin');
        } else {
          setNeedsSetup(res.needsInitialSetup);
        }
      })
      .catch(() => {});
  }, [showAdminModal, navigate, setIsAdmin, setShowAdminModal]);

  if (!showAdminModal) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!password) {
      setError(t('errRequired'));
      return;
    }
    setLoading(true);
    try {
      const endpoint = needsSetup ? '/api/admin/setup' : '/api/admin/login';
      await apiFetch(endpoint, {
        method: 'POST',
        body: JSON.stringify({ password }),
      });
      setIsAdmin(true);
      setShowAdminModal(false);
      navigate('/admin');
    } catch (err) {
      setError(err instanceof Error ? err.message : t('errWrongPassword'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-[#1B1B3A]/55 backdrop-blur-sm animate-fade-in">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-modal-title"
        className="w-full max-w-sm rounded-2xl bg-white border border-[rgba(255,179,0,0.45)] shadow-2xl p-6 relative"
      >
        <button
          type="button"
          onClick={() => setShowAdminModal(false)}
          aria-label={t('navClose')}
          className="absolute top-3.5 right-3.5 w-9 h-9 rounded-full flex items-center justify-center text-[#6F6F8C] hover:bg-[#FFF8EC]"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="w-11 h-11 rounded-xl bg-[#FFF3D6] text-[#E67E00] flex items-center justify-center mb-4">
          <Lock className="w-5 h-5" />
        </div>

        <h2 id="admin-modal-title" className="font-display text-2xl font-bold text-[#1B1B3A]">
          {needsSetup ? t('adminSetupTitle') : t('adminModalTitle')}
        </h2>
        {needsSetup && (
          <p className="mt-1.5 text-xs text-[#6F6F8C] leading-relaxed">
            No environment ADMIN_PASSWORD is set yet. Choose a strong password (12+ characters) to claim admin access securely.
          </p>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="admin-pwd-input" className="block text-xs font-medium text-[#4A4A6A] mb-1.5">
              {t('adminPasswordLabel')}
            </label>
            <div className="relative">
              <input
                id="admin-pwd-input"
                type={showPwd ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={needsSetup ? 'new-password' : 'current-password'}
                placeholder={needsSetup ? 'Minimum 12 characters' : '••••••••••••'}
                className="w-full h-11 pl-3.5 pr-16 rounded-xl border border-[rgba(255,179,0,0.45)] text-sm text-[#1B1B3A] focus:border-[#FF9800] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPwd((v) => !v)}
                className="absolute right-2 top-1/2 -translate-y-1/2 px-2 py-1 text-xs font-medium text-[#6F6F8C] hover:text-[#1B1B3A] flex items-center gap-1"
              >
                {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {error && (
            <p role="alert" className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full h-11 rounded-xl bg-gradient-to-r from-[#FF9800] to-[#FFB300] text-[#1B1B3A] font-semibold text-sm shadow-sm hover:opacity-95 disabled:opacity-60 transition cursor-pointer"
          >
            {loading ? t('loading') : needsSetup ? t('save') : t('login')}
          </button>
        </form>
      </div>
    </div>
  );
};
