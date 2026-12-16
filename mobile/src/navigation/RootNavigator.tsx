import React from 'react';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { Colors } from '../constants/theme';
import { ROLE_ACCESS_POLICY, RoleTabName } from '../config/roleAccess';
import { withRoleGuard } from '../components/RoleGuard';
import { AnimatedTabBar } from '../components/AnimatedTabBar';
import { AnimatedTabIcon, withTabMotion } from '../components/TabMotion';
import { useApp } from '../store/AppContext';
import { useTrustData } from '../store/TrustDataContext';
import { SplashScreen } from '../screens/SplashScreen';
import { WelcomeScreen } from '../screens/WelcomeScreen';
import { LoginScreen } from '../screens/LoginScreen';
import { RegistrationScreen } from '../screens/RegistrationScreen';
import { RoleAuthScreen } from '../screens/RoleAuthScreen';
import { HomeScreen } from '../screens/HomeScreen';
import { ServicesScreen } from '../screens/ServicesScreen';
import { CommunityScreen } from '../screens/CommunityScreen';
import { AlertsScreen } from '../screens/AlertsScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { DigitalIdScreen } from '../screens/DigitalIdScreen';
import { MembersScreen } from '../screens/MembersScreen';
import { SubscriptionsScreen } from '../screens/SubscriptionsScreen';
import { DonationsScreen } from '../screens/DonationsScreen';
import { WelfareScreen } from '../screens/WelfareScreen';
import { EventsScreen } from '../screens/EventsScreen';
import { VolunteersScreen } from '../screens/VolunteersScreen';
import { ReportsScreen } from '../screens/ReportsScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { AiAssistantScreen } from '../screens/AiAssistantScreen';
import type {
  AuthStackParamList,
  MainTabParamList,
  RootStackParamList,
} from './types';

const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();
const Stack = createNativeStackNavigator<RootStackParamList>();

// Protected Screen Wrappers
const GuardedDigitalId = withRoleGuard('DigitalId', DigitalIdScreen);
const GuardedMembers = withRoleGuard('Members', MembersScreen);
const GuardedSubscriptions = withRoleGuard('Subscriptions', SubscriptionsScreen);
const GuardedDonations = withRoleGuard('Donations', DonationsScreen);
const GuardedWelfare = withRoleGuard('Welfare', WelfareScreen);
const GuardedEvents = withRoleGuard('Events', EventsScreen);
const GuardedVolunteers = withRoleGuard('Volunteers', VolunteersScreen);
const GuardedReports = withRoleGuard('Reports', ReportsScreen);
const GuardedAlerts = withRoleGuard('Alerts', AlertsScreen);
const GuardedSettings = withRoleGuard('Settings', SettingsScreen);
const GuardedAiAssistant = withRoleGuard('AiAssistant', AiAssistantScreen);

const AppTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: Colors.ivory,
    card: Colors.white,
    text: Colors.slate900,
    primary: Colors.emerald700,
    border: Colors.slate200,
  },
};

const AuthNavigator: React.FC = () => {
  const { t } = useTranslation();

  return (
    <AuthStack.Navigator
      initialRouteName="Splash"
      screenOptions={{
        headerStyle: { backgroundColor: Colors.emerald800 },
        headerTintColor: Colors.white,
        headerTitleStyle: { fontWeight: '700' },
        animation: 'slide_from_right',
      }}
    >
      <AuthStack.Screen
        name="Splash"
        component={SplashScreen}
        options={{ headerShown: false }}
      />
      <AuthStack.Screen
        name="Welcome"
        component={WelcomeScreen}
        options={{ headerShown: false }}
      />
      <AuthStack.Screen
        name="Login"
        component={LoginScreen}
        options={{ title: t('login.title') }}
      />
      <AuthStack.Screen
        name="Registration"
        component={RegistrationScreen}
        options={{ title: t('registration.title') }}
      />
      <AuthStack.Screen
        name="RolePreview"
        component={RoleAuthScreen}
        options={{ title: t('auth.selectRole') }}
      />
    </AuthStack.Navigator>
  );
};

const TAB_REGISTRY: Record<
  RoleTabName,
  {
    component: React.ComponentType<any>;
    labelKey: string;
    icons: [keyof typeof Ionicons.glyphMap, keyof typeof Ionicons.glyphMap];
  }
