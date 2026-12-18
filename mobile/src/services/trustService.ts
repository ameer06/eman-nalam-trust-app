import {
  MOCK_MEMBERS,
  MOCK_NOTIFICATIONS,
  MOCK_SUBSCRIPTIONS,
} from '../data/mockPhase2';
import {
  MOCK_DONATIONS,
  MOCK_EVENTS,
  MOCK_FUNDS,
  MOCK_VOLUNTEERS,
  MOCK_VOLUNTEER_TASKS,
  MOCK_WELFARE_APPLICATIONS,
} from '../data/mockPhase3';
import {
  ApiDonationDto,
  ApiEventDto,
  ApiFundDto,
  ApiMemberDto,
  ApiNotificationDto,
  ApiSubscriptionDto,
  ApiVolunteerTaskDto,
  ApiWelfareDto,
  mobileApiClient,
} from './apiClient';
import {
  DonationRecord,
  EventType,
  FundCategory,
  MemberRecord,
  MemberStatus,
  MembershipTier,
  NotificationCategory,
  SubscriptionInvoice,
  SubscriptionStatus,
  TrustEvent,
  TrustFund,
  TrustNotification,
  UserRole,
  VolunteerProfile,
  VolunteerTask,
  VolunteerTaskStatus,
  WelfareApplication,
  WelfareCategory,
  WelfareStatus,
} from '../types/domain';

function toUserRole(raw: string): UserRole {
  const upper = raw.toUpperCase();
  if (
    upper === 'ADMIN' ||
    upper === 'MEMBER' ||
    upper === 'DONOR' ||
    upper === 'BENEFICIARY' ||
    upper === 'VOLUNTEER'
  ) {
    return upper;
  }
  return 'MEMBER';
}

function toMemberStatus(raw: string): MemberStatus {
  const upper = raw.toUpperCase();
  if (upper === 'VERIFIED' || upper === 'PENDING') return upper;
  return 'REJECTED';
}

function toMembershipTier(raw: string): MembershipTier {
  const upper = raw.toUpperCase();
  if (upper === 'PATRON' || upper === 'YOUTH') return upper;
  return 'REGULAR';
}

function toSubscriptionStatus(raw: string): SubscriptionStatus {
  const upper = raw.toUpperCase();
  if (upper === 'PAID' || upper === 'OVERDUE') return upper;
  return 'DUE';
}

function toFundCategory(raw: string): FundCategory {
  const upper = raw.toUpperCase();
  if (
    upper === 'ZAKAT' ||
    upper === 'SADAQAH' ||
    upper === 'EDUCATION' ||
    upper === 'MEDICAL' ||
    upper === 'RELIEF'
  ) {
    return upper;
  }
  return 'SADAQAH';
}

function toWelfareCategory(raw: string): WelfareCategory {
  const upper = raw.toUpperCase();
  if (
    upper === 'EDUCATION' ||
    upper === 'MEDICAL' ||
    upper === 'FINANCIAL' ||
    upper === 'EMERGENCY'
  ) {
    return upper;
  }
  return 'OTHER';
}

function toWelfareStatus(raw: string): WelfareStatus {
  const upper = raw.toUpperCase();
  if (
    upper === 'PENDING' ||
    upper === 'UNDER_REVIEW' ||
    upper === 'APPROVED' ||
    upper === 'REJECTED' ||
    upper === 'DISBURSED'
  ) {
    return upper;
  }
  return 'PENDING';
}

function toEventType(raw: string): EventType {
  const upper = raw.toUpperCase();
  if (upper === 'CIRCULAR' || upper === 'ANNOUNCEMENT') return 'CIRCULAR';
  if (upper === 'DRIVE' || upper === 'CAMP') {
    return upper;
  }
  return 'MEETING';
}

function toVolunteerTaskStatus(raw: string): VolunteerTaskStatus {
  const upper = raw.toUpperCase();
  if (upper === 'ASSIGNED' || upper === 'COMPLETED') return upper;
  return 'OPEN';
}

function toNotificationCategory(raw: string): NotificationCategory {
  const upper = raw.toUpperCase();
  if (
    upper === 'SUBSCRIPTION' ||
    upper === 'WELFARE' ||
    upper === 'EVENT'
  ) {
    return upper;
  }
  return 'TRUST';
}

