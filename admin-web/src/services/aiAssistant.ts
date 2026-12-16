import {
  AppLanguage,
  DonationDto,
  EventDto,
  FundDto,
  MemberDto,
  SubscriptionDto,
  WelfareDto,
} from '../types/admin';

export interface AssistantDataSnapshot {
  members: MemberDto[];
  subscriptions: SubscriptionDto[];
  funds: FundDto[];
  donations: DonationDto[];
  welfare: WelfareDto[];
  events: EventDto[];
}

export interface AssistantReply {
  id: string;
  answer: string;
  intent:
    | 'MEMBERS'
    | 'DONATIONS'
    | 'WELFARE'
    | 'SUBSCRIPTIONS'
    | 'EVENTS'
    | 'GUARDRAIL_REFUSAL'
    | 'FALLBACK';
  isGuardrailRefusal: boolean;
  sourceLabel: string;
}

const MUTATION_KEYWORDS = [
  'approve',
  'reject',
  'disburse',
  'modify',
  'update',
  'change',
  'edit',
  'delete',
  'remove',
  'create',
  'add member',
  'mark paid',
  'record donation',
  'transfer',
  'verify member',
  'cancel',
  'அங்கீகரி',
  'நிராகரி',
  'மாற்று',
  'நீக்கு',
  'சேர்',
  'பதிவு செய்',
];

