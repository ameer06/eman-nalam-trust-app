import React, { useState } from 'react';
import { StateContainer, StateSwitch } from '../components/StateViews';
import { useAdmin } from '../context/AdminContext';
import { ViewState } from '../types/admin';

export const DonationsPage: React.FC = () => {
  const { funds, donations } = useAdmin();
  const [viewState, setViewState] = useState<ViewState>('ready');

  return (
    <div>
      <div className="section-header">
        <span />
        <StateSwitch value={viewState} onChange={setViewState} />
      </div>

      <StateContainer state={viewState} onRetry={() => setViewState('ready')}>
        <div className="kpi-grid">
          {funds.map((f) => (
            <div key={f.id} className="card">
              <span className="badge badge-info">{f.category}</span>
              <h3 style={{ margin: '10px 0 6px', fontSize: 15 }}>{f.titleEn}</h3>
              <div className="kpi-value" style={{ fontSize: 21 }}>
                ₹{f.raisedInr.toLocaleString('en-IN')}
              </div>
              <div className="kpi-sub">
                Target ₹{f.targetInr.toLocaleString('en-IN')} • Disbursed ₹
                {f.disbursedInr.toLocaleString('en-IN')}
              </div>
            </div>
          ))}
        </div>

        <div className="card">
          <div className="section-header">
            <h2>Recent Donations Ledger</h2>
          </div>
          <div className="table-wrap">
            <table className="responsive-table">
              <thead>
                <tr>
                  <th>Receipt</th>
                  <th>Donor</th>
                  <th>Fund</th>
                  <th>Amount</th>
                  <th>Date</th>
                  <th>Method</th>
                </tr>
              </thead>
              <tbody>
                {donations.map((d) => (
                  <tr key={d.id}>
                    <td data-label="Receipt">{d.receiptNo}</td>
                    <td data-label="Donor">
                      <strong>{d.donorName}</strong>
                    </td>
                    <td data-label="Fund">{d.fundTitle}</td>
                    <td data-label="Amount">₹{d.amountInr.toLocaleString('en-IN')}</td>
                    <td data-label="Date">{d.date}</td>
                    <td data-label="Method">{d.method}</td>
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