export function mapMemberDto(dto: ApiMemberDto): MemberRecord {
  return {
    id: dto.id,
    membershipCode: dto.membershipCode,
    fullName: dto.fullName,
    fullNameTa: dto.fullNameTa || dto.fullName,
    role: toUserRole(dto.role),
    tier: toMembershipTier(dto.tier),
    status: toMemberStatus(dto.status),
    city: dto.city,
    cityTa: dto.cityTa || dto.city,
    phone: dto.phone,
    email: dto.email,
    address: dto.address || dto.city,
    emergencyContactName: dto.emergencyContactName || undefined,
    emergencyContactPhone: dto.emergencyContactPhone || undefined,
    joinedDate: dto.joinedDate,
    validUntil: dto.validUntil,
    bloodGroup: dto.bloodGroup || 'O+',
    subscriptionStanding: dto.subscriptionStanding === 'DUE' ? 'DUE' : 'CURRENT',
    qrToken: `EM-QR-${dto.membershipCode}`,
  };
}

export function mapSubscriptionDto(dto: ApiSubscriptionDto): SubscriptionInvoice {
  return {
    id: dto.id,
    memberCode: dto.memberCode,
    memberName: dto.memberName,
    memberNameTa: dto.memberName,
    periodEn: dto.period,
    periodTa: dto.period,
    planEn: dto.plan,
    planTa: dto.plan,
    amountInr: dto.amountInr,
    dueDate: dto.dueDate,
    paidDate: dto.paidDate ?? undefined,
    receiptNo: dto.receiptNo ?? undefined,
    paymentMethod: dto.paymentMethod ?? undefined,
    status: toSubscriptionStatus(dto.status),
  };
}

export function mapFundDto(dto: ApiFundDto): TrustFund {
  return {
    id: dto.id,
    category: toFundCategory(dto.category),
    titleEn: dto.titleEn,
    titleTa: dto.titleTa,
    targetInr: dto.targetInr,
    raisedInr: dto.raisedInr,
    disbursedInr: dto.disbursedInr,
    beneficiariesCount: dto.beneficiariesCount,
  };
}

export function mapDonationDto(dto: ApiDonationDto): DonationRecord {
  return {
    id: dto.id,
    receiptNo: dto.receiptNo,
    fundId: dto.fundId,
    fundTitleEn: dto.fundTitle,
    fundTitleTa: dto.fundTitle,
    category: toFundCategory(dto.category),
    donorName: dto.donorName,
    donorNameTa: dto.anonymous ? 'நல்லுள்ளம் கொண்டவர்' : dto.donorName,
    amountInr: dto.amountInr,
    date: dto.date,
    method: dto.method,
    anonymous: dto.anonymous,
  };
}

export function mapWelfareDto(dto: ApiWelfareDto): WelfareApplication {
  return {
    id: dto.id,
    caseCode: dto.caseCode,
    applicantName: dto.applicantName,
    applicantNameTa: dto.applicantName,
    category: toWelfareCategory(dto.category),
    titleEn: dto.title,
    titleTa: dto.title,
    descriptionEn: dto.description,
    descriptionTa: dto.description,
    requestedInr: dto.requestedInr,
    approvedInr: dto.approvedInr ?? undefined,
    city: dto.city,
    cityTa: dto.city,
    submittedDate: dto.submittedDate,
    status: toWelfareStatus(dto.status),
    reviewerNoteEn: dto.reviewerNote ?? undefined,
    reviewerNoteTa: dto.reviewerNote ?? undefined,
  };
}

export function mapEventDto(dto: ApiEventDto): TrustEvent {
  return {
    id: dto.id,
    type: toEventType(dto.type),
    status: dto.spotsFilled >= dto.spotsTotal ? 'CLOSED' : 'UPCOMING',
    titleEn: dto.title,
    titleTa: dto.title,
    summaryEn: dto.summary,
    summaryTa: dto.summary,
    date: dto.date,
    locationEn: dto.location,
    locationTa: dto.location,
    spotsTotal: dto.spotsTotal,
    spotsFilled: dto.spotsFilled,
    rsvped: false,
    participants: [],
    assignedVolunteerIds: [],
  };
}

