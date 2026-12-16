import './src/i18n';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { MOBILE_SHELL_MAX_WIDTH, useResponsive } from './src/constants/responsive';
import { Colors } from './src/constants/theme';
import { AppProvider } from './src/store/AppContext';
import { TrustDataProvider } from './src/store/TrustDataContext';
import { RootNavigator } from './src/navigation/RootNavigator';

const ResponsiveMobileShell: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { isWideViewport } = useResponsive();

  if (!isWideViewport) {
    return <View style={styles.fullRoot}>{children}</View>;
  }

  return (
    <View style={styles.desktopBackdrop}>
      <View style={styles.mobileFrame}>{children}</View>
    </View>
  );
};

export default function App() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <TrustDataProvider>
          <StatusBar style="light" />
          <ResponsiveMobileShell>
            <RootNavigator />
          </ResponsiveMobileShell>
        </TrustDataProvider>
      </AppProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  fullRoot: {
    flex: 1,
    backgroundColor: Colors.ivory,
  },
  desktopBackdrop: {
    flex: 1,
    backgroundColor: '#E3ECE7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  mobileFrame: {
    flex: 1,
    width: '100%',
    maxWidth: MOBILE_SHELL_MAX_WIDTH,
    backgroundColor: Colors.ivory,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: Colors.slate200,
    overflow: 'hidden',
  },
});
