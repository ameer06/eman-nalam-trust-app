import React, { useState } from 'react';
import { Layout } from './components/Layout';
import { useAdmin } from './context/AdminContext';
import { DashboardPage } from './pages/DashboardPage';
import { DonationsPage } from './pages/DonationsPage';
import { EventsPage } from './pages/EventsPage';
import { LoginPage } from './pages/LoginPage';
import { MembersPage } from './pages/MembersPage';
import { ReportsPage } from './pages/ReportsPage';
import { SubscriptionsPage } from './pages/SubscriptionsPage';
import { WelfarePage } from './pages/WelfarePage';
import { AiAssistantPage } from './pages/AiAssistantPage';
import { AdminTab } from './types/admin';

export const App: React.FC = () => {
  const { authenticated } = useAdmin();
  const [tab, setTab] = useState<AdminTab>('dashboard');

  if (!authenticated) {
    return <LoginPage />;
  }

  return (
    <Layout activeTab={tab} onSelectTab={setTab}>
      {tab === 'dashboard' ? <DashboardPage /> : null}
      {tab === 'members' ? <MembersPage /> : null}
      {tab === 'subscriptions' ? <SubscriptionsPage /> : null}
      {tab === 'donations' ? <DonationsPage /> : null}
      {tab === 'welfare' ? <WelfarePage /> : null}
      {tab === 'events' ? <EventsPage /> : null}
      {tab === 'reports' ? <ReportsPage /> : null}
      {tab === 'assistant' ? <AiAssistantPage /> : null}
    </Layout>
  );
};

export default App;
