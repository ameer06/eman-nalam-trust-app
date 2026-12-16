import React from 'react';
import { useTranslation } from 'react-i18next';
import { ViewState } from '../types/admin';

export const StateContainer: React.FC<{
  state: ViewState;
  onRetry?: () => void;
  children: React.ReactNode;
}> = ({ state, onRetry, children }) => {
  const { t } = useTranslation();

  if (state === 'loading') {
    return (
      <div>
        <div className="state-box">
          <div className="spinner" aria-hidden="true" />
          <div style={{ fontWeight: 600, color: 'var(--slate-700)' }}>
            {t('common.loading')}
          </div>
          <div className="skeleton-grid">
            <div className="skeleton-card" />
            <div className="skeleton-card" />
            <div className="skeleton-card" />
          </div>
          <div className="skeleton-line" style={{ width: '82%' }} />
          <div className="skeleton-line" style={{ width: '64%' }} />
        </div>
      </div>
    );
  }
  if (state === 'empty') {
    return <div className="state-box">{t('common.empty')}</div>;
  }
  if (state === 'error') {
    return (
      <div className="state-box">
        <p>{t('common.error')}</p>
        {onRetry ? (
          <button className="btn btn-primary" onClick={onRetry}>
            {t('common.retry')}
          </button>
        ) : null}
      </div>
    );
  }
  return <>{children}</>;
};

export const StateSwitch: React.FC<{
  value: ViewState;
  onChange: (next: ViewState) => void;
}> = ({ value, onChange }) => {
  const { t } = useTranslation();
  return (
    <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
      <span style={{ fontSize: 12, color: 'var(--slate-500)' }}>
        {t('common.previewState')}:
      </span>
      {(['ready', 'loading', 'empty', 'error'] as ViewState[]).map((st) => (
        <button
          key={st}
          onClick={() => onChange(st)}
          className={`btn ${value === st ? 'btn-primary' : ''}`}
          style={{ padding: '4px 10px', fontSize: 12 }}
        >
          {st}
        </button>
      ))}
    </div>
  );
};
