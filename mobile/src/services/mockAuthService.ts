import { DEMO_PROFILES } from '../data/mockProfiles';
import { DemoUserProfile, UserRole } from '../types/domain';

export interface DemoAccountDescriptor {
  role: UserRole;
  email: string;
  memberCode: string;
  demoPasscodeHint: string;
}

/**
 * Prototype-only demo accounts. Not real user credentials or production auth.
 */
export const DEMO_LOGIN_ACCOUNTS: DemoAccountDescriptor[] = [
  {
    role: 'ADMIN',
    email: DEMO_PROFILES.ADMIN.email,
    memberCode: DEMO_PROFILES.ADMIN.membershipCode,
    demoPasscodeHint: 'demo1234',
  },
  {
    role: 'MEMBER',
    email: DEMO_PROFILES.MEMBER.email,
    memberCode: DEMO_PROFILES.MEMBER.membershipCode,
    demoPasscodeHint: 'demo1234',
  },
  {
    role: 'DONOR',
    email: DEMO_PROFILES.DONOR.email,
    memberCode: DEMO_PROFILES.DONOR.membershipCode,
    demoPasscodeHint: 'demo1234',
  },
  {
    role: 'BENEFICIARY',
    email: DEMO_PROFILES.BENEFICIARY.email,
    memberCode: DEMO_PROFILES.BENEFICIARY.membershipCode,
    demoPasscodeHint: 'demo1234',
  },
  {
    role: 'VOLUNTEER',
    email: DEMO_PROFILES.VOLUNTEER.email,
    memberCode: DEMO_PROFILES.VOLUNTEER.membershipCode,
    demoPasscodeHint: 'demo1234',
  },
];

const PROTOTYPE_DEMO_PASSCODE = 'demo1234';

export function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export function isValidIdentifier(value: string): boolean {
  const clean = value.trim();
  return isValidEmail(clean) || /^EM-[A-Z]{3}-\d{3,}$/i.test(clean);
}

export function isValidPhone(value: string): boolean {
  const digits = value.replace(/[^0-9]/g, '');
  return digits.length >= 10 && digits.length <= 13;
}

export type MockAuthResult =
  | { ok: true; profile: DemoUserProfile }
  | { ok: false; errorKey: string };

export function authenticateDemoAccount(
  identifier: string,
  password: string,
  registeredUsers: DemoUserProfile[] = []
): MockAuthResult {
  const cleanId = identifier.trim().toLowerCase();
  const cleanPass = password.trim();

  if (!cleanId || !isValidIdentifier(cleanId)) {
    return { ok: false, errorKey: 'login.invalidIdentifier' };
  }

  if (cleanPass.length < 6) {
    return { ok: false, errorKey: 'login.passwordMinLength' };
  }

  const allProfiles = [...Object.values(DEMO_PROFILES), ...registeredUsers];
  const matched = allProfiles.find(
    (p) =>
      p.email.toLowerCase() === cleanId ||
      p.membershipCode.toLowerCase() === cleanId
  );

  if (!matched) {
    return { ok: false, errorKey: 'login.accountNotFound' };
  }

  if (cleanPass !== PROTOTYPE_DEMO_PASSCODE) {
    return { ok: false, errorKey: 'login.wrongDemoPasscode' };
  }

  return { ok: true, profile: matched };
}
