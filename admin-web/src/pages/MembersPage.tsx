import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StateContainer, StateSwitch } from '../components/StateViews';
import { useAdmin } from '../context/AdminContext';
import { MemberDto, ViewState } from '../types/admin';

export const MembersPage: React.FC = () => {
  const { t } = useTranslation();
  const { members, verifyMember, addMember, busyKey } = useAdmin();
  const [viewState, setViewState] = useState<ViewState>('ready');
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'VERIFIED' | 'PENDING'>('ALL');
  const [modalOpen, setModalOpen] = useState(false);

  const [fullName, setFullName] = useState('');
  const [city, setCity] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [emergencyContactName, setEmergencyContactName] = useState('');
  const [emergencyContactPhone, setEmergencyContactPhone] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<MemberDto['role']>('MEMBER');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return members.filter((m) => {
      if (statusFilter !== 'ALL' && m.status !== statusFilter) return false;
      if (!q) return true;
      return (
        m.fullName.toLowerCase().includes(q) ||
        m.membershipCode.toLowerCase().includes(q) ||
        m.city.toLowerCase().includes(q)
      );
    });
  }, [members, query, statusFilter]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !city.trim()) return;
    addMember({
      fullName: fullName.trim(),
      fullNameTa: fullName.trim(),
      city: city.trim(),
      address: address.trim() || undefined,
      phone: phone.trim() || '+91 98400 00000',
      emergencyContactName: emergencyContactName.trim() || undefined,
      emergencyContactPhone: emergencyContactPhone.trim() || undefined,
      email: email.trim() || 'member@example.org',
      role,
      tier: 'REGULAR',
    });
    setFullName('');
    setCity('');
    setAddress('');
    setPhone('');
    setEmergencyContactName('');
    setEmergencyContactPhone('');
    setEmail('');
    setModalOpen(false);
  };

  return (
    <div>
      <div className="section-header">
        <button className="btn btn-primary" onClick={() => setModalOpen(true)}>
          + {t('members.addMember')}
        </button>
        <StateSwitch value={viewState} onChange={setViewState} />
      </div>

      <StateContainer state={viewState} onRetry={() => setViewState('ready')}>
        <div className="card">
          <div className="toolbar">
            <input
              className="input"
              style={{ minWidth: 260 }}
              placeholder={t('members.searchPlaceholder')}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <select
              className="select"
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as 'ALL' | 'VERIFIED' | 'PENDING')
              }
            >
              <option value="ALL">All Statuses</option>
              <option value="VERIFIED">Verified</option>
              <option value="PENDING">Pending</option>
            </select>
          </div>

          <div className="table-wrap">
            <table className="responsive-table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Member</th>
                  <th>Role</th>
                  <th>Address & Contact</th>
                  <th>Emergency Contact</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((m) => (
                  <tr key={m.id}>
                    <td data-label="Code">{m.membershipCode}</td>
                    <td data-label="Member">
                      <div>
                        <strong>{m.fullName}</strong>
                        <div style={{ fontSize: 12, color: 'var(--slate-500)' }}>
                          {m.email}
                        </div>
                      </div>
                    </td>
                    <td data-label="Role">{m.role}</td>
                    <td data-label="Address & Contact">
                      <div>
                        <strong>{m.city}</strong>
                        <div style={{ fontSize: 12, color: 'var(--slate-500)' }}>
                          {m.address || m.city} • {m.phone}
                        </div>
                      </div>
                    </td>
                    <td data-label="Emergency Contact">
                      {m.emergencyContactName ? (
                        <div>
                          <div>{m.emergencyContactName}</div>
                          <div style={{ fontSize: 12, color: 'var(--slate-500)' }}>
                            {m.emergencyContactPhone || '—'}
                          </div>
                        </div>
                      ) : (
                        <span style={{ color: 'var(--slate-500)', fontSize: 12 }}>—</span>
                      )}
                    </td>
                    <td data-label="Status">
                      <span
                        className={`badge ${
                          m.status === 'VERIFIED' ? 'badge-success' : 'badge-warning'
                        }`}
                      >
                        {m.status}
                      </span>
                    </td>
                    <td data-label="Action" className="td-actions">
                      {m.status === 'PENDING' ? (
                        <button
                          className="btn btn-primary"
                          disabled={busyKey === `member:${m.id}`}
                          onClick={() => verifyMember(m.id)}
                        >
                          {busyKey === `member:${m.id}` ? (
                            <span className="spinner-sm spinner-light" aria-hidden="true" />
                          ) : null}
                          {t('members.verify')}
                        </button>
                      ) : (
                        <span style={{ color: 'var(--slate-500)', fontSize: 12 }}>
                          —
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

      {modalOpen ? (
        <div className="modal-backdrop">
          <div className="modal-card">
            <h2 style={{ marginTop: 0 }}>{t('members.addMember')}</h2>
            <form onSubmit={handleCreate} className="form-grid">
              <input
                className="input"
                placeholder="Full Name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
              <input
                className="input"
                placeholder="City / Chapter"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                required
              />
              <input
                className="input"
                placeholder="Residential Address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
              <input
                className="input"
                placeholder="Phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
              <input
                className="input"
                placeholder="Emergency Contact Name"
                value={emergencyContactName}
                onChange={(e) => setEmergencyContactName(e.target.value)}
              />
              <input
                className="input"
                placeholder="Emergency Contact Phone"
                value={emergencyContactPhone}
                onChange={(e) => setEmergencyContactPhone(e.target.value)}
              />
              <input
                className="input"
                placeholder="Email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <select
                className="select"
                value={role}
                onChange={(e) => setRole(e.target.value as MemberDto['role'])}
              >
                <option value="MEMBER">MEMBER</option>
                <option value="DONOR">DONOR</option>
                <option value="VOLUNTEER">VOLUNTEER</option>
              </select>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  className="btn"
                  onClick={() => setModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
};