> = {
  Home: {
    component: withTabMotion(HomeScreen),
    labelKey: 'tabs.home',
    icons: ['home', 'home-outline'],
  },
  Services: {
    component: withTabMotion(ServicesScreen),
    labelKey: 'tabs.services',
    icons: ['grid', 'grid-outline'],
  },
  Community: {
    component: withTabMotion(CommunityScreen),
    labelKey: 'tabs.community',
    icons: ['calendar', 'calendar-outline'],
  },
  Alerts: {
    component: withTabMotion(GuardedAlerts),
    labelKey: 'tabs.alerts',
    icons: ['notifications', 'notifications-outline'],
  },
  Profile: {
    component: withTabMotion(ProfileScreen),
    labelKey: 'tabs.profile',
    icons: ['person', 'person-outline'],
  },
  DigitalId: {
    component: withTabMotion(GuardedDigitalId),
    labelKey: 'tabs.digitalId',
    icons: ['qr-code', 'qr-code-outline'],
  },
  Subscriptions: {
    component: withTabMotion(GuardedSubscriptions),
    labelKey: 'tabs.subscriptions',
    icons: ['card', 'card-outline'],
  },
  Members: {
    component: withTabMotion(GuardedMembers),
    labelKey: 'tabs.members',
    icons: ['people', 'people-outline'],
  },
  Donations: {
    component: withTabMotion(GuardedDonations),
    labelKey: 'tabs.donations',
    icons: ['heart', 'heart-outline'],
  },
  Welfare: {
    component: withTabMotion(GuardedWelfare),
    labelKey: 'tabs.welfare',
    icons: ['medkit', 'medkit-outline'],
  },
  Volunteers: {
    component: withTabMotion(GuardedVolunteers),
    labelKey: 'tabs.volunteers',
    icons: ['hand-left', 'hand-left-outline'],
  },
  Reports: {
    component: withTabMotion(GuardedReports),
    labelKey: 'tabs.reports',
    icons: ['bar-chart', 'bar-chart-outline'],
  },
  Events: {
    component: withTabMotion(GuardedEvents),
    labelKey: 'tabs.events',
    icons: ['calendar', 'calendar-outline'],
  },
};

const MainTabs: React.FC = () => {
  const { t } = useTranslation();
  const { user } = useApp();
  const { unreadCount } = useTrustData();

  const roleTabs = ROLE_ACCESS_POLICY[user?.role ?? 'MEMBER'].tabs;

  return (
    <Tab.Navigator
      tabBar={(props) => <AnimatedTabBar {...props} />}
      screenOptions={({ route }) => ({
        headerShown: false,
        animation: 'none',
        tabBarActiveTintColor: Colors.emerald800,
        tabBarInactiveTintColor: Colors.slate500,
        tabBarStyle: {
          backgroundColor: Colors.white,
          borderTopColor: Colors.slate200,
          height: 66,
          paddingBottom: 8,
          paddingTop: 6,
        },
        tabBarLabelStyle: {
          fontSize: 10.5,
          fontWeight: '600',
          marginTop: 2,
        },
        tabBarIcon: ({ color, size, focused }) => {
          const entry = TAB_REGISTRY[route.name as RoleTabName];
          const [activeIcon, inactiveIcon] = entry.icons;
          return (
            <AnimatedTabIcon
              name={focused ? activeIcon : inactiveIcon}
              size={size}
              color={color}
              focused={focused}
            />
          );
        },
      })}
    >
      {roleTabs.map((tabName) => {
        const cfg = TAB_REGISTRY[tabName];
        const hasOwnHeroHeader =
          tabName === 'Home' ||
          tabName === 'Services' ||
          tabName === 'Community' ||
          tabName === 'Alerts' ||
          tabName === 'Profile';
        return (
          <Tab.Screen
            key={tabName}
            name={tabName as keyof MainTabParamList}
            component={cfg.component}
            options={{
              headerShown: !hasOwnHeroHeader,
              headerStyle: { backgroundColor: Colors.emerald800 },
              headerTintColor: Colors.white,
              headerTitleStyle: { fontWeight: '700' },
              title: t(cfg.labelKey),
              tabBarLabel: t(cfg.labelKey),
              tabBarBadge:
                tabName === 'Alerts' && unreadCount > 0 ? unreadCount : undefined,
            }}
          />
        );
      })}
    </Tab.Navigator>
  );
};

export const RootNavigator: React.FC = () => {
  const { user } = useApp();
  const { t } = useTranslation();

  return (
    <NavigationContainer theme={AppTheme}>
      {!user ? (
        <AuthNavigator />
      ) : (
        <Stack.Navigator
          screenOptions={{
            headerStyle: { backgroundColor: Colors.emerald800 },
            headerTintColor: Colors.white,
            headerTitleStyle: { fontWeight: '700' },
            animation: 'slide_from_right',
          }}
        >
          <Stack.Screen
            name="MainTabs"
            component={MainTabs}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="DigitalId"
            component={GuardedDigitalId}
            options={{ title: t('modules.digitalId') }}
          />
          <Stack.Screen
            name="Members"
            component={GuardedMembers}
            options={{ title: t('modules.members') }}
          />
          <Stack.Screen
            name="Subscriptions"
            component={GuardedSubscriptions}
            options={{ title: t('modules.subscriptions') }}
          />
          <Stack.Screen
            name="Donations"
            component={GuardedDonations}
            options={{ title: t('modules.donations') }}
          />
          <Stack.Screen
            name="Welfare"
            component={GuardedWelfare}
            options={{ title: t('modules.welfare') }}
          />
          <Stack.Screen
            name="Events"
            component={GuardedEvents}
            options={{ title: t('modules.events') }}
          />
          <Stack.Screen
            name="Volunteers"
            component={GuardedVolunteers}
            options={{ title: t('modules.volunteers') }}
          />
          <Stack.Screen
            name="Reports"
            component={GuardedReports}
            options={{ title: t('modules.reports') }}
          />
          <Stack.Screen
            name="Alerts"
            component={GuardedAlerts}
            options={{ title: t('alerts.title') }}
          />
          <Stack.Screen
            name="Settings"
            component={GuardedSettings}
            options={{ title: t('settings.title') }}
          />
          <Stack.Screen
            name="AiAssistant"
            component={GuardedAiAssistant}
            options={{ title: t('modules.aiAssistant') }}
          />
        </Stack.Navigator>
      )}
    </NavigationContainer>
  );
};
