import {
  AppLanguage,
  DonationRecord,
  MemberRecord,
  SubscriptionInvoice,
  TrustEvent,
  TrustFund,
  WelfareApplication,
} from '../types/domain';

export interface TrustSnapshotData {
  members: MemberRecord[];
  subscriptions: SubscriptionInvoice[];
  funds: TrustFund[];
  donations: DonationRecord[];
  welfareApplications: WelfareApplication[];
  events: TrustEvent[];
}

export interface AssistantReply {
  text: string;
  isRefusal: boolean;
  matchedTopic: string;
}

const MUTATION_KEYWORDS = [
  'approve',
  'reject',
  'disburse',
  'verify',
  'delete',
  'remove',
  'edit',
  'modify',
  'update',
  'change',
  'mark paid',
  'pay ',
  'transfer',
  'create ',
  'cancel ',
  'ஒப்புதல்',
  'நிராகரி',
  'மாற்று',
  'நீக்கு',
  'செலுத்து',
];

/**
 * Simulated prototype assistant using predefined rules against local sample data.
 * Does NOT connect to a real LLM and NEVER mutates state or performs admin actions.
 */
export function generateSimulatedAssistantReply(
  rawQuery: string,
  data: TrustSnapshotData,
  language: AppLanguage
): AssistantReply {
  const q = rawQuery.trim().toLowerCase();

  // Strict read-only guardrail: block any request to approve, modify, or perform actions
  if (MUTATION_KEYWORDS.some((kw) => q.includes(kw))) {
    return {
      isRefusal: true,
      matchedTopic: 'READ_ONLY_GUARDRAIL',
      text:
        language === 'ta'
          ? 'பாதுகாப்பு வரம்பு (Read-Only): இந்த AI அறக்கட்டளை உதவியாளரால் விண்ணப்பங்களுக்கு ஒப்புதல் அளிக்கவோ, நிதிப் பதிவுகளை மாற்றவோ, சந்தா/நன்கொடைகளைச் செயலாக்கவோ முடியாது. நிர்வாக நடவடிக்கைகளை தொடர்புடைய தொகுதிகளில் நேரடியாகச் செய்யவும்.'
          : 'Read-Only Guardrail: I cannot approve or reject applications, modify financial records, or perform administrative actions. Please perform approvals or updates directly in the Members, Welfare, or Subscriptions screens.',
    };
  }

  // 1. Active members
  if (q.includes('member') || q.includes('உறுப்பினர்')) {
    const verified = data.members.filter((m) => m.status === 'VERIFIED').length;
    const pending = data.members.filter((m) => m.status === 'PENDING').length;
    return {
      isRefusal: false,
      matchedTopic: 'MEMBERS',
      text:
        language === 'ta'
          ? `[மாதிரி தரவு பதில்] தற்போது ${verified} சரிபார்க்கப்பட்ட செயலில் உள்ள உறுப்பினர்கள் உள்ளனர் (மொத்தம் ${data.members.length} பதிவுகள்; ${pending} விண்ணப்பம் சரிபார்ப்பு நிலுவையில் உள்ளது).`
          : `[Sample Data Response] We currently have ${verified} verified active members out of ${data.members.length} total member records (${pending} pending verification).`,
    };
  }

  // 2. Donations collected this month
  if (
    q.includes('donation') ||
    q.includes('collect') ||
    q.includes('fund') ||
    q.includes('zakat') ||
    q.includes('நன்கொடை') ||
    q.includes('நிதி')
  ) {
    const decDonations = data.donations.filter((d) =>
      d.date.startsWith('2026-12')
    );
    const decTotal = decDonations.reduce((acc, d) => acc + d.amountInr, 0);
    const allDonationsTotal = data.donations.reduce(
      (acc, d) => acc + d.amountInr,
      0
    );
    const poolTotal = data.funds.reduce((acc, f) => acc + f.raisedInr, 0);

    return {
      isRefusal: false,
      matchedTopic: 'DONATIONS',
      text:
        language === 'ta'
          ? `[மாதிரி தரவு பதில்] டிசம்பர் 2026-ல் ${decDonations.length} நன்கொடைகள் மூலம் ₹${decTotal.toLocaleString('en-IN')} திரட்டப்பட்டுள்ளது (பதிவான மொத்த நன்கொடைகள்: ₹${allDonationsTotal.toLocaleString('en-IN')}; அறக்கட்டளை நிதி இருப்பு: ₹${poolTotal.toLocaleString('en-IN')}).`
          : `[Sample Data Response] This month (Dec 2026), ₹${decTotal.toLocaleString('en-IN')} was collected across ${decDonations.length} recorded donations (total recorded donations: ₹${allDonationsTotal.toLocaleString('en-IN')}; cumulative fund pools: ₹${poolTotal.toLocaleString('en-IN')}).`,
    };
  }

  // 3. Pending welfare applications
  if (
    q.includes('welfare') ||
    q.includes('pending') ||
    q.includes('application') ||
    q.includes('நலத்திட்ட') ||
    q.includes('விண்ணப்பம்')
  ) {
    const pendingList = data.welfareApplications.filter(
      (w) => w.status === 'PENDING' || w.status === 'UNDER_REVIEW'
    );
    const details = pendingList
      .map((w) => `${w.caseCode} (${w.status}, ₹${w.requestedInr.toLocaleString('en-IN')})`)
      .join(', ');

    return {
      isRefusal: false,
      matchedTopic: 'WELFARE',
      text:
        language === 'ta'
          ? `[மாதிரி தரவு பதில்] தற்போது ${pendingList.length} நலத்திட்ட விண்ணப்பங்கள் நிலுவை / ஆய்வில் உள்ளன: ${details || 'ஏதுமில்லை'}.`
          : `[Sample Data Response] There are ${pendingList.length} welfare applications awaiting decision (Pending / Under Review): ${details || 'None'}.`,
    };
  }

  // 4. Overdue / due subscriptions
  if (
    q.includes('subscription') ||
    q.includes('overdue') ||
    q.includes('due') ||
    q.includes('சந்தா') ||
    q.includes('நிலுவை')
  ) {
    const overdue = data.subscriptions.filter((s) => s.status === 'OVERDUE');
    const due = data.subscriptions.filter((s) => s.status === 'DUE');
    const overdueText = overdue
      .map(
        (s) =>
          `${s.memberName} (${s.memberCode}) — ₹${s.amountInr.toLocaleString('en-IN')} (due ${s.dueDate})`
      )
      .join('; ');
    const dueText = due
      .map(
        (s) =>
          `${s.memberName} (${s.memberCode}) — ₹${s.amountInr.toLocaleString('en-IN')} (due ${s.dueDate})`
      )
      .join('; ');

    return {
      isRefusal: false,
      matchedTopic: 'SUBSCRIPTIONS',
      text:
        language === 'ta'
          ? `[மாதிரி தரவு பதில்] காலாவதியான சந்தா (${overdue.length}): ${overdueText || 'இல்லை'}. வரவிருக்கும் நிலுவை (${due.length}): ${dueText || 'இல்லை'}.`
          : `[Sample Data Response] Overdue subscriptions (${overdue.length}): ${overdueText || 'None'}. Upcoming due (${due.length}): ${dueText || 'None'}.`,
    };
  }

  // 5. Upcoming events
  if (
    q.includes('event') ||
    q.includes('coming') ||
    q.includes('camp') ||
    q.includes('drive') ||
    q.includes('நிகழ்வு') ||
    q.includes('முகாம்')
  ) {
    const upcoming = data.events.filter((e) => e.status === 'UPCOMING');
    const summary = upcoming
      .map(
        (e) =>
          `• ${language === 'ta' ? e.titleTa : e.titleEn} (${e.date}, ${
            language === 'ta' ? e.locationTa : e.locationEn
          })`
      )
      .join('\n');

    return {
      isRefusal: false,
      matchedTopic: 'EVENTS',
      text:
        language === 'ta'
          ? `[மாதிரி தரவு பதில்] ${upcoming.length} வரவிருக்கும் நிகழ்வுகள்:\n${summary}`
          : `[Sample Data Response] ${upcoming.length} upcoming trust events:\n${summary}`,
    };
  }

  // Fallback
  return {
    isRefusal: false,
    matchedTopic: 'HELP',
    text:
      language === 'ta'
        ? 'நான் மாதிரி தரவுகளின் அடிப்படையில் மட்டும் பதிலளிக்கும் முன்வரையறுக்கப்பட்ட உதவியாளர் (உண்மையான AI அல்ல). உறுப்பினர்கள், நன்கொடைகள், நிலுவை நலத்திட்டங்கள், காலாவதியான சந்தாக்கள் அல்லது வரவிருக்கும் நிகழ்வுகள் குறித்து கேளுங்கள்.'
        : 'I am a simulated prototype assistant using predefined sample-data responses (not a live AI model). Try asking about active members, monthly donations, pending welfare applications, overdue subscriptions, or upcoming events.',
  };
}
