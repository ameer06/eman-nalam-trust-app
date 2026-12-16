import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Easing,
  Platform,
  Pressable,
  PressableProps,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useIsFocused } from '@react-navigation/native';
import { Colors } from '../constants/theme';

const IS_WEB = Platform.OS === 'web';
let keyframesInjected = false;

function ensureWebKeyframes() {
  if (!IS_WEB || keyframesInjected || typeof document === 'undefined') return;
  const style = document.createElement('style');
  style.id = 'eman-tab-motion-keyframes';
  style.textContent = `
    @keyframes emanTabEnter {
      0% {
        opacity: 0.86;
        transform: translate3d(0, 8px, 0);
      }
      100% {
        opacity: 1;
        transform: translate3d(0, 0, 0);
      }
    }
  `;
  document.head.appendChild(style);
  keyframesInjected = true;
}

/**
 * Zero-re-render entrance transition when switching tabs:
 * - On Web: triggers a GPU CSS keyframe animation directly on the DOM node (no extra React renders).
 * - On Android/iOS: native UI-thread driver animation.
 */
export function withTabMotion<P extends object>(
  WrappedComponent: React.ComponentType<P>
): React.FC<P> {
  const MotionScreen: React.FC<P> = (props) => {
    const isFocused = useIsFocused();
    const webRef = useRef<any>(null);
    const nativeOpacity = useRef(new Animated.Value(1)).current;
    const nativeTranslateY = useRef(new Animated.Value(0)).current;

    useEffect(() => {
      if (IS_WEB) {
        ensureWebKeyframes();
        const node = webRef.current as HTMLElement | null;
        if (!node) return;
        if (isFocused) {
          node.style.animation = 'none';
          // Force style flush once so CSS keyframe replays smoothly on tab focus
          void node.offsetHeight;
          node.style.animation =
            'emanTabEnter 210ms cubic-bezier(0.22, 1, 0.36, 1) forwards';
        } else {
          node.style.animation = 'none';
        }
        return;
      }

      if (isFocused) {
        nativeOpacity.setValue(0.84);
        nativeTranslateY.setValue(8);
        Animated.parallel([
          Animated.timing(nativeOpacity, {
            toValue: 1,
            duration: 180,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }),
          Animated.timing(nativeTranslateY, {
            toValue: 0,
            duration: 200,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }),
        ]).start();
      }
    }, [isFocused, nativeOpacity, nativeTranslateY]);

    if (IS_WEB) {
      return (
        <View ref={webRef} style={styles.motionContainer}>
          <WrappedComponent {...props} />
        </View>
      );
    }

    return (
      <Animated.View
        style={[
          styles.motionContainer,
          {
            opacity: nativeOpacity,
            transform: [{ translateY: nativeTranslateY }],
          },
        ]}
      >
        <WrappedComponent {...props} />
      </Animated.View>
    );
  };

  MotionScreen.displayName = `WithTabMotion(${
    WrappedComponent.displayName || WrappedComponent.name || 'Screen'
  })`;

  return MotionScreen;
}

export const MotionCard: React.FC<{
  index?: number;
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
}> = ({ style, children }) => {
  return <View style={style}>{children}</View>;
};

interface AnimatedPressableProps extends Omit<PressableProps, 'style'> {
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
}

export const AnimatedPressable: React.FC<AnimatedPressableProps> = ({
  style,
  children,
  onPressIn,
  onPressOut,
  ...rest
}) => {
  const pressScale = useRef(new Animated.Value(1)).current;

  const handleIn: PressableProps['onPressIn'] = (e) => {
    if (!IS_WEB) {
      Animated.spring(pressScale, {
        toValue: 0.975,
        stiffness: 280,
        damping: 20,
        useNativeDriver: true,
      }).start();
    }
    onPressIn?.(e);
  };

  const handleOut: PressableProps['onPressOut'] = (e) => {
    if (!IS_WEB) {
      Animated.spring(pressScale, {
        toValue: 1,
        stiffness: 240,
        damping: 16,
        useNativeDriver: true,
      }).start();
    }
    onPressOut?.(e);
  };

  if (IS_WEB) {
    return (
      <Pressable
        onPressIn={handleIn}
        onPressOut={handleOut}
        style={({ pressed }) => [
          style,
          {
            transition: 'transform 130ms cubic-bezier(0.22, 1, 0.36, 1)',
            transform: [{ scale: pressed ? 0.98 : 1 }],
          } as unknown as ViewStyle,
        ]}
        {...rest}
      >
        {children}
      </Pressable>
    );
  }

  return (
    <Pressable onPressIn={handleIn} onPressOut={handleOut} {...rest}>
      <Animated.View style={[style, { transform: [{ scale: pressScale }] }]}>
        {children}
      </Animated.View>
    </Pressable>
  );
};

interface AnimatedTabIconProps {
  name: keyof typeof Ionicons.glyphMap;
  color: string;
  size: number;
  focused: boolean;
}

export const AnimatedTabIcon: React.FC<AnimatedTabIconProps> = ({
  name,
  color,
  size,
  focused,
}) => {
  const anim = useRef(new Animated.Value(focused ? 1 : 0)).current;

  useEffect(() => {
    if (IS_WEB) return;
    Animated.spring(anim, {
      toValue: focused ? 1 : 0,
      friction: 8,
      tension: 140,
      useNativeDriver: true,
    }).start();
  }, [focused, anim]);

  if (IS_WEB) {
    return (
      <View
        style={[
          styles.iconWrap,
          {
            transition: 'transform 200ms cubic-bezier(0.22, 1, 0.36, 1)',
            transform: [
              { scale: focused ? 1.12 : 1 },
              { translateY: focused ? -1.5 : 0 },
            ],
          } as unknown as ViewStyle,
        ]}
      >
        <Ionicons name={name} size={size} color={color} />
      </View>
    );
  }

  const scale = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.12],
  });
  const translateY = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -1.5],
  });

  return (
    <View style={styles.iconWrap}>
      <Animated.View style={{ transform: [{ scale }, { translateY }] }}>
        <Ionicons name={name} size={size} color={color} />
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  motionContainer: {
    flex: 1,
    backgroundColor: Colors.ivory,
  },
  iconWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 34,
    height: 24,
  },
});
