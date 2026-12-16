import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  LayoutChangeEvent,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, Radius, Shadows } from '../constants/theme';
import { useResponsive } from '../constants/responsive';

const IS_WEB = Platform.OS === 'web';

const webSlideStyle: ViewStyle = IS_WEB
  ? ({
      transitionProperty: 'transform',
      transitionDuration: '260ms',
      transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
      willChange: 'transform',
    } as unknown as ViewStyle)
  : {};

const webPressStyle: ViewStyle = IS_WEB
  ? ({
      transitionProperty: 'transform, opacity',
      transitionDuration: '140ms',
      transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
    } as unknown as ViewStyle)
  : {};

/**
 * Custom responsive bottom tab bar with a GPU-smooth sliding pill indicator
 * on Web and native-driver spring indicator on Android/iOS.
 */
export const AnimatedTabBar: React.FC<BottomTabBarProps> = ({
  state,
  descriptors,
  navigation,
}) => {
  const insets = useSafeAreaInsets();
  const { isSmallPhone } = useResponsive();
  const [barWidth, setBarWidth] = useState(0);

  const tabCount = state.routes.length;
  const tabWidth = barWidth > 0 && tabCount > 0 ? barWidth / tabCount : 0;

  const indicatorX = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (IS_WEB || tabWidth <= 0) return;
    Animated.spring(indicatorX, {
      toValue: state.index * tabWidth,
      damping: 20,
      stiffness: 200,
      mass: 0.75,
      useNativeDriver: true,
    }).start();
  }, [state.index, tabWidth, indicatorX]);

  const onLayoutBar = (e: LayoutChangeEvent) => {
    const nextW = e.nativeEvent.layout.width;
    if (nextW > 0 && nextW !== barWidth) {
      setBarWidth(nextW);
      if (!IS_WEB) {
        indicatorX.setValue(state.index * (nextW / Math.max(1, tabCount)));
      }
    }
  };

  return (
    <View
      onLayout={onLayoutBar}
      style={[
        styles.container,
        { paddingBottom: Math.max(8, insets.bottom) },
      ]}
    >
      {/* Sliding Emerald/Gold Active Indicator Pill */}
      {tabWidth > 0 ? (
        IS_WEB ? (
          <View
            pointerEvents="none"
            style={[
              styles.slidingSlot,
              webSlideStyle,
              {
                width: tabWidth,
                transform: [{ translateX: state.index * tabWidth }],
              },
            ]}
          >
            <View style={styles.slidingPill}>
              <View style={styles.goldTopAccent} />
            </View>
          </View>
        ) : (
          <Animated.View
            pointerEvents="none"
            style={[
              styles.slidingSlot,
              {
                width: tabWidth,
                transform: [{ translateX: indicatorX }],
              },
            ]}
          >
            <View style={styles.slidingPill}>
              <View style={styles.goldTopAccent} />
            </View>
          </Animated.View>
        )
      ) : null}

      {state.routes.map((route, index) => {
        const { options } = descriptors[route.key];
        const label =
          typeof options.tabBarLabel === 'string'
            ? options.tabBarLabel
            : options.title ?? route.name;
        const isFocused = state.index === index;
        const color = isFocused ? Colors.emerald800 : Colors.slate500;
        const badge = options.tabBarBadge;

        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });
          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        };

        return (
          <TabBarItem
            key={route.key}
            label={label}
            color={color}
            focused={isFocused}
            badge={badge}
            compact={isSmallPhone}
            renderIcon={() =>
              options.tabBarIcon
                ? options.tabBarIcon({
                    focused: isFocused,
                    color,
                    size: isSmallPhone ? 19 : 21,
                  })
                : null
            }
            onPress={onPress}
            accessibilityLabel={options.tabBarAccessibilityLabel}
          />
        );
      })}
    </View>
  );
};

interface TabBarItemProps {
  label: string;
  color: string;
  focused: boolean;
  badge?: string | number;
  compact: boolean;
  renderIcon: () => React.ReactNode;
  onPress: () => void;
  accessibilityLabel?: string;
}

const TabBarItem: React.FC<TabBarItemProps> = ({
  label,
  color,
  focused,
  badge,
  compact,
  renderIcon,
  onPress,
  accessibilityLabel,
}) => {
  const pressScale = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    if (IS_WEB) return;
    Animated.spring(pressScale, {
      toValue: 0.92,
      stiffness: 300,
      damping: 20,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    if (IS_WEB) return;
    Animated.spring(pressScale, {
      toValue: 1,
      stiffness: 260,
      damping: 16,
      useNativeDriver: true,
    }).start();
  };

  const innerContent = (
    <>
      <View style={styles.iconBox}>
        {renderIcon()}
        {badge !== undefined ? (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{badge}</Text>
          </View>
        ) : null}
      </View>
      <Text
        numberOfLines={1}
        ellipsizeMode="tail"
        style={[
          styles.label,
          compact && styles.labelCompact,
          { color, fontWeight: focused ? '700' : '600' },
        ]}
      >
        {label}
      </Text>
    </>
  );

  if (IS_WEB) {
    return (
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityState={focused ? { selected: true } : {}}
        accessibilityLabel={accessibilityLabel ?? label}
        style={({ pressed }) => [
          styles.tabItem,
          webPressStyle,
          { transform: [{ scale: pressed ? 0.93 : 1 }] },
        ]}
      >
        <View style={styles.tabInner}>{innerContent}</View>
      </Pressable>
    );
  }

  return (
    <Pressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      accessibilityRole="button"
      accessibilityState={focused ? { selected: true } : {}}
      accessibilityLabel={accessibilityLabel ?? label}
      style={styles.tabItem}
    >
      <Animated.View
        style={[
          styles.tabInner,
          { transform: [{ scale: pressScale }] },
        ]}
      >
        {innerContent}
      </Animated.View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: Colors.white,
    borderTopWidth: 1,
    borderTopColor: Colors.slate200,
    paddingTop: 6,
    minHeight: 64,
    position: 'relative',
    ...Shadows.card,
  },
  slidingSlot: {
    position: 'absolute',
    top: 4,
    bottom: 6,
    left: 0,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  slidingPill: {
    width: '100%',
    height: '100%',
    borderRadius: Radius.lg,
    backgroundColor: Colors.emerald50,
    borderWidth: 1,
    borderColor: Colors.emerald100,
    alignItems: 'center',
    overflow: 'hidden',
  },
  goldTopAccent: {
    width: 24,
    height: 3,
    borderBottomLeftRadius: Radius.pill,
    borderBottomRightRadius: Radius.pill,
    backgroundColor: Colors.gold500,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 2,
  },
  tabInner: {
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    paddingVertical: 3,
  },
  iconBox: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -10,
    minWidth: 17,
    height: 17,
    borderRadius: Radius.pill,
    backgroundColor: Colors.danger,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    color: Colors.white,
    fontSize: 9.5,
    fontWeight: '700',
  },
  label: {
    fontSize: 10.5,
    marginTop: 2,
    textAlign: 'center',
  },
  labelCompact: {
    fontSize: 9.5,
  },
});
