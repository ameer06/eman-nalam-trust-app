import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { DashboardCharts } from '../charts/DashboardCharts';
import { StateContainer, StateSwitch } from '../components/StateViews';
import { useAdmin } from '../context/AdminContext';
import { RECENT_ACTIVITIES, VOLUNTEER_SUMMARY } from '../data/mockAdminData';
import { ViewState } from '../types/admin';

export const DashboardPage: React.FC = () => {
  const { t } = useTranslation();
  const {
    language,
    members,
    funds,
    donations,
    welfare,
    subscriptions,
    events,
    verifyMember,
    updateWelfareStatus,
  } = useAdmin();
  const [viewState, setViewState] = useState<ViewState>('ready');

  const stats = useMemo(() => {
    const totalDonations = funds.reduce((s, f) => s + f.raisedInr, 0);
    const pendingWelfare = welfare.filter(
      (w) => w.status === 'PENDING' || w.status === 'UNDER_REVIEW'
    ).length;
    const paidSubs = subscriptions.filter((s) => s.status === 'PAID').length;
    const collectionPct =
      subscriptions.length > 0
        ? Math.round((paidSubs / subscriptions.length) * 100)
        : 0;
    return {
      totalDonations,
      pendingWelfare,
      paidSubs,
      collectionPct,
      upcomingEvents: events.length,
    };
  }, [funds, welfare, subscriptions, events]);

  const pendingMembers = members.filter((m) => m.status === 'PENDING');
  const pendingWelfareList = welfare.filter(
    (w) => w.status === 'PENDING' || w.status === 'UNDER_REVIEW'
  );

  return (
    <div>
      <div className="section-header">
        <span />
        <StateSwitch value={viewState} onChange={setViewState} />
      </div>

      <StateContainer state={viewState} onRetry={() => setViewState('ready')}>
        {/* 6 Core Admin KPIs */}
        <div className="kpi-grid">
          <div className="card">
            <div className="kpi-label">{t('dashboard.kpiMembers')}</div>
            <div className="kpi-value">{members.length}</div>
            <div className="kpi-sub">
              {members.filter((m) => m.status === 'VERIFIED').length}{' '}
              {t('common.verified')}
            </div>
          </div>

          <div className="card">
            <div className="kpi-label">{t('dashboard.kpiSubscriptions')}</div>
            <div className="kpi-value">
              {stats.paidSubs} / {subscriptions.length}
            </div>
            <div className="kpi-sub">{stats.collectionPct}% collected</div>
          </div>

          <div className="card">
            <div className="kpi-label">{t('dashboard.kpiDonations')}</div>
            <div className="kpi-value">
              ₹{stats.totalDonations.toLocaleString('en-IN')}
            </div>
            <div className="kpi-sub">{donations.length} recent receipts</div>
          </div>

          <div className="card">
            <div className="kpi-label">{t('dashboard.kpiPendingWelfare')}</div>
            <div className="kpi-value" style={{ color: 'var(--gold-600)' }}>
              {stats.pendingWelfare}
            </div>
            <div className="kpi-sub">Awaiting review/approval</div>
          </div>

          <div className="card">
            <div className="kpi-label">{t('dashboard.kpiEvents')}</div>
            <div className="kpi-value">{stats.upcomingEvents}</div>
            <div className="kpi-sub">Scheduled trust drives</div>
          </div>

          <div className="card">
            <div className="kpi-label">{t('dashboard.kpiVolunteers')}</div>
            <div className="kpi-value">{VOLUNTEER_SUMMARY.totalVolunteers}</div>
            <div className="kpi-sub">
              {VOLUNTEER_SUMMARY.hoursLogged}h logged •{' '}
              {VOLUNTEER_SUMMARY.completedDrives} drives
            </div>
          </div>
        </div>

        <DashboardCharts subscriptions={subscriptions} welfare={welfare} />

        <div className="charts-grid charts-grid-wide">
          {/* Pending Approvals */}
          <div className="card">
            <div className="section-header">
              <h2>{t('dashboard.pendingApprovals')}</h2>
            </div>
            <div className="table-wrap">
              <table className="responsive-table">
                <thead>
                  <tr>
                    <th>Type</th>
                    <th>Name / Case</th>
                    <th>Chapter</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {pendingMembers.map((m) => (
                    <tr key={m.id}>
                      <td data-label="Type">Member</td>
                      <td data-label="Name / Case">
                        <span>
                          <strong>{m.fullName}</strong> ({m.membershipCode})
                        </span>
                      </td>
                      <td data-label="Chapter">{m.city}</td>
                      <td data-label="Status">
                        <span className="badge badge-warning">{m.status}</span>
                      </td>
                      <td data-label="Action" className="td-actions">
                        <button
                          className="btn btn-primary"
                          onClick={() => verifyMember(m.id)}
                        >
                          {t('members.verify')}
                        </button>
                      </td>
                    </tr>
                  ))}
                  {pendingWelfareList.map((w) => (
                    <tr key={w.id}>
                      <td data-label="Type">Welfare</td>
                      <td data-label="Name / Case">
                        <span>
                          <strong>{w.title}</strong> ({w.caseCode})
                        </span>
                      </td>
                      <td data-label="Chapter">{w.city}</td>
                      <td data-label="Status">
                        <span className="badge badge-info">{w.status}</span>
                      </td>
                      <td data-label="Action" className="td-actions">
                        <button
                          className="btn btn-primary"
                          onClick={() => updateWelfareStatus(w.id, 'APPROVED')}
                        >
                          {t('welfare.approve')}
                        </button>
                      </td>
                    </tr>
                  ))}
                  {pendingMembers.length === 0 && pendingWelfareList.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        style={{ textAlign: 'center', color: 'var(--slate-500)' }}
                      >
                        {t('common.empty')}
                      </td>
                    </tr>
                  ) : null}
                </tbody>
              </table>
            </div>
          </div>

          {/* Recent Activities */}
          <div className="card">
            <div className="section-header">
              <h2>{t('dashboard.recentActivities')}</h2>
            </div>
            <div style={{ display: 'grid', gap: 12 }}>
              {RECENT_ACTIVITIES.map((act) => (
                <div
                  key={act.id}
                  style={{
                    paddingBottom: 10,
                    borderBottom: '1px solid var(--slate-100)',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      gap: 8,
                      marginBottom: 4,
                    }}
                  >
                    <span className="badge badge-info">{act.type}</span>
                    <span style={{ fontSize: 12, color: 'var(--slate-500)' }}>
                      {act.timeAgo}
                    </span>
                  </div>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>
                    {language === 'ta' ? act.titleTa : act.titleEn}
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--slate-500)' }}>
                    {act.actor}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </StateContainer>
    </div>
  );
};
