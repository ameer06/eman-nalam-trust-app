import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Image,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { Colors, Radius, Spacing, Typography } from '../constants/theme';
import type { AuthStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<AuthStackParamList, 'Splash'>;

export const SplashScreen: React.FC<Props> = ({ navigation }) => {
  const { t } = useTranslation();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.92)).current;

  useEffect(() => {
    const useNative = Platform.OS !== 'web';
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 650,
        useNativeDriver: useNative,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 6,
        useNativeDriver: useNative,
      }),
    ]).start();

    const timer = setTimeout(() => {
      navigation.replace('Welcome');
    }, 1800);

    return () => clearTimeout(timer);
  }, [fadeAnim, scaleAnim, navigation]);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.archTop} pointerEvents="none">
        <Svg width={260} height={180} viewBox="0 0 260 180">
          <Path
            d="M30 180 V84 C30 34 130 8 130 8 C130 8 230 34 230 84 V180"
            stroke="rgba(239, 224, 185, 0.18)"
            strokeWidth={2}
            fill="none"
          />
          <Path
            d="M55 180 V92 C55 52 130 28 130 28 C130 28 205 52 205 92 V180"
            stroke="rgba(200, 157, 60, 0.25)"
            strokeWidth={1.2}
            fill="none"
          />
        </Svg>
      </View>

      <Animated.View
        style={[
          styles.centerContent,
          { opacity: fadeAnim, transform: [{ scale: scaleAnim }] },
        ]}
      >
        <View style={styles.crestOuter}>
          <View style={styles.crestInner}>
            <Image
              source={require('../../assets/icon.png')}
              style={styles.crestImage}
              resizeMode="cover"
            />
          </View>
        </View>

        <Text style={styles.tamilTitle}>{t('brand.tamilName')}</Text>
        <Text style={styles.englishTitle}>{t('brand.name')}</Text>
        <View style={styles.goldRule} />
        <Text style={styles.trustName}>{t('brand.trustName')}</Text>
        <Text style={styles.tagline}>{t('brand.tagline')}</Text>
      </Animated.View>

      <View style={styles.footer}>
        <Pressable
          onPress={() => navigation.replace('Welcome')}
          style={({ pressed }) => [styles.skipBtn, pressed && styles.pressed]}
        >
          <Text style={styles.skipText}>{t('splash.enterNow')}</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.emerald900,
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.xxxl,
    paddingHorizontal: Spacing.xl,
  },
  archTop: {
    position: 'absolute',
    top: 40,
    alignItems: 'center',
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  crestOuter: {
    width: 112,
    height: 112,
    borderRadius: Radius.pill,
    borderWidth: 2,
    borderColor: Colors.gold500,
    backgroundColor: 'rgba(200, 157, 60, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xl,
  },
  crestInner: {
    width: 92,
    height: 92,
    borderRadius: Radius.pill,
    backgroundColor: Colors.emerald800,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.gold200,
    overflow: 'hidden',
  },
  crestImage: {
    width: 90,
    height: 90,
    borderRadius: 45,
  },
  tamilTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: Colors.gold200,
    marginBottom: Spacing.xs,
  },
  englishTitle: {
    fontSize: 30,
    fontWeight: '800',
    color: Colors.white,
    letterSpacing: 2,
  },
  goldRule: {
    width: 64,
    height: 2.5,
    backgroundColor: Colors.gold500,
    borderRadius: Radius.pill,
    marginVertical: Spacing.md,
  },
  trustName: {
    ...Typography.cardTitle,
    color: Colors.white,
    textAlign: 'center',
  },
  tagline: {
    ...Typography.caption,
    color: 'rgba(255, 255, 255, 0.78)',
    textAlign: 'center',
    marginTop: Spacing.xs,
  },
  footer: {
    width: '100%',
    alignItems: 'center',
  },
  skipBtn: {
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.sm + 2,
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: 'rgba(239, 224, 185, 0.4)',
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  skipText: {
    ...Typography.caption,
    color: Colors.gold200,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.82,
  },
});
