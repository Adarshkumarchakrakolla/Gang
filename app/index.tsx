import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { COLORS, BORDERS, SHADOWS, SPACING, TYPOGRAPHY } from '../constants/theme';
import { RetroLogo } from '../components/RetroLogo';
import { useAuthStore } from '../store/authStore';

export default function IndexScreen() {
  const router = useRouter();
  const { session, profile, isInitialized, initializeAuth } = useAuthStore();

  useEffect(() => {
    initializeAuth();
  }, [initializeAuth]);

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
      <View style={styles.card}>
        <RetroLogo size="medium" showSubtitle={true} />
        <View style={styles.progressBarContainer}>
          <View style={styles.progressBar} />
        </View>
        <Text style={styles.loadingText}>CHECKING CAMPUS SESSION...</Text>
      </View>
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
