import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, BORDERS, SHADOWS, SPACING } from '../constants/theme';

export interface LoadingComponentProps {
  message?: string;
  subMessage?: string;
}

/**
 * 1. Pixel Progress Bar Loading View
 */
export const PixelProgressBarLoading: React.FC<LoadingComponentProps> = ({
  message = 'LOADING VIBE CHECK...',
  subMessage = 'Fetching campus gang data',
}) => {
  const [progress, setProgress] = useState(25);

  useEffect(() => {
    const timer = setInterval(() => {
      setProgress((prev) => (prev >= 95 ? 25 : prev + 15));
    }, 400);
    return () => clearInterval(timer);
  }, []);

  return (
    <View style={styles.cardContainer}>
      <Text style={styles.titleText}>{message}</Text>
      <View style={styles.pixelBarTrack}>
        <View style={[styles.pixelBarFill, { width: `${progress}%` }]} />
      </View>
      <Text style={styles.subText}>{subMessage}</Text>
    </View>
  );
};

/**
 * 2. Neo-Brutalist Card Skeleton Loading
 */
export const CardSkeletonLoading: React.FC<LoadingComponentProps> = () => {
  return (
    <View style={styles.cardContainer}>
      <View style={styles.skeletonHeaderRow}>
        <View style={styles.skeletonCircle} />
        <View style={styles.skeletonTextCol}>
          <View style={[styles.skeletonBar, { width: '70%' }]} />
          <View style={[styles.skeletonBar, { width: '40%', height: 10, marginTop: 6 }]} />
        </View>
      </View>
      <View style={[styles.skeletonBar, { width: '100%', height: 14, marginTop: 12 }]} />
      <View style={[styles.skeletonBar, { width: '85%', height: 14, marginTop: 6 }]} />
      <View style={[styles.skeletonBar, { width: '60%', height: 14, marginTop: 6 }]} />
    </View>
  );
};

/**
 * 3. AI Match Radar Pulsing Ring Loading
 */
export const CalculatingMatchLoading: React.FC<LoadingComponentProps> = ({
  message = 'CALCULATING COMPATIBILITY...',
  subMessage = 'Analyzing 10 Vibe Check answers across 8 parameters',
}) => {
  const [pulseAnim] = useState(() => new Animated.Value(1));

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.15,
          duration: 600,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, [pulseAnim]);

  return (
    <View style={styles.cardContainer}>
      <Animated.View style={[styles.pulseCircle, { transform: [{ scale: pulseAnim }] }]}>
        <Ionicons name="sparkles" size={24} color={COLORS.textPrimary} />
      </Animated.View>
      <Text style={styles.titleText}>{message}</Text>
      <Text style={styles.subText}>{subMessage}</Text>
    </View>
  );
};

/**
 * 4. Vanish Countdown Syncing Loading
 */
export const VanishCountdownTimerLoading: React.FC<LoadingComponentProps> = ({
  message = 'SYNCING 24H VANISH CLOCK...',
  subMessage = 'Securing temporary identity reveal window',
}) => {
  return (
    <View style={styles.cardContainer}>
      <View style={[styles.iconCircle, { backgroundColor: '#FEF3C7' }]}>
        <Ionicons name="hourglass" size={26} color="#B45309" />
      </View>
      <Text style={styles.titleText}>{message}</Text>
      <Text style={styles.subText}>{subMessage}</Text>
    </View>
  );
};

/**
 * 5. Campus Email Verification Loading
 */
export const VerifyingEmailLoading: React.FC<LoadingComponentProps> = ({
  message = 'VERIFYING @rguktn.ac.in...',
  subMessage = 'Checking RGUKT IIIT Nuzvid active student registry',
}) => {
  return (
    <View style={styles.cardContainer}>
      <View style={[styles.iconCircle, { backgroundColor: '#D1FAE5' }]}>
        <Ionicons name="mail" size={26} color="#065F46" />
      </View>
      <Text style={styles.titleText}>{message}</Text>
      <Text style={styles.subText}>{subMessage}</Text>
    </View>
  );
};

/**
 * 6. Mutual Approval Ballot Recording Loading
 */
export const SubmittingDecisionLoading: React.FC<LoadingComponentProps> = ({
  message = 'RECORDING MUTUAL APPROVAL...',
  subMessage = 'Validating ≥70% gang member threshold and locking choice',
}) => {
  return (
    <View style={styles.cardContainer}>
      <View style={[styles.iconCircle, { backgroundColor: '#EDE9FE' }]}>
        <Ionicons name="checkmark-done-circle" size={26} color="#6D28D9" />
      </View>
      <Text style={styles.titleText}>{message}</Text>
      <Text style={styles.subText}>{subMessage}</Text>
    </View>
  );
};

/**
 * Screen 42 Showcase Suite Component
 */
export const RetroLoadingSuite: React.FC = () => {
  return (
    <View style={styles.suiteWrapper}>
      <PixelProgressBarLoading />
      <CardSkeletonLoading />
      <CalculatingMatchLoading />
      <VanishCountdownTimerLoading />
      <VerifyingEmailLoading />
      <SubmittingDecisionLoading />
    </View>
  );
};

const styles = StyleSheet.create({
  suiteWrapper: {
    gap: SPACING.md,
  },
  cardContainer: {
    backgroundColor: COLORS.surface,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.lg,
    padding: SPACING.md,
    alignItems: 'center',
    ...SHADOWS.retro,
  },
  titleText: {
    fontSize: 12,
    fontWeight: '900',
    color: COLORS.textPrimary,
    letterSpacing: 0.5,
    marginTop: 8,
    textAlign: 'center',
  },
  subText: {
    fontSize: 10,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: 4,
    lineHeight: 14,
  },
  pixelBarTrack: {
    width: '100%',
    height: 14,
    backgroundColor: COLORS.surfaceDark,
    borderWidth: 2,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.sm,
    marginTop: 10,
    overflow: 'hidden',
  },
  pixelBarFill: {
    height: '100%',
    backgroundColor: COLORS.primary,
  },
  skeletonHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  skeletonCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.surfaceDark,
    borderWidth: 1.5,
    borderColor: BORDERS.color,
  },
  skeletonTextCol: {
    flex: 1,
    marginLeft: 12,
  },
  skeletonBar: {
    height: 12,
    backgroundColor: COLORS.surfaceDark,
    borderRadius: BORDERS.radius.sm,
  },
  pulseCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: COLORS.primary,
    borderWidth: 2,
    borderColor: BORDERS.color,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.retro,
  },
  iconCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    borderWidth: 2,
    borderColor: BORDERS.color,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
