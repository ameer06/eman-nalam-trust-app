const DEFAULT_API_BASE_URL =
  process.env.EXPO_PUBLIC_API_BASE_URL ?? 'http://localhost:8080/api/v1';

const INITIAL_USE_MOCK = process.env.EXPO_PUBLIC_USE_MOCK !== 'false';
const REQUEST_TIMEOUT_MS = 8000;

export interface MobileAuthResponse {
  token: string;
  email: string;
  fullName: string;
  role: string;
}

export interface ApiMemberDto {
  id: string;
  membershipCode: string;
  fullName: string;
  fullNameTa?: string | null;
  role: string;
  tier: string;
  status: string;
  city: string;
  cityTa?: string | null;
  phone: string;
  email: string;
  address?: string | null;
  emergencyContactName?: string | null;
  emergencyContactPhone?: string | null;
  joinedDate: string;
  validUntil: string;
  bloodGroup?: string | null;
  subscriptionStanding: string;
}

export interface ApiDigitalCardDto {
  memberId: string;
  membershipCode: string;
  fullName: string;
  fullNameTa?: string | null;
  role: string;
  tier: string;
  status: string;
  city: string;
  validUntil: string;
  bloodGroup?: string | null;
  qrPayload: string;
}

export interface ApiSubscriptionDto {
  id: string;
  memberCode: string;
  memberName: string;
  period: string;
  plan: string;
  amountInr: number;
  dueDate: string;
  paidDate?: string | null;
  receiptNo?: string | null;
  paymentMethod?: string | null;
  status: string;
}

export interface ApiFundDto {
  id: string;
  category: string;
  titleEn: string;
  titleTa: string;
  targetInr: number;
  raisedInr: number;
  disbursedInr: number;
  beneficiariesCount: number;
}

export interface ApiDonationDto {
  id: string;
  receiptNo: string;
  fundId: string;
  fundTitle: string;
  category: string;
  donorName: string;
  amountInr: number;
  date: string;
  method: string;
  anonymous: boolean;
}

export interface ApiWelfareDto {
  id: string;
  caseCode: string;
  applicantName: string;
  category: string;
  title: string;
  description: string;
  requestedInr: number;
  approvedInr?: number | null;
  city: string;
  submittedDate: string;
  status: string;
  reviewerNote?: string | null;
}

export interface ApiEventDto {
  id: string;
  type: string;
  title: string;
  summary: string;
  date: string;
  location: string;
  spotsTotal: number;
  spotsFilled: number;
}

export interface ApiVolunteerTaskDto {
  id: string;
  title: string;
  driveName: string;
  city: string;
  date: string;
  hoursEstimate: number;
  status: string;
  assignedTo?: string | null;
}

export interface ApiNotificationDto {
  id: string;
  category: string;
  titleEn: string;
  titleTa: string;
  bodyEn: string;
  bodyTa: string;
  createdLabel: string;
  read: boolean;
}

export interface ApiDashboardSummaryDto {
  totalMembers: number;
  verifiedMembers: number;
  totalFundsRaisedInr: number;
  totalDisbursedInr: number;
  pendingWelfareCount: number;
  paidSubscriptionsCount: number;
  totalSubscriptionsCount: number;
}

export class ApiError extends Error {
  readonly status: number;
  readonly fieldErrors: Record<string, string>;

  constructor(
    message: string,
    status = 0,
    fieldErrors: Record<string, string> = {}
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

async function parseErrorResponse(res: Response): Promise<ApiError> {
  try {
    const body = (await res.json()) as {
      message?: string;
      error?: string;
      fieldErrors?: Record<string, string>;
    };
    const message =
      body.message || body.error || `Server returned status ${res.status}`;
    return new ApiError(message, res.status, body.fieldErrors ?? {});
  } catch {
    return new ApiError(`Request failed (${res.status})`, res.status);
  }
}

async function executeRequest<T>(
  path: string,
  options: {
    token?: string | null;
    method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
    body?: unknown;
    baseUrl?: string;
  } = {}
): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (options.token) {
      headers.Authorization = `Bearer ${options.token}`;
    }

    const res = await fetch(`${options.baseUrl ?? DEFAULT_API_BASE_URL}${path}`, {
      method: options.method ?? 'GET',
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      signal: controller.signal,
    });

    if (!res.ok) {
      throw await parseErrorResponse(res);
    }
    if (res.status === 204) {
      return undefined as T;
    }
    return (await res.json()) as T;
  } catch (err) {
    if (err instanceof ApiError) {
      throw err;
    }
    if (err instanceof Error && err.name === 'AbortError') {
      throw new ApiError(
        'Backend request timed out. Switching/keeping mock demo fallback is available.',
        408
      );
    }
    throw new ApiError(
      err instanceof Error
        ? `Unable to reach backend (${err.message})`
        : 'Network error connecting to backend',
      0
    );
  } finally {
    clearTimeout(timeout);
  }
}

