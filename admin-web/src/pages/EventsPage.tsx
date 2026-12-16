import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StateContainer, StateSwitch } from '../components/StateViews';
import { useAdmin } from '../context/AdminContext';
import { EventDto, ViewState } from '../types/admin';

export const EventsPage: React.FC = () => {
  const { t } = useTranslation();
  const { events, createEvent } = useAdmin();
  const [viewState, setViewState] = useState<ViewState>('ready');
  const [modalOpen, setModalOpen] = useState(false);

  const [title, setTitle] = useState('');
  const [type, setType] = useState<EventDto['type']>('DRIVE');
  const [date, setDate] = useState('');
  const [location, setLocation] = useState('');
  const [spotsTotal, setSpotsTotal] = useState('50');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !date.trim() || !location.trim()) return;
    createEvent({
      title: title.trim(),
      type,
      date: date.trim(),
      location: location.trim(),
      spotsTotal: Number(spotsTotal) || 50,
    });
    setTitle('');
    setDate('');
    setLocation('');
    setModalOpen(false);
  };

  return (
    <div>
      <div className="section-header">
        <button className="btn btn-primary" onClick={() => setModalOpen(true)}>
          + {t('events.createEvent')}
        </button>
        <StateSwitch value={viewState} onChange={setViewState} />
      </div>

      <StateContainer state={viewState} onRetry={() => setViewState('ready')}>
        <div className="kpi-grid">
          {events.map((evt) => (
            <div key={evt.id} className="card">
              <span className="badge badge-info">{evt.type}</span>
              <h3 style={{ margin: '10px 0 6px', fontSize: 16 }}>{evt.title}</h3>
              <p style={{ margin: '0 0 6px', fontSize: 13, color: 'var(--slate-500)' }}>
                {evt.date}
              </p>
              <p style={{ margin: '0 0 12px', fontSize: 13, color: 'var(--slate-700)' }}>
                {evt.location}
              </p>
              <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--emerald-700)' }}>
                {evt.spotsFilled} / {evt.spotsTotal} registered
              </div>
            </div>
          ))}
        </div>
      </StateContainer>

      {modalOpen ? (
        <div className="modal-backdrop">
          <div className="modal-card">
            <h2 style={{ marginTop: 0 }}>{t('events.createEvent')}</h2>
            <form onSubmit={handleSubmit} className="form-grid">
              <select
                className="select"
                value={type}
                onChange={(e) => setType(e.target.value as EventDto['type'])}
              >
                <option value="DRIVE">Volunteer Drive</option>
                <option value="CAMP">Welfare Camp</option>
                <option value="CIRCULAR">Trust Circular</option>
              </select>
              <input
                className="input"
                placeholder="Title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
              <input
                className="input"
                placeholder="Date & Time (e.g. 25 Jan 2027 • 10:00 AM)"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
              <input
                className="input"
                placeholder="Location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                required
              />
              <input
                className="input"
                type="number"
                placeholder="Capacity"
                value={spotsTotal}
                onChange={(e) => setSpotsTotal(e.target.value)}
              />
              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  className="btn"
                  onClick={() => setModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
};
