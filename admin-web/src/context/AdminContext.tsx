import React, { createContext, useContext, useMemo, useState } from 'react';
import i18n from '../i18n';
import {
  MOCK_ADMIN_DONATIONS,
  MOCK_ADMIN_EVENTS,
  MOCK_ADMIN_FUNDS,
  MOCK_ADMIN_MEMBERS,
  MOCK_ADMIN_SUBSCRIPTIONS,
  MOCK_ADMIN_WELFARE,
} from '../data/mockAdminData';
import { adminApi } from '../services/adminApi';
import {
  AppLanguage,
  DonationDto,
  EventDto,
  FundDto,
  MemberDto,
  SubscriptionDto,
  WelfareDto,
} from '../types/admin';

interface AdminContextValue {
  authenticated: boolean;
  isLiveBackend: boolean;
  token: string | null;
  adminName: string;
  language: AppLanguage;
  members: MemberDto[];
  subscriptions: SubscriptionDto[];
  funds: FundDto[];
  donations: DonationDto[];
  welfare: WelfareDto[];
  events: EventDto[];
  syncing: boolean;
  busyKey: string | null;
  mutationError: string | null;
  clearMutationError: () => void;
  refreshLive: () => Promise<void>;
  toggleLanguage: () => void;
  signInPrototype: () => void;
  signInLive: (email: string, password: string) => Promise<void>;
  signOut: () => void;
  verifyMember: (id: string) => void;
  addMember: (m: Omit<MemberDto, 'id' | 'membershipCode' | 'joinedDate' | 'status' | 'subscriptionStanding'>) => void;
  markSubscriptionPaid: (id: string) => void;
  updateWelfareStatus: (id: string, status: WelfareDto['status']) => void;
  createEvent: (evt: Omit<EventDto, 'id' | 'spotsFilled'>) => void;
}

const AdminContext = createContext<AdminContextValue | undefined>(undefined);

