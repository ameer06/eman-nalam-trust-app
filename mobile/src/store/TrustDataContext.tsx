import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  ApiDigitalCardDto,
  mobileApiClient,
} from '../services/apiClient';
import {
  mapDonationDto,
  mapEventDto,
  mapMemberDto,
  mapSubscriptionDto,
  mapVolunteerTaskDto,
  mapWelfareDto,
  trustService,
} from '../services/trustService';
import { MOCK_SUBSCRIPTION_PLANS } from '../data/mockPhase2';
import { useApp } from './AppContext';
import {
  DonationRecord,
  EventParticipant,
  EventStatus,
  EventType,
  MemberRecord,
  MemberStatus,
  MembershipTier,
  SubscriptionInvoice,
  SubscriptionPlan,
  TrustEvent,
  TrustFund,
  TrustNotification,
  UserRole,
  VolunteerProfile,
  VolunteerTask,
  WelfareApplication,
  WelfareCategory,
  WelfareStatus,
} from '../types/domain';

export type DataSourceMode = 'MOCK' | 'LIVE' | 'FALLBACK';

export interface NewMemberInput {
  fullName: string;
  fullNameTa: string;
  city: string;
  phone: string;
  email: string;
  role: UserRole;
  tier: MembershipTier;
  bloodGroup?: string;
  address?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  initialStatus?: MemberStatus;
}

export type UpdateMemberInput = Partial<
  Pick<
    MemberRecord,
    | 'fullName'
    | 'fullNameTa'
    | 'city'
    | 'cityTa'
    | 'phone'
    | 'email'
    | 'address'
    | 'emergencyContactName'
    | 'emergencyContactPhone'
    | 'role'
    | 'tier'
    | 'bloodGroup'
  >
>;

export interface NewDonationInput {
  fundId: string;
  donorName: string;
  donorNameTa: string;
  amountInr: number;
  method: string;
  anonymous: boolean;
}

export interface NewWelfareInput {
  applicantId?: string;
  applicantName: string;
  applicantNameTa: string;
  category: WelfareCategory;
  titleEn: string;
  descriptionEn: string;
  requestedInr: number;
  city: string;
}

export interface NewEventInput {
  type: EventType;
  titleEn: string;
  titleTa?: string;
  summaryEn: string;
  date: string;
  locationEn: string;
  spotsTotal: number;
}

export interface NewVolunteerInput {
  fullName: string;
  fullNameTa?: string;
  city: string;
  phone: string;
  email: string;
  skills: string[];
  availability: string;
}

interface TrustDataContextValue {
  members: MemberRecord[];
  subscriptionPlans: SubscriptionPlan[];
  subscriptions: SubscriptionInvoice[];
  notifications: TrustNotification[];
  funds: TrustFund[];
  donations: DonationRecord[];
  welfareApplications: WelfareApplication[];
  events: TrustEvent[];
  volunteers: VolunteerProfile[];
  volunteerTasks: VolunteerTask[];
  unreadCount: number;
  loading: boolean;
  syncError: string | null;
  dataSource: DataSourceMode;
  refreshAll: () => Promise<void>;
  clearSyncError: () => void;
  fetchDigitalCard: (memberId: string) => Promise<ApiDigitalCardDto | null>;
  verifyMember: (memberId: string) => Promise<void>;
  rejectMember: (memberId: string, reason?: string) => Promise<void>;
  updateMember: (memberId: string, updates: UpdateMemberInput) => Promise<void>;
  addMember: (input: NewMemberInput) => Promise<MemberRecord>;
  subscribeToPlan: (
    plan: SubscriptionPlan,
    memberCode: string,
    memberName: string,
    memberNameTa: string
  ) => Promise<SubscriptionInvoice>;
  sendSubscriptionReminder: (invoice: SubscriptionInvoice) => void;
  paySubscription: (
    invoiceId: string,
    method?: string
  ) => Promise<SubscriptionInvoice | undefined>;
  markNotificationRead: (notificationId: string) => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;
  makeDonation: (input: NewDonationInput) => Promise<DonationRecord | undefined>;
  submitWelfareApplication: (
    input: NewWelfareInput
  ) => Promise<WelfareApplication>;
  updateWelfareStatus: (
    applicationId: string,
    status: WelfareStatus,
    noteEn?: string,
    actor?: string
  ) => Promise<void>;
  toggleEventRsvp: (
    eventId: string,
    participant?: EventParticipant
  ) => Promise<void>;
  createEvent: (input: NewEventInput) => Promise<TrustEvent>;
  updateEvent: (
    eventId: string,
    updates: Partial<NewEventInput> & { status?: EventStatus }
  ) => Promise<void>;
  deleteEvent: (eventId: string) => void;
  registerVolunteer: (input: NewVolunteerInput) => Promise<VolunteerProfile>;
  assignVolunteerToEvent: (volunteerId: string, eventId: string) => Promise<void>;
  acceptVolunteerTask: (taskId: string, volunteerName: string) => Promise<void>;
  completeVolunteerTask: (taskId: string) => Promise<void>;
}

