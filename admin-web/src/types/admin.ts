export type AppLanguage = 'en' | 'ta';
export type ViewState = 'ready' | 'loading' | 'empty' | 'error';

export type AdminTab =
  | 'dashboard'
  | 'members'
  | 'subscriptions'
  | 'donations'
  | 'welfare'
  | 'events'
  | 'reports'
  | 'assistant';

export interface MemberDto {
  id: string;
  membershipCode: string;
  fullName: string;
  fullNameTa: string;
  role: 'ADMIN' | 'MEMBER' | 'DONOR' | 'BENEFICIARY' | 'VOLUNTEER';
  tier: 'PATRON' | 'REGULAR' | 'YOUTH';
  status: 'VERIFIED' | 'PENDING' | 'INACTIVE';
  city: string;
  address?: string;
  phone: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  email: string;
  joinedDate: string;
  subscriptionStanding: 'CURRENT' | 'DUE';
}

export interface SubscriptionDto {
  id: string;
  memberCode: string;
  memberName: string;
  period: string;
  plan: string;
  amountInr: number;
  dueDate: string;
  paidDate?: string;
  receiptNo?: string;
  status: 'PAID' | 'DUE' | 'OVERDUE';
}

export interface FundDto {
  id: string;
  category: 'ZAKAT' | 'SADAQAH' | 'EDUCATION' | 'MEDICAL' | 'RELIEF';
  titleEn: string;
  titleTa: string;
  targetInr: number;
  raisedInr: number;
  disbursedInr: number;
  beneficiariesCount: number;
}

export interface DonationDto {
  id: string;
  receiptNo: string;
  fundId: string;
  fundTitle: string;
  category: string;
  donorName: string;
  amountInr: number;
  date: string;
  method: string;
}

export interface WelfareDto {
  id: string;
  caseCode: string;
  applicantName: string;
  category: 'EDUCATION' | 'MEDICAL' | 'FINANCIAL' | 'EMERGENCY' | 'OTHER';
  title: string;
  requestedInr: number;
  approvedInr?: number;
  city: string;
  submittedDate: string;
  status: 'PENDING' | 'UNDER_REVIEW' | 'APPROVED' | 'REJECTED' | 'DISBURSED';
  reviewerNote?: string;
}

export interface EventDto {
  id: string;
  type: 'DRIVE' | 'CAMP' | 'MEETING' | 'CIRCULAR';
  title: string;
  date: string;
  location: string;
  spotsTotal: number;
  spotsFilled: number;
}

export interface MonthlyChartPoint {
  month: string;
  donationsInr: number;
  welfareInr: number;
  subscriptionsInr: number;
  totalMembers: number;
  newMembers: number;
}

export interface ActivityItem {
  id: string;
  type: 'MEMBER' | 'DONATION' | 'SUBSCRIPTION' | 'WELFARE' | 'EVENT' | 'VOLUNTEER';
  titleEn: string;
  titleTa: string;
  actor: string;
  timeAgo: string;
}