export function mapVolunteerTaskDto(dto: ApiVolunteerTaskDto): VolunteerTask {
  return {
    id: dto.id,
    titleEn: dto.title,
    titleTa: dto.title,
    driveEn: dto.driveName,
    driveTa: dto.driveName,
    city: dto.city,
    cityTa: dto.city,
    date: dto.date,
    hoursEstimate: dto.hoursEstimate,
    status: toVolunteerTaskStatus(dto.status),
    assignedTo: dto.assignedTo ?? undefined,
  };
}

export function mapNotificationDto(dto: ApiNotificationDto): TrustNotification {
  return {
    id: dto.id,
    category: toNotificationCategory(dto.category),
    titleEn: dto.titleEn,
    titleTa: dto.titleTa,
    bodyEn: dto.bodyEn,
    bodyTa: dto.bodyTa,
    timestampEn: dto.createdLabel,
    timestampTa: dto.createdLabel,
    read: dto.read,
  };
}

/**
 * Unified service facade supporting Prototype Mock Mode and Spring Boot REST APIs.
 */
export const trustService = {
  isMockMode: mobileApiClient.isMockMode,

  getInitialMembers(): MemberRecord[] {
    return MOCK_MEMBERS.map((m) => ({ ...m }));
  },

  getInitialSubscriptions(): SubscriptionInvoice[] {
    return MOCK_SUBSCRIPTIONS.map((s) => ({ ...s }));
  },

  getInitialNotifications(): TrustNotification[] {
    return MOCK_NOTIFICATIONS.map((n) => ({ ...n }));
  },

  getInitialFunds(): TrustFund[] {
    return MOCK_FUNDS.map((f) => ({ ...f }));
  },

  getInitialDonations(): DonationRecord[] {
    return MOCK_DONATIONS.map((d) => ({ ...d }));
  },

  getInitialWelfareApplications(): WelfareApplication[] {
    return MOCK_WELFARE_APPLICATIONS.map((w) => ({ ...w }));
  },

  getInitialEvents(): TrustEvent[] {
    return MOCK_EVENTS.map((e) => ({ ...e }));
  },

  getInitialVolunteerTasks(): VolunteerTask[] {
    return MOCK_VOLUNTEER_TASKS.map((t) => ({ ...t }));
  },

  getInitialVolunteers(): VolunteerProfile[] {
    return MOCK_VOLUNTEERS.map((v) => ({ ...v, skills: [...v.skills] }));
  },

  async fetchLiveSnapshot(token: string) {
    const results = await Promise.allSettled([
      mobileApiClient.members.list(token),
      mobileApiClient.subscriptions.list(token),
      mobileApiClient.donations.listFunds(token),
      mobileApiClient.donations.list(token),
      mobileApiClient.welfare.list(token),
      mobileApiClient.events.list(token),
      mobileApiClient.volunteers.listTasks(token),
      mobileApiClient.notifications.list(token),
    ]);

    const rejected = results.filter(
      (r): r is PromiseRejectedResult => r.status === 'rejected'
    );
    if (rejected.length === results.length) {
      throw rejected[0].reason instanceof Error
        ? rejected[0].reason
        : new Error('Unable to reach Spring Boot backend');
    }

    const pick = <T,>(idx: number, fallback: T): T => {
      const res = results[idx];
      return res.status === 'fulfilled' ? (res.value as T) : fallback;
    };

    return {
      members: pick(0, [] as ApiMemberDto[]).map(mapMemberDto),
      subscriptions: pick(1, [] as ApiSubscriptionDto[]).map(mapSubscriptionDto),
      funds: pick(2, [] as ApiFundDto[]).map(mapFundDto),
      donations: pick(3, [] as ApiDonationDto[]).map(mapDonationDto),
      welfare: pick(4, [] as ApiWelfareDto[]).map(mapWelfareDto),
      events: pick(5, [] as ApiEventDto[]).map(mapEventDto),
      tasks: pick(6, [] as ApiVolunteerTaskDto[]).map(mapVolunteerTaskDto),
      notifications: pick(7, [] as ApiNotificationDto[]).map(mapNotificationDto),
    };
  },

  generateReceiptNumber(seed: string, prefix = 'EM-RCP'): string {
    const suffix = seed.replace(/[^0-9]/g, '').slice(-4).padStart(4, '0');
    return `${prefix}-2026-${suffix}`;
  },
};