const TrustDataContext = createContext<TrustDataContextValue | undefined>(
  undefined
);

export const TrustDataProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { user, token, backendMode, updateCurrentProfile } = useApp();
  const isLiveSession = backendMode === 'LIVE' && Boolean(token);

  const [members, setMembers] = useState<MemberRecord[]>(() =>
    trustService.getInitialMembers()
  );
  const [subscriptions, setSubscriptions] = useState<SubscriptionInvoice[]>(() =>
    trustService.getInitialSubscriptions()
  );
  const [notifications, setNotifications] = useState<TrustNotification[]>(() =>
    trustService.getInitialNotifications()
  );
  const [funds, setFunds] = useState<TrustFund[]>(() =>
    trustService.getInitialFunds()
  );
  const [donations, setDonations] = useState<DonationRecord[]>(() =>
    trustService.getInitialDonations()
  );
  const [welfareApplications, setWelfareApplications] = useState<
    WelfareApplication[]
  >(() => trustService.getInitialWelfareApplications());
  const [events, setEvents] = useState<TrustEvent[]>(() =>
    trustService.getInitialEvents()
  );
  const [volunteers, setVolunteers] = useState<VolunteerProfile[]>(() =>
    trustService.getInitialVolunteers()
  );
  const [volunteerTasks, setVolunteerTasks] = useState<VolunteerTask[]>(() =>
    trustService.getInitialVolunteerTasks()
  );

  const [loading, setLoading] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [dataSource, setDataSource] = useState<DataSourceMode>('MOCK');

  const clearSyncError = useCallback(() => setSyncError(null), []);

  const refreshAll = useCallback(async () => {
    if (backendMode !== 'LIVE' || !token) {
      setDataSource('MOCK');
      setSyncError(null);
      return;
    }

    setLoading(true);
    setSyncError(null);
    try {
      const snapshot = await trustService.fetchLiveSnapshot(token);
      setMembers(snapshot.members);
      setSubscriptions(snapshot.subscriptions);
      setFunds(snapshot.funds);
      setDonations(snapshot.donations);
      setWelfareApplications(snapshot.welfare);
      setEvents(snapshot.events);
      setVolunteerTasks(snapshot.tasks);
      setNotifications(snapshot.notifications);
      setDataSource('LIVE');

      if (user?.email) {
        const matched = snapshot.members.find(
          (m) => m.email.toLowerCase() === user.email.toLowerCase()
        );
        if (matched) {
          updateCurrentProfile({
            membershipCode: matched.membershipCode,
            phone: matched.phone,
            city: matched.city,
            cityTa: matched.cityTa,
          });
        }
      }
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Failed to sync with Spring Boot backend';
      setSyncError(message);
      setDataSource('FALLBACK');
    } finally {
      setLoading(false);
    }
  }, [backendMode, token, user?.email, updateCurrentProfile]);

  useEffect(() => {
    if (backendMode === 'LIVE' && token && user) {
      void refreshAll();
    } else if (backendMode === 'MOCK') {
      setMembers(trustService.getInitialMembers());
      setSubscriptions(trustService.getInitialSubscriptions());
      setNotifications(trustService.getInitialNotifications());
      setFunds(trustService.getInitialFunds());
      setDonations(trustService.getInitialDonations());
      setWelfareApplications(trustService.getInitialWelfareApplications());
      setEvents(trustService.getInitialEvents());
      setVolunteerTasks(trustService.getInitialVolunteerTasks());
      setVolunteers(trustService.getInitialVolunteers());
      setDataSource('MOCK');
      setSyncError(null);
    }
  }, [backendMode, token, user?.email]);

  const unreadCount = useMemo(
    () => notifications.filter((item) => !item.read).length,
    [notifications]
  );

  const fetchDigitalCard = useCallback(
    async (memberId: string): Promise<ApiDigitalCardDto | null> => {
      if (!isLiveSession || !token) return null;
      try {
        return await mobileApiClient.members.getCard(memberId, token);
      } catch {
        return null;
      }
    },
    [isLiveSession, token]
  );

  const verifyMember = async (memberId: string) => {
    if (isLiveSession && token) {
      try {
        const updated = mapMemberDto(
          await mobileApiClient.members.verify(memberId, token)
        );
        setMembers((prev) =>
          prev.map((m) => (m.id === memberId ? updated : m))
        );
        setSyncError(null);
        return;
      } catch (err) {
        setSyncError(err instanceof Error ? err.message : 'Verification failed');
        return;
      }
    }
    setMembers((prev) =>
      prev.map((m) =>
        m.id === memberId
          ? { ...m, status: 'VERIFIED', rejectionReason: undefined }
          : m
      )
    );
  };

  const rejectMember = async (memberId: string, reason?: string) => {
    if (isLiveSession && token) {
      try {
        const updated = mapMemberDto(
          await mobileApiClient.members.reject(memberId, token)
        );
        setMembers((prev) =>
          prev.map((m) =>
            m.id === memberId
              ? {
                  ...updated,
                  status: 'REJECTED',
                  rejectionReason:
                    reason?.trim() || 'Incomplete verification details',
                }
              : m
          )
        );
        setSyncError(null);
        return;
      } catch (err) {
        setSyncError(err instanceof Error ? err.message : 'Rejection failed');
        return;
      }
    }
    setMembers((prev) =>
      prev.map((m) =>
        m.id === memberId
          ? {
              ...m,
              status: 'REJECTED',
              rejectionReason: reason?.trim() || 'Incomplete verification details',
            }
          : m
      )
    );
  };

  const updateMember = async (memberId: string, updates: UpdateMemberInput) => {
    if (isLiveSession && token) {
      try {
        const current = members.find((m) => m.id === memberId);
        const updated = mapMemberDto(
          await mobileApiClient.members.update(
            memberId,
            {
              fullName: updates.fullName ?? current?.fullName ?? '',
              fullNameTa: updates.fullNameTa ?? current?.fullNameTa,
              tier: updates.tier ?? current?.tier ?? 'REGULAR',
              city: updates.city ?? current?.city ?? '',
              cityTa: updates.cityTa ?? current?.cityTa,
              phone: updates.phone ?? current?.phone ?? '',
              bloodGroup: updates.bloodGroup ?? current?.bloodGroup,
              address: updates.address ?? current?.address,
              emergencyContactName:
                updates.emergencyContactName ?? current?.emergencyContactName,
              emergencyContactPhone:
                updates.emergencyContactPhone ?? current?.emergencyContactPhone,
            },
            token
          )
        );
        setMembers((prev) =>
          prev.map((m) => (m.id === memberId ? updated : m))
        );
        setSyncError(null);
        return;
      } catch (err) {
        setSyncError(err instanceof Error ? err.message : 'Update member failed');
        return;
      }
    }
    setMembers((prev) =>
      prev.map((m) => (m.id === memberId ? { ...m, ...updates } : m))
    );
  };

  const addMember = async (input: NewMemberInput): Promise<MemberRecord> => {
    if (isLiveSession && token) {
      const created = mapMemberDto(
        await mobileApiClient.members.create(
          {
            fullName: input.fullName.trim(),
            fullNameTa: input.fullNameTa.trim() || input.fullName.trim(),
            role: input.role,
            tier: input.tier,
            city: input.city.trim(),
            cityTa: input.city.trim(),
            phone: input.phone.trim(),
            email: input.email.trim(),
            bloodGroup: input.bloodGroup ?? 'O+',
            address: input.address?.trim() || undefined,
            emergencyContactName: input.emergencyContactName?.trim() || undefined,
            emergencyContactPhone: input.emergencyContactPhone?.trim() || undefined,
          },
          token
        )
      );
      setMembers((prev) => [created, ...prev]);
      setSyncError(null);
      return created;
    }

    const nextNumber = 530 + members.length;
    const prefix =
      input.role === 'VOLUNTEER' ? 'VOL' : input.role === 'DONOR' ? 'DON' : 'MEM';
    const membershipCode = `EM-${prefix}-${nextNumber}`;
    const created: MemberRecord = {
      id: `mem-${Date.now()}`,
      membershipCode,
      fullName: input.fullName.trim(),
      fullNameTa: input.fullNameTa.trim() || input.fullName.trim(),
      role: input.role,
      tier: input.tier,
      status: input.initialStatus ?? 'VERIFIED',
      city: input.city.trim(),
      cityTa: input.city.trim(),
      phone: input.phone.trim(),
      email: input.email.trim(),
      address: input.address?.trim() || input.city.trim(),
      emergencyContactName: input.emergencyContactName?.trim() || undefined,
      emergencyContactPhone: input.emergencyContactPhone?.trim() || undefined,
      joinedDate: new Date().toISOString().slice(0, 10),
      validUntil: '2027-12-31',
      bloodGroup: input.bloodGroup ?? 'O+',
      subscriptionStanding: 'CURRENT',
      qrToken: `EM-QR-${membershipCode}-2026`,
    };
    setMembers((prev) => [created, ...prev]);
    return created;
  };

  const subscribeToPlan = async (
    plan: SubscriptionPlan,
    memberCode: string,
    memberName: string,
    memberNameTa: string
  ): Promise<SubscriptionInvoice> => {
    if (isLiveSession && token) {
      try {
        const created = mapSubscriptionDto(
          await mobileApiClient.subscriptions.create(
            {
              memberCode,
              memberName,
              period: `${plan.titleEn} (2026)`,
              plan: plan.titleEn,
              amountInr: plan.amountInr,
              dueDate: '2026-12-31',
            },
            token
          )
        );
        setSubscriptions((prev) => [created, ...prev]);
        setSyncError(null);
        return created;
      } catch (err) {
        setSyncError(
          err instanceof Error ? err.message : 'Unable to create subscription'
        );
        throw err;
      }
    }

    const created: SubscriptionInvoice = {
      id: `sub-${Date.now()}`,
      memberCode,
      memberName,
      memberNameTa,
      periodEn: `${plan.titleEn} (2026)`,
      periodTa: `${plan.titleTa} (2026)`,
      planEn: plan.titleEn,
      planTa: plan.titleTa,
      amountInr: plan.amountInr,
      dueDate: '2026-12-31',
      status: 'DUE',
    };
    setSubscriptions((prev) => [created, ...prev]);
    return created;
  };

  const sendSubscriptionReminder = (invoice: SubscriptionInvoice) => {
    const reminder: TrustNotification = {
      id: `not-rem-${Date.now()}`,
      category: 'SUBSCRIPTION',
      titleEn: `Payment Reminder: ${invoice.periodEn}`,
      titleTa: `சந்தா நினைவூட்டல்: ${invoice.periodTa}`,
      bodyEn: `Reminder for ${invoice.memberName} (${invoice.memberCode}): ₹${invoice.amountInr} due on ${invoice.dueDate}.`,
      bodyTa: `${invoice.memberNameTa} (${invoice.memberCode}): ₹${invoice.amountInr} தொகை ${invoice.dueDate}-க்குள் செலுத்தவும்.`,
      timestampEn: 'Just now',
      timestampTa: 'இப்போது',
      read: false,
      targetRoute: 'Subscriptions',
    };
    setNotifications((prev) => [reminder, ...prev]);
  };

  const paySubscription = async (
    invoiceId: string,
    method = 'UPI'
  ): Promise<SubscriptionInvoice | undefined> => {
    if (isLiveSession && token) {
      try {
        const updated = mapSubscriptionDto(
          await mobileApiClient.subscriptions.pay(invoiceId, method, token)
        );
        setSubscriptions((prev) =>
          prev.map((inv) => (inv.id === invoiceId ? updated : inv))
        );
        setSyncError(null);
        return updated;
      } catch (err) {
        setSyncError(
          err instanceof Error ? err.message : 'Subscription payment failed'
        );
        return undefined;
      }
    }

    let updatedInvoice: SubscriptionInvoice | undefined;
    setSubscriptions((prev) =>
      prev.map((inv) => {
        if (inv.id !== invoiceId) return inv;
        updatedInvoice = {
          ...inv,
          status: 'PAID',
          paidDate: new Date().toISOString().slice(0, 10),
          receiptNo: trustService.generateReceiptNumber(inv.id, 'EM-RCP'),
          paymentMethod: method,
        };
        return updatedInvoice;
      })
    );
    return updatedInvoice;
  };

  const markNotificationRead = async (notificationId: string) => {
    if (isLiveSession && token) {
      try {
        await mobileApiClient.notifications.markRead(notificationId, token);
      } catch {
        // Optimistically update local read flag
      }
    }
    setNotifications((prev) =>
      prev.map((n) => (n.id === notificationId ? { ...n, read: true } : n))
    );
  };

  const markAllNotificationsRead = async () => {
    if (isLiveSession && token) {
      const unread = notifications.filter((n) => !n.read);
      await Promise.allSettled(
        unread.map((n) => mobileApiClient.notifications.markRead(n.id, token))
      );
    }
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const makeDonation = async (
    input: NewDonationInput
  ): Promise<DonationRecord | undefined> => {
    if (isLiveSession && token) {
      try {
        const record = mapDonationDto(
          await mobileApiClient.donations.create(
            {
              fundId: input.fundId,
              donorName: input.donorName,
              amountInr: input.amountInr,
              method: input.method,
              anonymous: input.anonymous,
            },
            token
          )
        );
        setDonations((prev) => [record, ...prev]);
        setFunds((prev) =>
          prev.map((f) =>
            f.id === input.fundId
              ? { ...f, raisedInr: f.raisedInr + input.amountInr }
              : f
          )
        );
        setSyncError(null);
        return record;
      } catch (err) {
        setSyncError(err instanceof Error ? err.message : 'Donation failed');
        return undefined;
      }
    }

    const targetFund = funds.find((f) => f.id === input.fundId);
    if (!targetFund) return undefined;

    const nowId = `${Date.now()}`;
    const record: DonationRecord = {
      id: `don-${nowId}`,
      receiptNo: trustService.generateReceiptNumber(nowId, 'EM-DON'),
      fundId: targetFund.id,
      fundTitleEn: targetFund.titleEn,
      fundTitleTa: targetFund.titleTa,
      category: targetFund.category,
      donorName: input.anonymous ? 'Well-Wisher' : input.donorName,
      donorNameTa: input.anonymous ? 'நல்லுள்ளம் கொண்டவர்' : input.donorNameTa,
      amountInr: input.amountInr,
      date: new Date().toISOString().slice(0, 10),
      method: input.method,
      anonymous: input.anonymous,
    };

    setFunds((prev) =>
      prev.map((f) =>
        f.id === targetFund.id
          ? { ...f, raisedInr: f.raisedInr + input.amountInr }
          : f
      )
    );
    setDonations((prev) => [record, ...prev]);
    return record;
  };

  const submitWelfareApplication = async (
    input: NewWelfareInput
  ): Promise<WelfareApplication> => {
    if (isLiveSession && token) {
      try {
        const created = mapWelfareDto(
          await mobileApiClient.welfare.submit(
            {
              applicantName: input.applicantName.trim(),
              category: input.category,
              title: input.titleEn.trim(),
              description: input.descriptionEn.trim(),
              requestedInr: input.requestedInr,
              city: input.city.trim(),
            },
            token
          )
        );
        setWelfareApplications((prev) => [created, ...prev]);
        setSyncError(null);
        return created;
      } catch (err) {
        setSyncError(
          err instanceof Error ? err.message : 'Welfare submission failed'
        );
        throw err;
      }
    }

    const nextCode = 107 + welfareApplications.length;
    const today = new Date().toISOString().slice(0, 10);
    const created: WelfareApplication = {
      id: `wel-${Date.now()}`,
      caseCode: `EM-WLF-2026-${nextCode}`,
      applicantId: input.applicantId,
      applicantName: input.applicantName.trim(),
      applicantNameTa: input.applicantNameTa.trim() || input.applicantName.trim(),
      category: input.category,
      titleEn: input.titleEn.trim(),
      titleTa: input.titleEn.trim(),
      descriptionEn: input.descriptionEn.trim(),
      descriptionTa: input.descriptionEn.trim(),
      requestedInr: input.requestedInr,
      city: input.city.trim(),
      cityTa: input.city.trim(),
      submittedDate: today,
      status: 'PENDING',
      history: [
        {
          status: 'PENDING',
          date: today,
          noteEn: 'Application submitted by applicant.',
          noteTa: 'விண்ணப்பதாரரால் விண்ணப்பம் சமர்ப்பிக்கப்பட்டது.',
          actor: input.applicantName.trim(),
        },
      ],
    };
    setWelfareApplications((prev) => [created, ...prev]);
    return created;
  };

  const updateWelfareStatus = async (
    applicationId: string,
    status: WelfareStatus,
    noteEn?: string,
    actor = 'Trust Administrator'
  ) => {
    if (isLiveSession && token) {
      try {
        const updated = mapWelfareDto(
          await mobileApiClient.welfare.updateStatus(
            applicationId,
            { status, reviewerNote: noteEn },
            token
          )
        );
        setWelfareApplications((prev) =>
          prev.map((app) => (app.id === applicationId ? updated : app))
        );
        setSyncError(null);
        return;
      } catch (err) {
        setSyncError(
          err instanceof Error ? err.message : 'Welfare status update failed'
        );
        throw err;
      }
    }

    setWelfareApplications((prev) =>
      prev.map((app) => {
        if (app.id !== applicationId) return app;
        const cleanNote =
          noteEn?.trim() || app.reviewerNoteEn || `Updated to ${status}`;
        const existingHistory = app.history ?? [
          {
            status: 'PENDING',
            date: app.submittedDate,
            noteEn: 'Application submitted.',
            noteTa: 'விண்ணப்பம் சமர்ப்பிக்கப்பட்டது.',
            actor: app.applicantName,
          },
        ];
        return {
          ...app,
          status,
          approvedInr:
            status === 'APPROVED' || status === 'DISBURSED'
              ? app.approvedInr ?? app.requestedInr
              : status === 'REJECTED'
              ? undefined
              : app.approvedInr,
          reviewerNoteEn: cleanNote,
          reviewerNoteTa: cleanNote,
          history: [
            ...existingHistory,
            {
              status,
              date: new Date().toISOString().slice(0, 10),
              noteEn: cleanNote,
              noteTa: cleanNote,
              actor,
            },
          ],
        };
      })
    );
  };

  const toggleEventRsvp = async (
    eventId: string,
    participant?: EventParticipant
  ) => {
    if (isLiveSession && token) {
      try {
        const updated = mapEventDto(
          await mobileApiClient.events.rsvp(eventId, token)
        );
        setEvents((prev) =>
          prev.map((evt) =>
            evt.id === eventId
              ? {
                  ...updated,
                  rsvped: true,
                  participants: participant
                    ? [participant, ...evt.participants]
                    : evt.participants,
                }
              : evt
          )
        );
        setSyncError(null);
        return;
      } catch (err) {
        setSyncError(err instanceof Error ? err.message : 'RSVP failed');
        return;
      }
    }

    setEvents((prev) =>
      prev.map((evt) => {
        if (evt.id !== eventId || evt.status !== 'UPCOMING') return evt;
        const nextRsvp = !evt.rsvped;
        let nextParticipants = evt.participants;
        if (participant) {
          if (nextRsvp) {
            const exists = evt.participants.some((p) => p.code === participant.code);
            nextParticipants = exists
              ? evt.participants
              : [participant, ...evt.participants];
          } else {
            nextParticipants = evt.participants.filter(
              (p) => p.code !== participant.code
            );
          }
        }
        return {
          ...evt,
          rsvped: nextRsvp,
          participants: nextParticipants,
          spotsFilled: Math.max(
            0,
            Math.min(
              evt.spotsTotal,
              participant
                ? nextParticipants.length
                : evt.spotsFilled + (nextRsvp ? 1 : -1)
            )
          ),
        };
      })
    );
  };

  const createEvent = async (input: NewEventInput): Promise<TrustEvent> => {
    if (isLiveSession && token) {
      const created = mapEventDto(
        await mobileApiClient.events.create(
          {
            type: input.type,
            title: input.titleEn.trim(),
            summary: input.summaryEn.trim(),
            date: input.date.trim(),
            location: input.locationEn.trim(),
            spotsTotal: input.spotsTotal,
          },
          token
        )
      );
      setEvents((prev) => [created, ...prev]);
      setSyncError(null);
      return created;
    }

    const created: TrustEvent = {
      id: `evt-${Date.now()}`,
      type: input.type,
      status: 'UPCOMING',
      titleEn: input.titleEn.trim(),
      titleTa: input.titleTa?.trim() || input.titleEn.trim(),
      summaryEn: input.summaryEn.trim(),
      summaryTa: input.summaryEn.trim(),
      date: input.date.trim(),
      locationEn: input.locationEn.trim(),
      locationTa: input.locationEn.trim(),
      spotsTotal: input.spotsTotal,
      spotsFilled: 0,
      rsvped: false,
      participants: [],
      assignedVolunteerIds: [],
    };
    setEvents((prev) => [created, ...prev]);
    return created;
  };

  const updateEvent = async (
    eventId: string,
    updates: Partial<NewEventInput> & { status?: EventStatus }
  ) => {
    if (isLiveSession && token) {
      try {
        const existing = events.find((e) => e.id === eventId);
        const updated = mapEventDto(
          await mobileApiClient.events.update(
            eventId,
            {
              type: updates.type ?? existing?.type ?? 'DRIVE',
              title: updates.titleEn ?? existing?.titleEn ?? '',
              summary: updates.summaryEn ?? existing?.summaryEn ?? '',
              date: updates.date ?? existing?.date ?? '',
              location: updates.locationEn ?? existing?.locationEn ?? '',
              spotsTotal: updates.spotsTotal ?? existing?.spotsTotal ?? 50,
            },
            token
          )
        );
        setEvents((prev) =>
          prev.map((evt) => (evt.id === eventId ? updated : evt))
        );
        setSyncError(null);
        return;
      } catch (err) {
        setSyncError(err instanceof Error ? err.message : 'Event update failed');
        return;
      }
    }

    setEvents((prev) =>
      prev.map((evt) =>
        evt.id === eventId
          ? {
              ...evt,
              ...updates,
              titleTa: updates.titleTa ?? updates.titleEn ?? evt.titleTa,
              locationTa: updates.locationEn ?? evt.locationTa,
              summaryTa: updates.summaryEn ?? evt.summaryTa,
            }
          : evt
      )
    );
  };

  const deleteEvent = (eventId: string) => {
    const previousEvents = events;
    setEvents((prev) => prev.filter((evt) => evt.id !== eventId));
    if (isLiveSession && token) {
      void mobileApiClient.events.remove(eventId, token).catch((err) => {
        setEvents(previousEvents);
        setSyncError(
          err instanceof Error ? err.message : 'Unable to delete event'
        );
      });
    }
  };

  const registerVolunteer = async (
    input: NewVolunteerInput
  ): Promise<VolunteerProfile> => {
    const code = `EM-VOL-${430 + volunteers.length}`;
    if (isLiveSession && token) {
      try {
        const createdTask = mapVolunteerTaskDto(
          await mobileApiClient.volunteers.createTask(
            {
              title: `Volunteer Orientation: ${input.fullName.trim()}`,
              driveName: input.skills[0] || 'Community Support',
              city: input.city.trim(),
              date: input.availability.trim() || 'Weekends',
              hoursEstimate: 3,
            },
            token
          )
        );
        setVolunteerTasks((prev) => [createdTask, ...prev]);
      } catch (err) {
        setSyncError(
          err instanceof Error ? err.message : 'Volunteer task sync failed'
        );
      }
    }

    const created: VolunteerProfile = {
      id: `vol-${Date.now()}`,
      volunteerCode: code,
      fullName: input.fullName.trim(),
      fullNameTa: input.fullNameTa?.trim() || input.fullName.trim(),
      city: input.city.trim(),
      cityTa: input.city.trim(),
      phone: input.phone.trim(),
      email: input.email.trim(),
      skills: input.skills.length > 0 ? input.skills : ['Community Support'],
      availability: input.availability.trim() || 'Weekends',
      hoursLogged: 0,
      eventsCompleted: 0,
      joinedDate: new Date().toISOString().slice(0, 10),
    };
    setVolunteers((prev) => [created, ...prev]);
    return created;
  };

  const assignVolunteerToEvent = async (
    volunteerId: string,
    eventId: string
  ) => {
    const vol = volunteers.find((v) => v.id === volunteerId);
    const evt = events.find((e) => e.id === eventId);
    if (!vol || !evt) return;

    if (isLiveSession && token) {
      try {
        const created = mapVolunteerTaskDto(
          await mobileApiClient.volunteers.createTask(
            {
              title: `Event Support: ${evt.titleEn}`,
              driveName: evt.titleEn,
              city: evt.locationEn,
              date: evt.date,
              hoursEstimate: 4,
            },
            token
          )
        );
        const assigned = mapVolunteerTaskDto(
          await mobileApiClient.volunteers.assignTask(
            created.id,
            vol.fullName,
            token
          )
        );
        setVolunteerTasks((prev) => [assigned, ...prev]);
        setSyncError(null);
      } catch (err) {
        setSyncError(
          err instanceof Error ? err.message : 'Volunteer assignment failed'
        );
      }
    } else {
      const newTask: VolunteerTask = {
        id: `vol-t-${Date.now()}`,
        eventId: evt.id,
        titleEn: `Event Support: ${evt.titleEn}`,
        titleTa: `நிகழ்வு உதவி: ${evt.titleTa}`,
        driveEn: evt.titleEn,
        driveTa: evt.titleTa,
        city: evt.locationEn,
        cityTa: evt.locationTa,
        date: evt.date,
        hoursEstimate: 4,
        status: 'ASSIGNED',
        assignedTo: vol.fullName,
      };
      setVolunteerTasks((prev) => [newTask, ...prev]);
    }

    setEvents((prev) =>
      prev.map((item) => {
        if (item.id !== eventId) return item;
        const already = item.assignedVolunteerIds.includes(volunteerId);
        return already
          ? item
          : {
              ...item,
              assignedVolunteerIds: [...item.assignedVolunteerIds, volunteerId],
            };
      })
    );
  };

  const acceptVolunteerTask = async (
    taskId: string,
    volunteerName: string
  ) => {
    if (isLiveSession && token) {
      try {
        const updated = mapVolunteerTaskDto(
          await mobileApiClient.volunteers.acceptTask(taskId, token)
        );
        setVolunteerTasks((prev) =>
          prev.map((task) => (task.id === taskId ? updated : task))
        );
        setSyncError(null);
        return;
      } catch (err) {
        setSyncError(
          err instanceof Error ? err.message : 'Failed to claim duty'
        );
        return;
      }
    }

    setVolunteerTasks((prev) =>
      prev.map((task) =>
        task.id === taskId
          ? { ...task, status: 'ASSIGNED', assignedTo: volunteerName }
          : task
      )
    );
  };

  const completeVolunteerTask = async (taskId: string) => {
    const target = volunteerTasks.find((t) => t.id === taskId);
    if (isLiveSession && token) {
      try {
        const updated = mapVolunteerTaskDto(
          await mobileApiClient.volunteers.completeTask(taskId, token)
        );
        setVolunteerTasks((prev) =>
          prev.map((task) => (task.id === taskId ? updated : task))
        );
        setSyncError(null);
      } catch (err) {
        setSyncError(
          err instanceof Error ? err.message : 'Failed to complete duty'
        );
        return;
      }
    } else {
      setVolunteerTasks((prev) =>
        prev.map((task) =>
          task.id === taskId ? { ...task, status: 'COMPLETED' } : task
        )
      );
    }

    if (target?.assignedTo) {
      setVolunteers((prev) =>
        prev.map((v) =>
          v.fullName.toLowerCase() === target.assignedTo?.toLowerCase()
            ? {
                ...v,
                hoursLogged: v.hoursLogged + target.hoursEstimate,
                eventsCompleted: v.eventsCompleted + 1,
              }
            : v
        )
      );
    }
  };

  const value = useMemo(
    () => ({
      members,
      subscriptionPlans: MOCK_SUBSCRIPTION_PLANS,
      subscriptions,
      notifications,
      funds,
      donations,
      welfareApplications,
      events,
      volunteers,
      volunteerTasks,
      unreadCount,
      loading,
      syncError,
      dataSource,
      refreshAll,
      clearSyncError,
      fetchDigitalCard,
      verifyMember,
      rejectMember,
      updateMember,
      addMember,
      subscribeToPlan,
      sendSubscriptionReminder,
      paySubscription,
      markNotificationRead,
      markAllNotificationsRead,
      makeDonation,
      submitWelfareApplication,
      updateWelfareStatus,
      toggleEventRsvp,
      createEvent,
      updateEvent,
      deleteEvent,
      registerVolunteer,
      assignVolunteerToEvent,
      acceptVolunteerTask,
      completeVolunteerTask,
    }),
    [
      members,
      subscriptions,
      notifications,
      funds,
      donations,
      welfareApplications,
      events,
      volunteers,
      volunteerTasks,
      unreadCount,
      loading,
      syncError,
      dataSource,
      refreshAll,
      clearSyncError,
    ]
  );

  return (
    <TrustDataContext.Provider value={value}>
      {children}
    </TrustDataContext.Provider>
  );
};

export const useTrustData = (): TrustDataContextValue => {
  const ctx = useContext(TrustDataContext);
  if (!ctx) {
    throw new Error('useTrustData must be used inside TrustDataProvider');
  }
  return ctx;
};
