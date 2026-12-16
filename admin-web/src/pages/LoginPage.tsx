import React, { useState } from 'react';
import { Eye, EyeOff, Languages, ShieldCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAdmin } from '../context/AdminContext';

export const LoginPage: React.FC = () => {
  const { t } = useTranslation();
  const { language, toggleLanguage, signInPrototype, signInLive } = useAdmin();
  const [mode, setMode] = useState<'PROTO' | 'LIVE'>('PROTO');
  const [email, setEmail] = useState('admin@emaniyamottukal.org');
  const [password, setPassword] = useState('demo1234');
  const [hidePassword, setHidePassword] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleLiveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await signInLive(email, password);
    } catch {
      setError(t('auth.error'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <div className="auth-hero">
          <svg
            className="auth-hero-ornament"
            width="160"
            height="120"
            viewBox="0 0 150 110"
            aria-hidden="true"
          >
            <path
              d="M35 110 V52 C35 28 75 10 75 10 C75 10 115 28 115 52 V110"
              stroke="rgba(239, 224, 185, 0.22)"
              strokeWidth="1.6"
              fill="none"
            />
            <circle
              cx="118"
              cy="28"
              r="18"
              stroke="rgba(239, 224, 185, 0.22)"
              strokeWidth="1.5"
              fill="none"
            />
          </svg>

          <div className="auth-hero-top">
            <span className="auth-status-chip">
              <span
                className={`auth-status-dot ${mode === 'LIVE' ? 'live' : ''}`}
              />
              {mode === 'LIVE' ? t('auth.modeLive') : t('auth.modeProto')}
            </span>

            <button
              type="button"
              className="auth-lang-btn"
              onClick={toggleLanguage}
            >
              <Languages size={13} />
              <span>{language === 'en' ? 'தமிழ்' : 'English'}</span>
            </button>
          </div>

          <div className="auth-hero-brand">
            <img
              src="/icon.png"
              alt="EMAN NALAM Crest"
              className="auth-crest"
            />
            <div>
              <p className="auth-greeting">{t('brand.greeting')}</p>
              <h1 className="auth-hero-title">
                {t('brand.title')} • {t('brand.tamilName')}
              </h1>
              <p className="auth-hero-sub">{t('brand.subtitle')}</p>
            </div>
          </div>
        </div>

        <div className="auth-body">
          <div className="auth-mode-switch" role="tablist">
            <button
              type="button"
              className={`auth-mode-btn ${mode === 'PROTO' ? 'active' : ''}`}
              onClick={() => {
                setMode('PROTO');
                setError(null);
              }}
            >
              {t('auth.modeProto')}
            </button>
            <button
              type="button"
              className={`auth-mode-btn ${mode === 'LIVE' ? 'active' : ''}`}
              onClick={() => {
                setMode('LIVE');
                setError(null);
              }}
            >
              {t('auth.modeLive')}
            </button>
          </div>

          <div className="auth-identity-card">
            <div className="auth-avatar">HA</div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div
                style={{
                  fontSize: 10,
                  fontWeight: 800,
                  letterSpacing: 0.6,
                  color: 'var(--gold-600)',
                }}
              >
                {t('auth.protoCardLabel')}
              </div>
              <div
                style={{
                  fontSize: 15,
                  fontWeight: 800,
                  color: 'var(--slate-900)',
                  marginTop: 2,
                }}
              >
                {t('brand.adminDisplayName')}
              </div>
              <div style={{ fontSize: 12, color: 'var(--slate-500)', marginTop: 1 }}>
                {t('brand.roleBadge')} • {t('brand.adminCity')}
              </div>
            </div>
            <ShieldCheck size={20} color="var(--emerald-700)" />
          </div>

          {mode === 'PROTO' ? (
            <div>
              <p
                style={{
                  margin: '0 0 14px',
                  fontSize: 12.5,
                  lineHeight: 1.5,
                  color: 'var(--slate-500)',
                }}
              >
                {t('auth.protoHint')}
              </p>

              <button
                type="button"
                className="btn btn-primary"
                onClick={signInPrototype}
                style={{
                  width: '100%',
                  justifyContent: 'center',
                  padding: '12px 14px',
                  fontSize: 14,
                }}
              >
                {t('auth.signInProto')}
              </button>
            </div>
          ) : (
            <form onSubmit={handleLiveSubmit} className="form-grid" style={{ marginTop: 0 }}>
              {error ? (
                <div className="badge badge-danger" style={{ borderRadius: 8, padding: 10 }}>
                  {error}
                </div>
              ) : null}

              <label style={{ fontSize: 12, fontWeight: 600 }}>
                {t('auth.email')}
                <input
                  className="input"
                  style={{ width: '100%', marginTop: 4 }}
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </label>

              <label style={{ fontSize: 12, fontWeight: 600 }}>
                {t('auth.password')}
                <div className="auth-password-wrap">
                  <input
                    className="input"
                    style={{ width: '100%', paddingRight: 38 }}
                    type={hidePassword ? 'password' : 'text'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                  />
                  <button
                    type="button"
                    className="auth-eye-btn"
                    onClick={() => setHidePassword((prev) => !prev)}
                    aria-label={hidePassword ? 'Show password' : 'Hide password'}
                  >
                    {hidePassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </label>

              <button
                className="btn btn-primary"
                type="submit"
                disabled={loading}
                style={{ justifyContent: 'center', padding: 12, fontSize: 14 }}
              >
                {loading ? (
                  <>
                    <span className="spinner-sm spinner-light" aria-hidden="true" />
                    <span>{t('common.loading')}</span>
                  </>
                ) : (
                  t('auth.signInLive')
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
