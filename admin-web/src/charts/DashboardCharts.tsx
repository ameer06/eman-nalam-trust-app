import React from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useTranslation } from 'react-i18next';
import { MONTHLY_ANALYTICS } from '../data/mockAdminData';
import { SubscriptionDto, WelfareDto } from '../types/admin';

const SUB_COLORS = ['#16794C', '#B57913', '#B9382C'];

export const DashboardCharts: React.FC<{
  subscriptions: SubscriptionDto[];
  welfare: WelfareDto[];
}> = ({ subscriptions, welfare }) => {
  const { t } = useTranslation();

  const subData = [
    {
      name: 'Paid',
      value: subscriptions.filter((s) => s.status === 'PAID').length,
    },
    {
      name: 'Due',
      value: subscriptions.filter((s) => s.status === 'DUE').length,
    },
    {
      name: 'Overdue',
      value: subscriptions.filter((s) => s.status === 'OVERDUE').length,
    },
  ];

  const welfareStatsData = [
    {
      status: 'Pending',
      count: welfare.filter((w) => w.status === 'PENDING').length,
    },
    {
      status: 'Review',
      count: welfare.filter((w) => w.status === 'UNDER_REVIEW').length,
    },
    {
      status: 'Approved',
      count: welfare.filter((w) => w.status === 'APPROVED').length,
    },
    {
      status: 'Rejected',
      count: welfare.filter((w) => w.status === 'REJECTED').length,
    },
    {
      status: 'Disbursed',
      count: welfare.filter((w) => w.status === 'DISBURSED').length,
    },
  ];

  return (
    <div style={{ display: 'grid', gap: 18, marginBottom: 24 }}>
      <div className="charts-grid" style={{ marginBottom: 0 }}>
        {/* Monthly Donation Chart */}
        <div className="card">
          <div className="section-header">
            <h2>{t('dashboard.monthlyChartTitle')}</h2>
          </div>
          <div style={{ width: '100%', height: 260 }}>
            <ResponsiveContainer>
              <AreaChart data={MONTHLY_ANALYTICS}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E9E5" />
                <XAxis dataKey="month" stroke="#60736B" fontSize={12} />
                <YAxis stroke="#60736B" fontSize={12} />
                <Tooltip />
                <Legend />
                <Area
                  type="monotone"
                  dataKey="donationsInr"
                  name="Donations"
                  stroke="#0F6B4E"
                  fill="#E6F4EE"
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="welfareInr"
                  name="Welfare Aid"
                  stroke="#C89D3C"
                  fill="#FBF5E6"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Subscription Statistics */}
        <div className="card">
          <div className="section-header">
            <h2>{t('dashboard.subStatsTitle')}</h2>
          </div>
          <div style={{ width: '100%', height: 260 }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={subData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={52}
                  outerRadius={84}
                  paddingAngle={4}
                >
                  {subData.map((entry, idx) => (
                    <Cell
                      key={entry.name}
                      fill={SUB_COLORS[idx % SUB_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="charts-grid" style={{ gridTemplateColumns: '1fr 1fr', marginBottom: 0 }}>
        {/* Membership Growth Chart */}
        <div className="card">
          <div className="section-header">
            <h2>{t('dashboard.growthChartTitle')}</h2>
          </div>
          <div style={{ width: '100%', height: 240 }}>
            <ResponsiveContainer>
              <LineChart data={MONTHLY_ANALYTICS}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E9E5" />
                <XAxis dataKey="month" stroke="#60736B" fontSize={12} />
                <YAxis stroke="#60736B" fontSize={12} />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="totalMembers"
                  name="Total Members"
                  stroke="#0F6B4E"
                  strokeWidth={3}
                  dot={{ r: 4, fill: '#C89D3C' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Welfare Application Statistics */}
        <div className="card">
          <div className="section-header">
            <h2>{t('dashboard.welfareStatsTitle')}</h2>
          </div>
          <div style={{ width: '100%', height: 240 }}>
            <ResponsiveContainer>
              <BarChart data={welfareStatsData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E9E5" />
                <XAxis dataKey="status" stroke="#60736B" fontSize={12} />
                <YAxis allowDecimals={false} stroke="#60736B" fontSize={12} />
                <Tooltip />
                <Bar
                  dataKey="count"
                  name="Applications"
                  fill="#0F6B4E"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
