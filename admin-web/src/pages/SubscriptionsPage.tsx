import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StateContainer, StateSwitch } from '../components/StateViews';
import { useAdmin } from '../context/AdminContext';
import { ViewState } from '../types/admin';

export const SubscriptionsPage: React.FC = () => {
  const { t } = useTranslation();
  const { subscriptions, markSubscriptionPaid, busyKey } = useAdmin();
  const [viewState, setViewState] = useState<ViewState>('ready');

  return (
    <div>
      <div className="section-header">
        <span />
        <StateSwitch value={viewState} onChange={setViewState} />
      </div>

      <StateContainer state={viewState} onRetry={() => setViewState('ready')}>
        <div className="card">
          <div className="table-wrap">
            <table className="responsive-table">
              <thead>
                <tr>
                  <th>Member</th>
                  <th>Period</th>
                  <th>Plan</th>
                  <th>Amount</th>
                  <th>Due / Paid</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {subscriptions.map((s) => (
                  <tr key={s.id}>
                    <td data-label="Member">
                      <div>
                        <strong>{s.memberName}</strong>
                        <div style={{ fontSize: 12, color: 'var(--slate-500)' }}>
                          {s.memberCode}
                        </div>
                      </div>
                    </td>
                    <td data-label="Period">{s.period}</td>
                    <td data-label="Plan">{s.plan}</td>
                    <td data-label="Amount">₹{s.amountInr.toLocaleString('en-IN')}</td>
                    <td data-label="Due / Paid">{s.paidDate ?? s.dueDate}</td>
                    <td data-label="Status">
                      <span
                        className={`badge ${
                          s.status === 'PAID'
                            ? 'badge-success'
                            : s.status === 'OVERDUE'
                            ? 'badge-danger'
                            : 'badge-warning'
                        }`}
                      >
                        {s.status}
                      </span>
                    </td>
                    <td data-label="Action" className="td-actions">
                      {s.status !== 'PAID' ? (
                        <button
                          className="btn btn-primary"
                          disabled={busyKey === `sub:${s.id}`}
                          onClick={() => markSubscriptionPaid(s.id)}
                        >
                          {busyKey === `sub:${s.id}` ? (
                            <span className="spinner-sm spinner-light" aria-hidden="true" />
                          ) : null}
                          {t('subscriptions.markPaid')}
                        </button>
                      ) : (
                        <span style={{ fontSize: 12, color: 'var(--emerald-700)', fontWeight: 600 }}>
                          {s.receiptNo}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </StateContainer>
    </div>
  );
};
