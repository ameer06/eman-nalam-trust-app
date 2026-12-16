import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAdmin } from '../context/AdminContext';

export const LoginPage: React.FC = () => {
  const { t } = useTranslation();
  const { signInPrototype, signInLive } = useAdmin();
  const [email, setEmail] = useState('admin@emaniyamottukal.org');
  const [password, setPassword] = useState('');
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
        <p style={{ margin: 0, fontSize: 12, fontWeight: 700, color: 'var(--gold-600)' }}>
          EMANIYA MOTTUKAL TRUST
        </p>
        <h1 style={{ margin: '6px 0 4px', fontSize: 22 }}>
          {t('brand.title')} • ஈமான் நலம்
        </h1>
        <p style={{ margin: '0 0 20px', fontSize: 13, color: 'var(--slate-500)' }}>
          {t('auth.subtitle')}
        </p>

        <form onSubmit={handleLiveSubmit} className="form-grid">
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
            <input
              className="input"
              style={{ width: '100%', marginTop: 4 }}
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </label>

          <button className="btn btn-primary" type="submit" disabled={loading} style={{ justifyContent: 'center', padding: 11 }}>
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

        <div style={{ margin: '18px 0', textAlign: 'center', fontSize: 12, color: 'var(--slate-500)' }}>
          — OR —
        </div>

        <button
          className="btn btn-gold"
          onClick={signInPrototype}
          style={{ width: '100%', justifyContent: 'center', padding: 11 }}
        >
          {t('auth.signInProto')}
        </button>
      </div>
    </div>
  );
};
