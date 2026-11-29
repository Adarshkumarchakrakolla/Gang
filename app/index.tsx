import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { useRouter } from 'expo-router';
import { COLORS, BORDERS, SHADOWS, SPACING, TYPOGRAPHY } from '../constants/theme';
import { RetroLogo } from '../components/RetroLogo';
import { useAuthStore } from '../store/authStore';
import { MOTION, getIsReducedMotion } from '../lib/motion';

export default function IndexScreen() {
  const router = useRouter();
  const { session, profile, isInitialized, initializeAuth } = useAuthStore();
  const [cardScale] = useState(() => new Animated.Value(0.92));
  const [progressAnim] = useState(() => new Animated.Value(10));

  useEffect(() => {
    initializeAuth();

    if (!getIsReducedMotion()) {
      Animated.spring(cardScale, {
        toValue: 1,
        ...MOTION.spring.gentle,
      }).start();

      Animated.timing(progressAnim, {
        toValue: 92,
        duration: 1100,
        useNativeDriver: false,
      }).start();
    }
  }, [initializeAuth, cardScale, progressAnim]);

  useEffect(() => {
    if (!isInitialized) return;

    const timer = setTimeout(() => {
      if (session && profile) {
        // Authenticated with complete profile
        router.replace('/(tabs)');
      } else if (session && !profile) {
        // Authenticated but profile pending
        router.replace('/(auth)/complete-profile');
      } else {
        // Unauthenticated -> Onboarding / Welcome
        router.replace('/(auth)/welcome');
      }
    }, 1200);

    return () => clearTimeout(timer);
  }, [isInitialized, session, profile, router]);

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.card, { transform: [{ scale: cardScale }] }]}>
        <RetroLogo size="medium" showSubtitle={true} />
        <View style={styles.progressBarContainer}>
          <Animated.View
            style={[
              styles.progressBar,
              {
                width: progressAnim.interpolate({
                  inputRange: [0, 100],
                  outputRange: ['0%', '100%'],
                }),
              },
            ]}
          />
        </View>
        <Text style={styles.loadingText}>CHECKING CAMPUS SESSION...</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.lg,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.lg,
    padding: SPACING.xl,
    alignItems: 'center',
    width: '100%',
    maxWidth: 340,
    ...SHADOWS.retro,
  },
  progressBarContainer: {
    width: '100%',
    height: 18,
    backgroundColor: COLORS.surface,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.pill,
    overflow: 'hidden',
    marginTop: SPACING.lg,
    marginBottom: SPACING.sm,
    padding: 2,
  },
  progressBar: {
    width: '80%',
    height: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: 8,
  },
  loadingText: {
    fontFamily: TYPOGRAPHY.fontFamily.pixel,
    fontSize: 10,
    fontWeight: '900',
    color: COLORS.textPrimary,
    letterSpacing: 1.5,
  },
});
