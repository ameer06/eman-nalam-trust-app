import React, { createContext, useContext, useMemo, useState } from 'react';
import i18n from '../i18n';
import { DEMO_PROFILES } from '../data/mockProfiles';
import { mobileApiClient, MobileAuthResponse } from '../services/apiClient';
import { AppLanguage, DemoUserProfile, UserRole } from '../types/domain';

export type BackendMode = 'MOCK' | 'LIVE';

export interface NotificationPreferences {
  subscriptions: boolean;
  welfare: boolean;
  events: boolean;
}

export interface RegisterBackendInput {
  fullName: string;
  fullNameTa?: string;
  email: string;
  password: string;
  role: UserRole;
  phone?: string;
  city?: string;
  tier?: string;
  address?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
}

interface AppContextValue {
  user: DemoUserProfile | null;
  token: string | null;
  backendMode: BackendMode;
  authLoading: boolean;
  registeredUsers: DemoUserProfile[];
  language: AppLanguage;
  notificationPrefs: NotificationPreferences;
  showStateTester: boolean;
  setShowStateTester: (next: boolean) => void;
  setBackendMode: (mode: BackendMode) => void;
  signInAsRole: (role: UserRole) => void;
  signInWithProfile: (profile: DemoUserProfile, register?: boolean) => void;
  signInWithBackend: (email: string, password: string) => Promise<void>;
  registerWithBackend: (input: RegisterBackendInput) => Promise<void>;
  updateCurrentProfile: (
    updates: Partial<
      Pick<
        DemoUserProfile,
        | 'phone'
        | 'city'
        | 'cityTa'
        | 'address'
        | 'emergencyContactName'
        | 'emergencyContactPhone'
        | 'membershipCode'
      >
    >
  ) => void;
  toggleNotificationPref: (key: keyof NotificationPreferences) => void;
  signOut: () => void;
  setLanguage: (lang: AppLanguage) => void;
  toggleLanguage: () => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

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

function buildProfileFromAuth(
  res: MobileAuthResponse,
  extras?: Partial<
    Pick<
      DemoUserProfile,
      'phone' | 'city' | 'fullNameTa' | 'address' | 'emergencyContactName' | 'emergencyContactPhone'
    >
  >
): DemoUserProfile {
  const role = toUserRole(res.role);
  const demoFallback = DEMO_PROFILES[role];
  const matchedDemo = Object.values(DEMO_PROFILES).find(
    (p) => p.email.toLowerCase() === res.email.toLowerCase()
  );

  return {
    id: matchedDemo?.id ?? `usr-${res.email.toLowerCase()}`,
    fullName: res.fullName,
    fullNameTa: extras?.fullNameTa || matchedDemo?.fullNameTa || res.fullName,
    role,
    membershipCode:
      matchedDemo?.membershipCode ??
      demoFallback.membershipCode,
    email: res.email,
    phone: extras?.phone || matchedDemo?.phone || '+91 98400 00000',
    city: extras?.city || matchedDemo?.city || 'Chennai Central',
    cityTa: extras?.city || matchedDemo?.cityTa || 'சென்னை மத்திய கிளை',
    address: extras?.address || matchedDemo?.address,
    emergencyContactName:
      extras?.emergencyContactName || matchedDemo?.emergencyContactName,
    emergencyContactPhone:
      extras?.emergencyContactPhone || matchedDemo?.emergencyContactPhone,
    joinedDate: matchedDemo?.joinedDate ?? new Date().toISOString().slice(0, 10),
    verified: true,
  };
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<DemoUserProfile | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [backendMode, setBackendModeState] = useState<BackendMode>(
    mobileApiClient.isMockMode ? 'MOCK' : 'LIVE'
  );
  const [authLoading, setAuthLoading] = useState(false);
  const [registeredUsers, setRegisteredUsers] = useState<DemoUserProfile[]>([]);
  const [language, setLanguageState] = useState<AppLanguage>('en');
  const [showStateTester, setShowStateTester] = useState(false);
  const [notificationPrefs, setNotificationPrefs] =
    useState<NotificationPreferences>({
      subscriptions: true,
      welfare: true,
      events: true,
    });

  const setLanguage = (lang: AppLanguage) => {
    setLanguageState(lang);
    void i18n.changeLanguage(lang);
  };

  const toggleLanguage = () => {
    setLanguage(language === 'en' ? 'ta' : 'en');
  };

  const setBackendMode = (mode: BackendMode) => {
    setBackendModeState(mode);
    if (mode === 'MOCK') {
      setToken(null);
    }
  };

  const signInAsRole = (role: UserRole) => {
    setBackendModeState('MOCK');
    setToken(null);
    setUser(DEMO_PROFILES[role]);
  };

  const signInWithProfile = (profile: DemoUserProfile, register = false) => {
    setBackendModeState('MOCK');
    setToken(null);
    if (register) {
      setRegisteredUsers((prev) => [profile, ...prev]);
    }
    setUser(profile);
  };

  const signInWithBackend = async (email: string, password: string) => {
    setAuthLoading(true);
    try {
      const authRes = await mobileApiClient.login(email.trim(), password);
      setBackendModeState('LIVE');
      setToken(authRes.token);
      setUser(buildProfileFromAuth(authRes));
    } finally {
      setAuthLoading(false);
    }
  };

  const registerWithBackend = async (input: RegisterBackendInput) => {
    setAuthLoading(true);
    try {
      const authRes = await mobileApiClient.register({
        fullName: input.fullName.trim(),
        fullNameTa: input.fullNameTa?.trim() || undefined,
        email: input.email.trim(),
        password: input.password,
        role: input.role,
        city: input.city?.trim() || undefined,
        phone: input.phone?.trim() || undefined,
        tier: input.tier,
        address: input.address?.trim() || undefined,
        emergencyContactName: input.emergencyContactName?.trim() || undefined,
        emergencyContactPhone: input.emergencyContactPhone?.trim() || undefined,
      });
      setBackendModeState('LIVE');
      setToken(authRes.token);
      setUser(
        buildProfileFromAuth(authRes, {
          fullNameTa: input.fullNameTa?.trim(),
          phone: input.phone?.trim(),
          city: input.city?.trim(),
          address: input.address?.trim(),
          emergencyContactName: input.emergencyContactName?.trim(),
          emergencyContactPhone: input.emergencyContactPhone?.trim(),
        })
      );
    } finally {
      setAuthLoading(false);
    }
  };

  const updateCurrentProfile = (
    updates: Partial<
      Pick<
        DemoUserProfile,
        | 'phone'
        | 'city'
        | 'cityTa'
        | 'address'
        | 'emergencyContactName'
        | 'emergencyContactPhone'
        | 'membershipCode'
      >
    >
  ) => {
    setUser((prev) => (prev ? { ...prev, ...updates } : null));
  };

  const toggleNotificationPref = (key: keyof NotificationPreferences) => {
    setNotificationPrefs((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const signOut = () => {
    setUser(null);
    setToken(null);
  };

  const value = useMemo(
    () => ({
      user,
      token,
      backendMode,
      authLoading,
      registeredUsers,
      language,
      notificationPrefs,
      showStateTester,
      setShowStateTester,
      setBackendMode,
      signInAsRole,
      signInWithProfile,
      signInWithBackend,
      registerWithBackend,
      updateCurrentProfile,
      toggleNotificationPref,
      signOut,
      setLanguage,
      toggleLanguage,
    }),
    [user, token, backendMode, authLoading, registeredUsers, language, notificationPrefs, showStateTester]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useApp = (): AppContextValue => {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
};
