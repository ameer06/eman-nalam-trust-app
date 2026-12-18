export type UserRole =
  | 'ADMIN'
  | 'MEMBER'
  | 'DONOR'
  | 'BENEFICIARY'
  | 'VOLUNTEER';

export type AppLanguage = 'en' | 'ta';

export type DataViewState = 'ready' | 'loading' | 'empty' | 'error';

export type MemberStatus = 'VERIFIED' | 'PENDING' | 'REJECTED' | 'INACTIVE';

export type MembershipTier = 'PATRON' | 'REGULAR' | 'YOUTH';

export type SubscriptionStatus = 'PAID' | 'DUE' | 'OVERDUE';

export type NotificationCategory = 'SUBSCRIPTION' | 'TRUST' | 'WELFARE' | 'EVENT';

export type FundCategory = 'ZAKAT' | 'SADAQAH' | 'EDUCATION' | 'MEDICAL' | 'RELIEF';

export type WelfareCategory = 'EDUCATION' | 'MEDICAL' | 'FINANCIAL' | 'EMERGENCY' | 'OTHER';

export type WelfareStatus = 'PENDING' | 'UNDER_REVIEW' | 'APPROVED' | 'REJECTED' | 'DISBURSED';

export type EventType = 'DRIVE' | 'CAMP' | 'MEETING' | 'CIRCULAR';

export type VolunteerTaskStatus = 'OPEN' | 'ASSIGNED' | 'COMPLETED';

export interface DemoUserProfile {
  id: string;
  fullName: string;
  fullNameTa: string;
  role: UserRole;
  membershipCode: string;
  email: string;
  phone: string;
  city: string;
  cityTa: string;
  address?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  joinedDate: string;
  verified: boolean;
}

export interface MemberRecord {
  id: string;
  membershipCode: string;
  fullName: string;
  fullNameTa: string;
  role: UserRole;
  tier: MembershipTier;
  status: MemberStatus;
  city: string;
  cityTa: string;
  phone: string;
  email: string;
  address?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  joinedDate: string;
  validUntil: string;
  bloodGroup: string;
  subscriptionStanding: 'CURRENT' | 'DUE';
  rejectionReason?: string;
  qrToken?: string;
}

export interface SubscriptionPlan {
  id: string;
  code: 'MONTHLY_REGULAR' | 'MONTHLY_YOUTH' | 'ANNUAL_REGULAR' | 'ANNUAL_PATRON';
  titleEn: string;
  titleTa: string;
  cycleEn: string;
  cycleTa: string;
  amountInr: number;
  benefitsEn: string;
  benefitsTa: string;
}

export interface SubscriptionInvoice {
  id: string;
  memberCode: string;
  memberName: string;
  memberNameTa: string;
  periodEn: string;
  periodTa: string;
  planEn: string;
  planTa: string;
  amountInr: number;
  dueDate: string;
  paidDate?: string;
  receiptNo?: string;
  paymentMethod?: string;
  status: SubscriptionStatus;
}

export interface TrustNotification {
  id: string;
  category: NotificationCategory;
  titleEn: string;
  titleTa: string;
  bodyEn: string;
  bodyTa: string;
  timestampEn: string;
  timestampTa: string;
  read: boolean;
  targetRoute?:
    | 'DigitalId'
    | 'Subscriptions'
    | 'Members'
    | 'Donations'
    | 'Welfare'
    | 'Events'
    | 'Volunteers'
    | 'Reports'
    | 'AiAssistant';
}

export interface TrustFund {
  id: string;
  category: FundCategory;
  titleEn: string;
  titleTa: string;
  targetInr: number;
  raisedInr: number;
  disbursedInr: number;
  beneficiariesCount: number;
}

export interface DonationRecord {
  id: string;
  receiptNo: string;
  fundId: string;
  fundTitleEn: string;
  fundTitleTa: string;
  category: FundCategory;
  donorName: string;
  donorNameTa: string;
  amountInr: number;
  date: string;
  method: string;
  anonymous: boolean;
}

export interface WelfareHistoryEntry {
  status: WelfareStatus;
  date: string;
  noteEn: string;
  noteTa: string;
  actor: string;
}

export interface WelfareApplication {
  id: string;
  caseCode: string;
  applicantId?: string;
  applicantName: string;
  applicantNameTa: string;
  category: WelfareCategory;
  titleEn: string;
  titleTa: string;
  descriptionEn: string;
  descriptionTa: string;
  requestedInr: number;
  approvedInr?: number;
  city: string;
  cityTa: string;
  submittedDate: string;
  status: WelfareStatus;
  reviewerNoteEn?: string;
  reviewerNoteTa?: string;
  history?: WelfareHistoryEntry[];
}

export type EventStatus = 'UPCOMING' | 'CLOSED' | 'CANCELLED';

export interface EventParticipant {
  id: string;
  name: string;
  nameTa: string;
  code: string;
  role: UserRole;
  registeredAt: string;
}

export interface TrustEvent {
  id: string;
  type: EventType;
  status: EventStatus;
  titleEn: string;
  titleTa: string;
  summaryEn: string;
  summaryTa: string;
  date: string;
  locationEn: string;
  locationTa: string;
  spotsTotal: number;
  spotsFilled: number;
  rsvped: boolean;
  participants: EventParticipant[];
  assignedVolunteerIds: string[];
}

export interface VolunteerProfile {
  id: string;
  volunteerCode: string;
  fullName: string;
  fullNameTa: string;
  city: string;
  cityTa: string;
  phone: string;
  email: string;
  skills: string[];
  availability: string;
  hoursLogged: number;
  eventsCompleted: number;
  joinedDate: string;
}

export interface VolunteerTask {
  id: string;
  eventId?: string;
  titleEn: string;
  titleTa: string;
  driveEn: string;
  driveTa: string;
  city: string;
  cityTa: string;
  date: string;
  hoursEstimate: number;
  status: VolunteerTaskStatus;
  assignedTo?: string;
}

export interface ModulePreviewItem {
  id: string;
  titleKey: string;
  subtitleKey: string;
  icon: string;
  phase: 2 | 3;
  routeName:
    | 'DigitalId'
    | 'Subscriptions'
    | 'Members'
    | 'Donations'
    | 'Welfare'
    | 'Events'
    | 'Volunteers'
    | 'Reports'
    | 'AiAssistant';
}