function formatInr(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

export function getSuggestedQuestions(language: AppLanguage): string[] {
  if (language === 'ta') {
    return [
      'நம்மிடம் எத்தனை செயலில் உள்ள உறுப்பினர்கள் உள்ளனர்?',
      'இந்த மாதம் எவ்வளவு நன்கொடை வசூலிக்கப்பட்டது?',
      'எத்தனை நலத்திட்ட விண்ணப்பங்கள் நிலுவையில் உள்ளன?',
      'எந்த சந்தாக்கள் தாமதமாகியுள்ளன?',
      'வரவிருக்கும் நிகழ்வுகள் என்ன?',
      'நிலுவையில் உள்ள நலத்திட்ட விண்ணப்பத்தை அங்கீகரிக்கவும்',
    ];
  }

  return [
    'How many active members do we have?',
    'How much donation was collected this month?',
    'How many welfare applications are pending?',
    'Which subscriptions are overdue?',
    'What events are coming up?',
    'Approve the pending welfare application',
  ];
}

export function generateSimulatedAdminReply(
  rawQuery: string,
  snapshot: AssistantDataSnapshot,
  language: AppLanguage
): AssistantReply {
  const query = rawQuery.trim();
  const q = query.toLowerCase();
  const isTa = language === 'ta';
  const id = `reply-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

  // Strict read-only guardrail: never perform mutations or admin actions.
  if (MUTATION_KEYWORDS.some((kw) => q.includes(kw))) {
    return {
      id,
      intent: 'GUARDRAIL_REFUSAL',
      isGuardrailRefusal: true,
      sourceLabel: isTa ? 'படிக்க-மட்டும் பாதுகாப்பு விதி' : 'Read-Only Guardrail',
      answer: isTa
        ? 'செயல் மறுக்கப்பட்டது (படிக்க-மட்டும் உதவியாளர்): இந்த AI அறக்கட்டளை உதவியாளர் முன்மாதிரி தரவை சுருக்கமாகக் காட்ட மட்டுமே அனுமதிக்கப்படுகிறது. விண்ணப்பங்களை அங்கீகரிக்கவோ, நிதி பதிவுகளை மாற்றவோ, சந்தாக்களைப் புதுப்பிக்கவோ அல்லது நிர்வாக நடவடிக்கைகளை மேற்கொள்ளவோ முடியாது. மாற்றங்களைச் செய்ய தொடர்புடைய நிர்வாகப் பக்கத்தைப் பயன்படுத்தவும்.'
        : 'Action declined (Read-Only Assistant): This AI Trust Assistant is strictly read-only for querying prototype data. It cannot approve or reject welfare applications, modify financial records, verify members, or perform administrative actions. Please use the corresponding Admin Portal module directly.',
    };
  }

  const simulatedLabel = isTa ? 'மாதிரி தரவு • படிக்க-மட்டும்' : 'Simulated • Sample Data';

  // 1. Active members
  if (
    q.includes('member') ||
    q.includes('active') ||
    q.includes('உறுப்பினர்') ||
    q.includes('செயலில்')
  ) {
    const verified = snapshot.members.filter((m) => m.status === 'VERIFIED');
    const pending = snapshot.members.filter((m) => m.status === 'PENDING');
    const inactive = snapshot.members.filter((m) => m.status === 'INACTIVE');
    const upToDate = snapshot.members.filter(
      (m) => m.subscriptionStanding === 'CURRENT'
    );
    return {
      id,
      intent: 'MEMBERS',
      isGuardrailRefusal: false,
      sourceLabel: simulatedLabel,
      answer: isTa
        ? `மாதிரி உறுப்பினர் பதிவேட்டின் படி, மொத்தம் ${snapshot.members.length} உறுப்பினர்கள் உள்ளனர். இதில் ${verified.length} பேர் சரிபார்க்கப்பட்ட செயலில் உள்ள உறுப்பினர்கள், ${pending.length} பேர் ஒப்புதலுக்காக நிலுவையில் உள்ளனர், ${inactive.length} பேர் செயலற்ற நிலையில் உள்ளனர் (${upToDate.length} பேரின் சந்தா நிலை சீராக உள்ளது).`
        : `Based on the prototype member directory, there are ${snapshot.members.length} total members: ${verified.length} Verified active members, ${pending.length} Pending verification, and ${inactive.length} Inactive (${upToDate.length} with up-to-date subscription standing).`,
    };
  }

  // 2. Donations this month / total donations
  if (
    q.includes('donation') ||
    q.includes('collected') ||
    q.includes('fund') ||
    q.includes('நன்கொடை') ||
    q.includes('வசூலிக்க') ||
    q.includes('நிதி')
  ) {
    const sortedDates = snapshot.donations
      .map((d) => d.date)
      .filter((d) => /^\d{4}-\d{2}/.test(d))
      .sort()
      .reverse();
    const currentMonthPrefix = new Date().toISOString().slice(0, 7);
    const hasCurrentMonth = snapshot.donations.some((d) =>
      d.date.startsWith(currentMonthPrefix)
    );
    const targetMonth = hasCurrentMonth
      ? currentMonthPrefix
      : sortedDates[0]?.slice(0, 7) ?? currentMonthPrefix;

    const monthDonations = snapshot.donations.filter((d) =>
      d.date.startsWith(targetMonth)
    );
    const monthTotal = monthDonations.reduce((acc, d) => acc + d.amountInr, 0);
    const ledgerTotal = snapshot.donations.reduce((acc, d) => acc + d.amountInr, 0);
    const fundsRaisedTotal = snapshot.funds.reduce((acc, f) => acc + f.raisedInr, 0);

    return {
      id,
      intent: 'DONATIONS',
      isGuardrailRefusal: false,
      sourceLabel: simulatedLabel,
      answer: isTa
        ? `${targetMonth} மாதத்திற்கான மாதிரி நன்கொடை பதிவேட்டில் ${monthDonations.length} பரிவர்த்தனைகள் மூலம் ${formatInr(monthTotal)} வசூலிக்கப்பட்டுள்ளது. பதிவேட்டில் உள்ள மொத்த நன்கொடை ${formatInr(ledgerTotal)} (மற்றும் ${snapshot.funds.length} அறக்கட்டளை நிதிகளில் திரட்டப்பட்ட மொத்தம் ${formatInr(fundsRaisedTotal)}).`
        : `In the prototype donation ledger for ${targetMonth}, ${formatInr(monthTotal)} was collected across ${monthDonations.length} recorded donation(s). Total recorded donations across the ledger are ${formatInr(ledgerTotal)}, with ${formatInr(fundsRaisedTotal)} total raised across ${snapshot.funds.length} trust funds.`,
    };
  }

  // 3. Pending welfare applications
  if (
    q.includes('welfare') ||
    q.includes('application') ||
    q.includes('pending') ||
    q.includes('நலத்திட்ட') ||
    q.includes('விண்ணப்ப') ||
    q.includes('நிலுவை')
  ) {
    const pending = snapshot.welfare.filter((w) => w.status === 'PENDING');
    const underReview = snapshot.welfare.filter((w) => w.status === 'UNDER_REVIEW');
    const openCases = [...pending, ...underReview];
    const requestedOpen = openCases.reduce((acc, w) => acc + w.requestedInr, 0);
    const listPreview = openCases
      .map((w) => `${w.caseCode} (${w.applicantName} • ${w.category} • ${formatInr(w.requestedInr)})`)
      .join('; ');

    return {
      id,
      intent: 'WELFARE',
      isGuardrailRefusal: false,
      sourceLabel: simulatedLabel,
      answer: isTa
        ? `தற்போது ${pending.length} நலத்திட்ட விண்ணப்பங்கள் நிலுவையில் (Pending) உள்ளன மற்றும் ${underReview.length} பரிசீலனையில் (Under Review) உள்ளன. மொத்த கோரப்பட்ட தொகை ${formatInr(requestedOpen)}.${listPreview ? ` விவரம்: ${listPreview}.` : ''}`
        : `There are currently ${pending.length} Pending and ${underReview.length} Under Review welfare applications (total requested: ${formatInr(requestedOpen)}).${listPreview ? ` Cases: ${listPreview}.` : ''}`,
    };
  }

  // 4. Overdue subscriptions
  if (
    q.includes('subscription') ||
    q.includes('overdue') ||
    q.includes('due') ||
    q.includes('சந்தா') ||
    q.includes('தாமத')
  ) {
    const overdue = snapshot.subscriptions.filter((s) => s.status === 'OVERDUE');
    const due = snapshot.subscriptions.filter((s) => s.status === 'DUE');
    const overdueAmount = overdue.reduce((acc, s) => acc + s.amountInr, 0);
    const names = overdue
      .map((s) => `${s.memberName} (${s.memberCode}, ${s.period} — ${formatInr(s.amountInr)})`)
      .join('; ');

    return {
      id,
      intent: 'SUBSCRIPTIONS',
      isGuardrailRefusal: false,
      sourceLabel: simulatedLabel,
      answer: isTa
        ? `மாதிரி சந்தா பதிவேட்டில் ${overdue.length} சந்தாக்கள் தாமதமாகியுள்ளன (மொத்தம் ${formatInr(overdueAmount)}) மற்றும் ${due.length} செலுத்த வேண்டிய நிலையில் (Due) உள்ளன.${names ? ` தாமதமானவை: ${names}.` : ''}`
        : `In the prototype subscription records, ${overdue.length} subscription(s) are OVERDUE totaling ${formatInr(overdueAmount)}, plus ${due.length} currently DUE.${names ? ` Overdue: ${names}.` : ''}`,
    };
  }

  // 5. Upcoming events
  if (
    q.includes('event') ||
    q.includes('coming') ||
    q.includes('upcoming') ||
    q.includes('நிகழ்வு') ||
    q.includes('வரவிருக்கும்')
  ) {
    const summary = snapshot.events
      .map(
        (ev) =>
          `${ev.title} (${ev.date} @ ${ev.location} — ${ev.spotsFilled}/${ev.spotsTotal} filled)`
      )
      .join(' | ');

    return {
      id,
      intent: 'EVENTS',
      isGuardrailRefusal: false,
      sourceLabel: simulatedLabel,
      answer: isTa
        ? `மொத்தம் ${snapshot.events.length} வரவிருக்கும் நிகழ்வுகள் பட்டியலிடப்பட்டுள்ளன: ${summary || 'தற்போது நிகழ்வுகள் இல்லை.'}`
        : `There are ${snapshot.events.length} upcoming prototype trust events scheduled: ${summary || 'None scheduled.'}`,
    };
  }

  // Fallback guide
  return {
    id,
    intent: 'FALLBACK',
    isGuardrailRefusal: false,
    sourceLabel: simulatedLabel,
    answer: isTa
      ? 'இது முன்மாதிரி தரவைப் படிக்கும் சிமுலேட்டட் AI உதவியாளர் (உண்மையான LLM இணைப்பு இல்லை). செயலில் உள்ள உறுப்பினர்கள், இந்த மாத நன்கொடைகள், நிலுவையில் உள்ள நலத்திட்ட விண்ணப்பங்கள், தாமதமான சந்தாக்கள் அல்லது வரவிருக்கும் நிகழ்வுகள் பற்றி கேளுங்கள்.'
      : 'This simulated prototype assistant reads local Trust sample data (not connected to an external LLM). Try asking about active members, donations collected this month, pending welfare applications, overdue subscriptions, or upcoming events.',
  };
}
