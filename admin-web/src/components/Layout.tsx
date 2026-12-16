import React from 'react';
import {
  BarChart3,
  Calendar,
  CreditCard,
  HeartHandshake,
  Languages,
  LayoutDashboard,
  LogOut,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAdmin } from '../context/AdminContext';
import { AdminTab } from '../types/admin';

const NAV_ITEMS: { key: AdminTab; icon: React.ReactNode }[] = [
  { key: 'dashboard', icon: <LayoutDashboard size={17} /> },
  { key: 'members', icon: <Users size={17} /> },
  { key: 'subscriptions', icon: <CreditCard size={17} /> },
  { key: 'donations', icon: <HeartHandshake size={17} /> },
  { key: 'welfare', icon: <ShieldCheck size={17} /> },
  { key: 'events', icon: <Calendar size={17} /> },
  { key: 'reports', icon: <BarChart3 size={17} /> },
  { key: 'assistant', icon: <Sparkles size={17} /> },
];

export const Layout: React.FC<{
  activeTab: AdminTab;
  onSelectTab: (tab: AdminTab) => void;
  children: React.ReactNode;
}> = ({ activeTab, onSelectTab, children }) => {
  const { t } = useTranslation();
  const {
    adminName,
    isLiveBackend,
    language,
    syncing,
    mutationError,
    clearMutationError,
    refreshLive,
    toggleLanguage,
    signOut,
  } = useAdmin();

  const displayAdminName =
    isLiveBackend || adminName !== 'Haji Abdul Rahman'
      ? adminName
      : t('brand.adminDisplayName');

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand-box" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <img
            src="/icon.png"
            alt="EMAN NALAM Crest"
            style={{
              width: 38,
              height: 38,
              borderRadius: 10,
              border: '1.5px solid var(--gold-500)',
              objectFit: 'cover',
              flexShrink: 0,
            }}
          />
          <div>
            <h2 className="brand-title">{t('brand.title')} • {t('brand.tamilName')}</h2>
            <p className="brand-sub">{t('brand.subtitle')}</p>
          </div>
        </div>

        <nav className="nav-list">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.key}
              className={`nav-btn ${activeTab === item.key ? 'active' : ''}`}
              onClick={() => onSelectTab(item.key)}
            >
              {item.icon}
              <span>{t(`nav.${item.key}`)}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-profile">
          <div className="sidebar-greeting">{t('brand.greeting')}</div>
          <div className="sidebar-name">{displayAdminName}</div>
          <div className="sidebar-role">{t('brand.roleBadge')}</div>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--emerald-700)' }}>
              {t('brand.greeting')}, {displayAdminName}
            </div>
            <h1>{t(`nav.${activeTab}`)}</h1>
            <p>{t('brand.roleBadge')}</p>
          </div>

          <div className="topbar-actions">
            <span className={`proto-pill ${isLiveBackend ? 'live-pill' : ''}`}>
              {isLiveBackend ? t('brand.liveBadge') : t('brand.protoBadge')}
            </span>
            {isLiveBackend ? (
              <button
                className="btn"
                onClick={() => {
                  void refreshLive();
                }}
                disabled={syncing}
              >
                {syncing ? (
                  <span className="spinner-sm" aria-hidden="true" />
                ) : (
                  <RefreshCw size={14} />
                )}
                <span>{syncing ? t('common.loading') : t('common.retry')}</span>
              </button>
            ) : null}
            <button className="btn" onClick={toggleLanguage}>
              <Languages size={15} />
              <span>{language === 'en' ? 'தமிழ்' : 'English'}</span>
            </button>
            <button className="btn btn-gold" onClick={signOut}>
              <LogOut size={15} />
              <span>{t('common.signOut')}</span>
            </button>
          </div>
        </header>

        <main className="page-content">
          {mutationError ? (
            <div
              role="alert"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
                marginBottom: 14,
                padding: '10px 14px',
                borderRadius: 10,
                border: '1px solid #fecaca',
                background: '#fef2f2',
                color: '#991b1b',
                fontSize: 13,
                fontWeight: 600,
              }}
            >
              <span>{mutationError}</span>
              <button
                className="btn"
                style={{ padding: '4px 10px', fontSize: 12 }}
                onClick={clearMutationError}
              >
                Dismiss
              </button>
            </div>
          ) : null}
          {children}
        </main>
      </div>
    </div>
  );
};