export const AdminProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [authenticated, setAuthenticated] = useState(false);
  const [isLiveBackend, setIsLiveBackend] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [adminName, setAdminName] = useState('Haji Abdul Rahman');
  const [language, setLanguage] = useState<AppLanguage>('en');

  const [members, setMembers] = useState<MemberDto[]>(MOCK_ADMIN_MEMBERS);
  const [subscriptions, setSubscriptions] = useState<SubscriptionDto[]>(
    MOCK_ADMIN_SUBSCRIPTIONS
  );
  const [funds, setFunds] = useState<FundDto[]>(MOCK_ADMIN_FUNDS);
  const [donations, setDonations] = useState<DonationDto[]>(MOCK_ADMIN_DONATIONS);
  const [welfare, setWelfare] = useState<WelfareDto[]>(MOCK_ADMIN_WELFARE);
  const [events, setEvents] = useState<EventDto[]>(MOCK_ADMIN_EVENTS);
  const [syncing, setSyncing] = useState(false);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [mutationError, setMutationError] = useState<string | null>(null);

  const clearMutationError = () => setMutationError(null);

  const syncAllWithToken = async (authToken: string) => {
    setSyncing(true);
    try {
      const [liveMembers, liveSubs, liveFunds, liveDonations, liveWelfare, liveEvents] =
        await Promise.all([
          adminApi.fetchJson<MemberDto[]>('/members', authToken),
          adminApi.fetchJson<SubscriptionDto[]>('/subscriptions', authToken),
          adminApi.fetchJson<FundDto[]>('/funds', authToken),
          adminApi.fetchJson<DonationDto[]>('/donations', authToken),
          adminApi.fetchJson<WelfareDto[]>('/welfare', authToken),
          adminApi.fetchJson<EventDto[]>('/events', authToken),
        ]);
      setMembers(liveMembers);
      setSubscriptions(liveSubs);
      setFunds(liveFunds);
      setDonations(liveDonations);
      setWelfare(liveWelfare);
      setEvents(liveEvents);
      setMutationError(null);
    } catch {
      // Retain previously loaded state if a refresh fails temporarily
    } finally {
      setSyncing(false);
    }
  };

  const refreshLive = async () => {
    if (!isLiveBackend || !token) return;
    await syncAllWithToken(token);
  };

  const toggleLanguage = () => {
    const next: AppLanguage = language === 'en' ? 'ta' : 'en';
    setLanguage(next);
    void i18n.changeLanguage(next);
  };

  const signInPrototype = () => {
    setIsLiveBackend(false);
    setToken(null);
    setAdminName('Haji Abdul Rahman');
    setAuthenticated(true);
  };

  const signInLive = async (email: string, password: string) => {
    const auth = await adminApi.login(email, password);
    setToken(auth.token);
    setAdminName(auth.fullName);
    setIsLiveBackend(true);
    setAuthenticated(true);
    await syncAllWithToken(auth.token);
  };

  const signOut = () => {
    setAuthenticated(false);
    setToken(null);
    setIsLiveBackend(false);
    setMutationError(null);
  };

  const verifyMember = (id: string) => {
    const previous = members;
    setMutationError(null);
    setMembers((prev) =>
      prev.map((m) => (m.id === id ? { ...m, status: 'VERIFIED' } : m))
    );
    if (isLiveBackend && token) {
      setBusyKey(`member:${id}`);
      void adminApi
        .fetchJson<MemberDto>(`/members/${id}/verify`, token, { method: 'PATCH' })
        .then((saved) => {
          setMembers((prev) => prev.map((m) => (m.id === id ? saved : m)));
        })
        .catch((err) => {
          setMembers(previous);
          setMutationError(
            err instanceof Error ? err.message : 'Unable to verify member on backend.'
          );
        })
        .finally(() => {
          setBusyKey((curr) => (curr === `member:${id}` ? null : curr));
        });
    }
  };

  const addMember = (
    input: Omit<
      MemberDto,
      'id' | 'membershipCode' | 'joinedDate' | 'status' | 'subscriptionStanding'
    >
  ) => {
    const previous = members;
    setMutationError(null);
    const created: MemberDto = {
      ...input,
      id: `mem-${Date.now()}`,
      membershipCode: `EM-MEM-${530 + members.length}`,
      joinedDate: '2026-12-12',
      status: 'VERIFIED',
      subscriptionStanding: 'CURRENT',
    };
    setMembers((prev) => [created, ...prev]);
    if (isLiveBackend && token) {
      void adminApi
        .fetchJson<MemberDto>('/members', token, {
          method: 'POST',
          body: JSON.stringify({
            fullName: input.fullName,
            fullNameTa: input.fullNameTa,
            role: input.role,
            tier: input.tier,
            city: input.city,
            address: input.address,
            phone: input.phone,
            emergencyContactName: input.emergencyContactName,
            emergencyContactPhone: input.emergencyContactPhone,
            email: input.email,
          }),
        })
        .then((saved) => {
          setMembers((prev) =>
            prev.map((item) => (item.id === created.id ? saved : item))
          );
        })
        .catch((err) => {
          setMembers(previous);
          setMutationError(
            err instanceof Error ? err.message : 'Unable to create member on backend.'
          );
        });
    }
  };

  const markSubscriptionPaid = (id: string) => {
    const previous = subscriptions;
    setMutationError(null);
    setSubscriptions((prev) =>
      prev.map((s) =>
        s.id === id
          ? {
              ...s,
              status: 'PAID',
              paidDate: '2026-12-12',
              receiptNo: `EM-RCP-2026-${String(Date.now()).slice(-4)}`,
            }
          : s
      )
    );
    if (isLiveBackend && token) {
      setBusyKey(`sub:${id}`);
      void adminApi
        .fetchJson<SubscriptionDto>(`/subscriptions/${id}/pay`, token, {
          method: 'POST',
        })
        .then((saved) => {
          setSubscriptions((prev) =>
            prev.map((item) => (item.id === id ? saved : item))
          );
        })
        .catch((err) => {
          setSubscriptions(previous);
          setMutationError(
            err instanceof Error ? err.message : 'Unable to mark subscription paid.'
          );
        })
        .finally(() => {
          setBusyKey((curr) => (curr === `sub:${id}` ? null : curr));
        });
    }
  };

  const updateWelfareStatus = (id: string, status: WelfareDto['status']) => {
    const previous = welfare;
    setMutationError(null);
    setWelfare((prev) =>
      prev.map((w) =>
        w.id === id
          ? {
              ...w,
              status,
              approvedInr:
                status === 'APPROVED' || status === 'DISBURSED'
                  ? w.approvedInr ?? w.requestedInr
                  : w.approvedInr,
            }
          : w
      )
    );
    if (isLiveBackend && token) {
      setBusyKey(`welfare:${id}`);
      void adminApi
        .fetchJson<WelfareDto>(`/welfare/${id}/status`, token, {
          method: 'PATCH',
          body: JSON.stringify({ status }),
        })
        .then((saved) => {
          setWelfare((prev) => prev.map((item) => (item.id === id ? saved : item)));
        })
        .catch((err) => {
          setWelfare(previous);
          setMutationError(
            err instanceof Error ? err.message : 'Unable to update welfare status.'
          );
        })
        .finally(() => {
          setBusyKey((curr) => (curr === `welfare:${id}` ? null : curr));
        });
    }
  };

  const createEvent = (evt: Omit<EventDto, 'id' | 'spotsFilled'>) => {
    const previous = events;
    setMutationError(null);
    const created: EventDto = {
      ...evt,
      id: `evt-${Date.now()}`,
      spotsFilled: 0,
    };
    setEvents((prev) => [created, ...prev]);
    if (isLiveBackend && token) {
      void adminApi
        .fetchJson<EventDto>('/events', token, {
          method: 'POST',
          body: JSON.stringify({
            type: evt.type,
            title: evt.title,
            summary: evt.title,
            date: evt.date,
            location: evt.location,
            spotsTotal: evt.spotsTotal,
          }),
        })
        .then((saved) => {
          setEvents((prev) =>
            prev.map((item) => (item.id === created.id ? saved : item))
          );
        })
        .catch((err) => {
          setEvents(previous);
          setMutationError(
            err instanceof Error ? err.message : 'Unable to create event on backend.'
          );
        });
    }
  };

  const value = useMemo(
    () => ({
      authenticated,
      isLiveBackend,
      token,
      adminName,
      language,
      members,
      subscriptions,
      funds,
      donations,
      welfare,
      events,
      syncing,
      busyKey,
      mutationError,
      clearMutationError,
      refreshLive,
      toggleLanguage,
      signInPrototype,
      signInLive,
      signOut,
      verifyMember,
      addMember,
      markSubscriptionPaid,
      updateWelfareStatus,
      createEvent,
    }),
    [
      authenticated,
      isLiveBackend,
      token,
      adminName,
      language,
      members,
      subscriptions,
      funds,
      donations,
      welfare,
      events,
      syncing,
      busyKey,
      mutationError,
    ]
  );

  return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>;
};

export const useAdmin = (): AdminContextValue => {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error('useAdmin must be used inside AdminProvider');
  return ctx;
};
