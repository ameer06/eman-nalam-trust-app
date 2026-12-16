import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useTranslation } from 'react-i18next';
import { MONTHLY_ANALYTICS, VOLUNTEER_SUMMARY } from '../data/mockAdminData';
import { useAdmin } from '../context/AdminContext';

export const ReportsPage: React.FC = () => {
  const { t } = useTranslation();
  const { funds, members, subscriptions, welfare } = useAdmin();

  const handleExportCsv = () => {
    const header = 'Category,Title,TargetINR,RaisedINR,DisbursedINR,Beneficiaries\n';
    const rows = funds
      .map(
        (f) =>
          `${f.category},"${f.titleEn}",${f.targetInr},${f.raisedInr},${f.disbursedInr},${f.beneficiariesCount}`
      )
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'eman-nalam-fund-summary.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const paidSubs = subscriptions.filter((s) => s.status === 'PAID').length;
  const dueSubs = subscriptions.filter((s) => s.status !== 'PAID').length;

  return (
    <div>
      <div className="section-header">
        <h2 style={{ margin: 0 }}>Financial, Membership & Welfare Reports</h2>
        <button className="btn btn-primary" onClick={handleExportCsv}>
          {t('common.exportCsv')}
        </button>
      </div>

      <div className="kpi-grid">
        <div className="card">
          <div className="kpi-label">{t('dashboard.kpiMembers')}</div>
          <div className="kpi-value">{members.length}</div>
          <div className="kpi-sub">
            {members.filter((m) => m.status === 'VERIFIED').length} Verified
          </div>
        </div>
        <div className="card">
          <div className="kpi-label">{t('dashboard.subStatsTitle')}</div>
          <div className="kpi-value">
            {paidSubs} Paid / {dueSubs} Due
          </div>
          <div className="kpi-sub">Active cycle invoices</div>
        </div>
        <div className="card">
          <div className="kpi-label">{t('dashboard.welfareStatsTitle')}</div>
          <div className="kpi-value">{welfare.length} Cases</div>
          <div className="kpi-sub">
            {welfare.filter((w) => w.status === 'APPROVED' || w.status === 'DISBURSED').length}{' '}
            Approved/Disbursed
          </div>
        </div>
        <div className="card">
          <div className="kpi-label">{t('dashboard.kpiVolunteers')}</div>
          <div className="kpi-value">{VOLUNTEER_SUMMARY.hoursLogged}h</div>
          <div className="kpi-sub">
            {VOLUNTEER_SUMMARY.totalVolunteers} volunteers
          </div>
        </div>
      </div>

      <div className="charts-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
        <div className="card">
          <h3 style={{ marginTop: 0 }}>{t('dashboard.monthlyChartTitle')}</h3>
          <div style={{ width: '100%', height: 290 }}>
            <ResponsiveContainer>
              <BarChart data={MONTHLY_ANALYTICS}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E9E5" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="donationsInr" name="Donations" fill="#0F6B4E" radius={[6, 6, 0, 0]} />
                <Bar dataKey="subscriptionsInr" name="Subscriptions" fill="#158461" radius={[6, 6, 0, 0]} />
                <Bar dataKey="welfareInr" name="Welfare Disbursed" fill="#C89D3C" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <h3 style={{ marginTop: 0 }}>{t('dashboard.growthChartTitle')}</h3>
          <div style={{ width: '100%', height: 290 }}>
            <ResponsiveContainer>
              <LineChart data={MONTHLY_ANALYTICS}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E9E5" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="totalMembers"
                  name="Cumulative Members"
                  stroke="#0F6B4E"
                  strokeWidth={3}
                />
                <Line
                  type="monotone"
                  dataKey="newMembers"
                  name="Monthly New Members"
                  stroke="#C89D3C"
                  strokeWidth={2}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
