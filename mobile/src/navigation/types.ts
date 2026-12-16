export type AuthStackParamList = {
  Splash: undefined;
  Welcome: undefined;
  Login: undefined;
  Registration: undefined;
  RolePreview: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  Services: undefined;
  Community: undefined;
  Alerts: undefined;
  Profile: undefined;
  DigitalId: undefined;
  Subscriptions: undefined;
  Members: undefined;
  Donations: undefined;
  Welfare: undefined;
  Volunteers: undefined;
  Reports: undefined;
  Events: undefined;
};

export type RootStackParamList = {
  MainTabs: undefined;
  DigitalId: { memberId?: string } | undefined;
  Members: undefined;
  Subscriptions: undefined;
  Donations: undefined;
  Welfare: undefined;
  Events: undefined;
  Volunteers: undefined;
  Reports: undefined;
  Alerts: undefined;
  Settings: undefined;
  AiAssistant: undefined;
};
