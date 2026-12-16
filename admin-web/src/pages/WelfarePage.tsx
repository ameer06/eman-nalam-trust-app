import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StateContainer, StateSwitch } from '../components/StateViews';
import { useAdmin } from '../context/AdminContext';
import { ViewState } from '../types/admin';

export const WelfarePage: React.FC = () => {
  const { t } = useTranslation();
  const { welfare, updateWelfareStatus, busyKey } = useAdmin();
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
            <table>
              <thead>
                <tr>
                  <th>Case</th>
                  <th>Applicant</th>
                  <th>Category</th>
                  <th>Requested</th>
                  <th>Status</th>
                  <th>Workflow</th>
                </tr>
              </thead>
              <tbody>
                {welfare.map((w) => (
                  <tr key={w.id}>
                    <td>
                      <strong>{w.title}</strong>
                      <div style={{ fontSize: 12, color: 'var(--slate-500)' }}>
                        {w.caseCode} • {w.city}
                      </div>
                    </td>
                    <td>{w.applicantName}</td>
                    <td>{w.category}</td>
                    <td>₹{w.requestedInr.toLocaleString('en-IN')}</td>
                    <td>
                      <span
                        className={`badge ${
                          w.status === 'DISBURSED' || w.status === 'APPROVED'
                            ? 'badge-success'
                            : w.status === 'UNDER_REVIEW'
                            ? 'badge-info'
                            : 'badge-warning'
                        }`}
                      >
                        {w.status}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        <button
                          className="btn"
                          disabled={busyKey === `welfare:${w.id}`}
                          onClick={() => updateWelfareStatus(w.id, 'UNDER_REVIEW')}
                        >
                          {busyKey === `welfare:${w.id}` ? (
                            <span className="spinner-sm" aria-hidden="true" />
                          ) : null}
                          {t('welfare.review')}
                        </button>
                        <button
                          className="btn btn-primary"
                          disabled={busyKey === `welfare:${w.id}`}
                          onClick={() => updateWelfareStatus(w.id, 'APPROVED')}
                        >
                          {t('welfare.approve')}
                        </button>
                        <button
                          className="btn btn-gold"
                          disabled={busyKey === `welfare:${w.id}`}
                          onClick={() => updateWelfareStatus(w.id, 'DISBURSED')}
                        >
                          {t('welfare.disburse')}
                        </button>
                      </div>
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
