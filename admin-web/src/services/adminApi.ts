const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080/api/v1';

const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false';

export interface AuthResponse {
  token: string;
  email: string;
  fullName: string;
  role: string;
}

export const adminApi = {
  isMockMode: USE_MOCK,
  baseUrl: API_BASE_URL,

  async login(email: string, password: string): Promise<AuthResponse> {
    const res = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    if (!res.ok) {
      throw new Error('Authentication failed');
    }
    return res.json() as Promise<AuthResponse>;
  },

  async fetchJson<T>(path: string, token: string, init?: RequestInit): Promise<T> {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
        ...(init?.headers ?? {}),
      },
    });
    if (!res.ok) {
      throw new Error(`API error ${res.status}`);
    }
    return res.json() as Promise<T>;
  },
};
