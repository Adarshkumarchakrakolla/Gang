import { Animated, Easing, AccessibilityInfo } from 'react-native';

/**
 * GANG Motion System
 * Tactile, snappy, neo-brutalist animation constants and helper primitives.
 * Native-driven (useNativeDriver: true) for smooth 60fps performance on Android.
 */

export const MOTION = {
  timing: {
    micro: 90,
    fast: 140,
    standard: 220,
    entrance: 320,
    staggerDelay: 45,
    slow: 450,
  },
  spring: {
    snappy: {
      friction: 5,
      tension: 100,
      useNativeDriver: true,
    },
    tactile: {
      friction: 7,
      tension: 80,
      useNativeDriver: true,
    },
    gentle: {
      friction: 9,
      tension: 50,
      useNativeDriver: true,
    },
    bouncy: {
      friction: 4,
      tension: 120,
      useNativeDriver: true,
    },
  },
  scale: {
    pressed: 0.96,
    subtlePressed: 0.98,
    activeSelection: 1.03,
  },
} as const;

/**
 * Checks if the user has requested reduced motion in Android/iOS Accessibility settings.
 */
let isReducedMotionEnabled = false;
AccessibilityInfo.isReduceMotionEnabled().then((enabled) => {
  isReducedMotionEnabled = enabled;
});
AccessibilityInfo.addEventListener('reduceMotionChanged', (enabled) => {
  isReducedMotionEnabled = enabled;
});

export function getIsReducedMotion(): boolean {
  return isReducedMotionEnabled;
}

/**
 * Creates a standard staggered fade-in + slide-up animation.
 */
export function createStaggeredEntrance(
  animatedValues: { opacity: Animated.Value; translateY: Animated.Value }[],
  initialDelay = 0,
  staggerTime = MOTION.timing.staggerDelay
): Animated.CompositeAnimation {
  if (isReducedMotionEnabled) {
    // Instant appearance for reduced motion
    return Animated.parallel(
      animatedValues.flatMap(({ opacity, translateY }) => [
        Animated.timing(opacity, { toValue: 1, duration: 0, useNativeDriver: true }),
        Animated.timing(translateY, { toValue: 0, duration: 0, useNativeDriver: true }),
      ])
    );
  }

  const animations = animatedValues.map(({ opacity, translateY }, index) => {
    return Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: MOTION.timing.entrance,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.spring(translateY, {
        toValue: 0,
        ...MOTION.spring.gentle,
      }),
    ]);
  });

  return Animated.sequence([
    Animated.delay(initialDelay),
    Animated.stagger(staggerTime, animations),
  ]);
}

export const SPRING_CONFIGS = MOTION.spring;
