import { UserRole } from '../types/domain';

export type ProtectedRouteName =
  | 'DigitalId'
  | 'Members'
  | 'Subscriptions'
  | 'Donations'
  | 'Welfare'
  | 'Events'
  | 'Volunteers'
  | 'Reports'
  | 'Alerts'
  | 'Settings'
  | 'AiAssistant';

export type RoleTabName =
  | 'Home'
  | 'Services'
  | 'Community'
  | 'Alerts'
  | 'Profile'
  | 'DigitalId'
  | 'Subscriptions'
  | 'Members'
  | 'Donations'
  | 'Welfare'
  | 'Volunteers'
  | 'Reports'
  | 'Events';

export interface RoleAccessPolicy {
  tabs: RoleTabName[];
  allowedRoutes: ProtectedRouteName[];
  permittedModuleIds: string[];
}

export const ROLE_ACCESS_POLICY: Record<UserRole, RoleAccessPolicy> = {
  ADMIN: {
    tabs: ['Home', 'Services', 'Members', 'Reports', 'Profile'],
    allowedRoutes: [
      'DigitalId',
      'Members',
      'Subscriptions',
      'Donations',
      'Welfare',
      'Events',
      'Volunteers',
      'Reports',
      'Alerts',
      'Settings',
      'AiAssistant',
    ],
    permittedModuleIds: [
      'ai-assistant',
      'members',
      'welfare',
      'subscriptions',
      'donations',
      'events',
      'volunteers',
      'reports',
      'digital-id',
    ],
  },
  MEMBER: {
    tabs: ['Home', 'Services', 'DigitalId', 'Community', 'Profile'],
    allowedRoutes: [
      'DigitalId',
      'Subscriptions',
      'Donations',
      'Events',
      'Alerts',
      'Settings',
    ],
    permittedModuleIds: ['digital-id', 'subscriptions', 'donations', 'events'],
  },
  DONOR: {
    tabs: ['Home', 'Services', 'Donations', 'Reports', 'Profile'],
    allowedRoutes: [
      'Donations',
      'Reports',
      'Events',
      'DigitalId',
      'Alerts',
      'Settings',
    ],
    permittedModuleIds: ['donations', 'reports', 'events', 'digital-id'],
  },
  BENEFICIARY: {
    tabs: ['Home', 'Services', 'Welfare', 'Alerts', 'Profile'],
    allowedRoutes: ['Welfare', 'Events', 'DigitalId', 'Alerts', 'Settings'],
    permittedModuleIds: ['welfare', 'events', 'digital-id'],
  },
  VOLUNTEER: {
    tabs: ['Home', 'Services', 'Volunteers', 'Events', 'Profile'],
    allowedRoutes: ['Volunteers', 'Events', 'DigitalId', 'Alerts', 'Settings'],
    permittedModuleIds: ['volunteers', 'events', 'digital-id'],
  },
};

export function isRoutePermitted(
  role: UserRole | undefined,
  route: ProtectedRouteName
): boolean {
  if (!role) return false;
  return ROLE_ACCESS_POLICY[role].allowedRoutes.includes(route);
}