export const mobileApiClient = {
  isMockMode: INITIAL_USE_MOCK,
  baseUrl: DEFAULT_API_BASE_URL,

  async login(email: string, password: string): Promise<MobileAuthResponse> {
    return executeRequest<MobileAuthResponse>('/auth/login', {
      method: 'POST',
      body: { email, password },
    });
  },

  async register(payload: {
    fullName: string;
    fullNameTa?: string;
    email: string;
    password: string;
    role: string;
    city?: string;
    phone?: string;
    tier?: string;
    address?: string;
    emergencyContactName?: string;
    emergencyContactPhone?: string;
  }): Promise<MobileAuthResponse> {
    return executeRequest<MobileAuthResponse>('/auth/register', {
      method: 'POST',
      body: payload,
    });
  },

  async me(token: string): Promise<MobileAuthResponse> {
    return executeRequest<MobileAuthResponse>('/auth/me', { token });
  },

  async request<T>(
    path: string,
    token: string,
    init?: RequestInit
  ): Promise<T> {
    const method = (init?.method as 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE') ?? 'GET';
    const parsedBody =
      typeof init?.body === 'string' ? JSON.parse(init.body) : init?.body;
    return executeRequest<T>(path, { token, method, body: parsedBody });
  },

  members: {
    list: (token: string) => executeRequest<ApiMemberDto[]>('/members', { token }),
    getCard: (id: string, token: string) =>
      executeRequest<ApiDigitalCardDto>(`/members/${id}/card`, { token }),
    create: (payload: Record<string, unknown>, token: string) =>
      executeRequest<ApiMemberDto>('/members', { token, method: 'POST', body: payload }),
    update: (id: string, payload: Record<string, unknown>, token: string) =>
      executeRequest<ApiMemberDto>(`/members/${id}`, { token, method: 'PUT', body: payload }),
    verify: (id: string, token: string) =>
      executeRequest<ApiMemberDto>(`/members/${id}/verify`, { token, method: 'PATCH' }),
    reject: (id: string, token: string) =>
      executeRequest<ApiMemberDto>(`/members/${id}/reject`, { token, method: 'PATCH' }),
  },

  subscriptions: {
    list: (token: string) =>
      executeRequest<ApiSubscriptionDto[]>('/subscriptions', { token }),
    create: (payload: Record<string, unknown>, token: string) =>
      executeRequest<ApiSubscriptionDto>('/subscriptions', {
        token,
        method: 'POST',
        body: payload,
      }),
    pay: (id: string, paymentMethod: string, token: string) =>
      executeRequest<ApiSubscriptionDto>(`/subscriptions/${id}/pay`, {
        token,
        method: 'POST',
        body: { paymentMethod },
      }),
  },

  donations: {
    listFunds: (token: string) => executeRequest<ApiFundDto[]>('/funds', { token }),
    list: (token: string) => executeRequest<ApiDonationDto[]>('/donations', { token }),
    create: (payload: Record<string, unknown>, token: string) =>
      executeRequest<ApiDonationDto>('/donations', {
        token,
        method: 'POST',
        body: payload,
      }),
  },

  welfare: {
    list: (token: string) => executeRequest<ApiWelfareDto[]>('/welfare', { token }),
    submit: (payload: Record<string, unknown>, token: string) =>
      executeRequest<ApiWelfareDto>('/welfare', {
        token,
        method: 'POST',
        body: payload,
      }),
    updateStatus: (
      id: string,
      payload: { status: string; reviewerNote?: string; approvedInr?: number },
      token: string
    ) =>
      executeRequest<ApiWelfareDto>(`/welfare/${id}/status`, {
        token,
        method: 'PATCH',
        body: payload,
      }),
  },

  events: {
    list: (token: string) => executeRequest<ApiEventDto[]>('/events', { token }),
    create: (payload: Record<string, unknown>, token: string) =>
      executeRequest<ApiEventDto>('/events', { token, method: 'POST', body: payload }),
    update: (id: string, payload: Record<string, unknown>, token: string) =>
      executeRequest<ApiEventDto>(`/events/${id}`, {
        token,
        method: 'PUT',
        body: payload,
      }),
    rsvp: (id: string, token: string) =>
      executeRequest<ApiEventDto>(`/events/${id}/rsvp`, { token, method: 'POST' }),
    remove: (id: string, token: string) =>
      executeRequest<void>(`/events/${id}`, { token, method: 'DELETE' }),
  },

  volunteers: {
    listTasks: (token: string) =>
      executeRequest<ApiVolunteerTaskDto[]>('/volunteers/tasks', { token }),
    createTask: (payload: Record<string, unknown>, token: string) =>
      executeRequest<ApiVolunteerTaskDto>('/volunteers/tasks', {
        token,
        method: 'POST',
        body: payload,
      }),
    assignTask: (id: string, volunteerName: string, token: string) =>
      executeRequest<ApiVolunteerTaskDto>(`/volunteers/tasks/${id}/assign`, {
        token,
        method: 'PATCH',
        body: { volunteerName },
      }),
    acceptTask: (id: string, token: string) =>
      executeRequest<ApiVolunteerTaskDto>(`/volunteers/tasks/${id}/accept`, {
        token,
        method: 'POST',
      }),
    completeTask: (id: string, token: string) =>
      executeRequest<ApiVolunteerTaskDto>(`/volunteers/tasks/${id}/complete`, {
        token,
        method: 'POST',
      }),
  },

  notifications: {
    list: (token: string) =>
      executeRequest<ApiNotificationDto[]>('/notifications', { token }),
    markRead: (id: string, token: string) =>
      executeRequest<ApiNotificationDto>(`/notifications/${id}/read`, {
        token,
        method: 'PATCH',
      }),
  },

  reports: {
    getDashboardSummary: (token: string) =>
      executeRequest<ApiDashboardSummaryDto>('/dashboard/summary', { token }),
  },
};
