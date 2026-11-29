import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, BORDERS, SHADOWS, TYPOGRAPHY, SPACING } from '../../constants/theme';
import { RetroLogo } from '../../components/RetroLogo';
import { RetroButton } from '../../components/RetroButton';
import { CampusIllustration } from '../../components/CampusIllustration';
import { useAuthStore } from '../../store/authStore';
import { supabase } from '../../lib/supabase';

export default function VerifyOtpScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ email?: string }>();
  const {
    sendOtp,
    isLoading,
    error: storeError,
    setError,
    resendCooldown,
    decrementCooldown,
    resetCooldown,
    pendingEmail,
    fetchProfile,
  } = useAuthStore();

  const targetEmail = params.email || pendingEmail || 'student@rguktn.ac.in';
  const [localError, setLocalError] = useState<string | null>(null);
  const [checkingStatus, setCheckingStatus] = useState(false);
  const [resendSuccess, setResendSuccess] = useState(false);

  // 60-second resend countdown timer
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => {
      decrementCooldown();
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown, decrementCooldown]);

  // Check if session was authenticated via deep link
  const handleCheckStatus = async () => {
    if (checkingStatus || isLoading) return;
    setCheckingStatus(true);
    setLocalError(null);
    setError(null);

    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (session?.user) {
        useAuthStore.setState({
          user: session.user,
          session,
          pendingEmail: session.user.email || targetEmail,
        });

        const profile = await fetchProfile(session.user.id);
        if (profile?.display_name) {
          router.replace('/(tabs)');
        } else {
          router.replace('/(auth)/complete-profile');
        }
      } else {
        setLocalError(
          'Email not yet confirmed. Please tap the link in your email and click "OPEN GANG" on the bridge page.'
        );
      }
    } catch {
      setLocalError('Unable to check verification status. Please try again.');
    } finally {
      setCheckingStatus(false);
    }
  };

  const handleResend = async () => {
    if (resendCooldown > 0 || isLoading) return;
    setLocalError(null);
    setError(null);
    setResendSuccess(false);

    const res = await sendOtp(targetEmail);
    if (res.success) {
      resetCooldown(60);
      setResendSuccess(true);
    } else if (res.error) {
      setLocalError(res.error);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Top Bar with Back Arrow (Change Email) */}
          <View style={styles.topBar}>
            <TouchableOpacity
              onPress={() => router.back()}
              style={styles.backButton}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            >
              <Ionicons name="arrow-back" size={26} color={COLORS.textPrimary} />
            </TouchableOpacity>
          </View>

          {/* Retro Logo */}
          <View style={styles.logoWrapper}>
            <RetroLogo size="medium" showSubtitle={true} />
          </View>

          {/* Envelope with Stars Illustration */}
          <View style={styles.envelopeIllustration}>
            {/* Sparkles around envelope */}
            <Text style={[styles.envelopeSparkle, { top: 0, left: 24 }]}>✦</Text>
            <Text style={[styles.envelopeSparkle, { top: 12, right: 24 }]}>✦</Text>

            {/* Pixel Yellow Envelope */}
            <View style={styles.envelopeBody}>
              {/* Card coming out of envelope */}
              <View style={styles.envelopeCard}>
                <Text style={styles.cardAsterisks}>* * *</Text>
              </View>
              {/* Envelope flap / folds */}
              <View style={styles.envelopeFlapLeft} />
              <View style={styles.envelopeFlapRight} />
            </View>
          </View>

          {/* Title & Subtitle */}
          <Text style={styles.title}>Check Your Inbox</Text>
          <Text style={styles.subtitle}>
            We&apos;ve sent an institutional confirmation link to
          </Text>

          {/* Email Address Pill Badge */}
          <View style={styles.emailPill}>
            <Ionicons
              name="mail-outline"
              size={18}
              color={COLORS.textPrimary}
              style={{ marginRight: 6 }}
            />
            <Text style={styles.emailPillText}>{targetEmail}</Text>
          </View>

          {/* Step-by-Step Bridge Instructions Card */}
          <View style={styles.stepsCard}>
            <View style={styles.stepRow}>
              <View style={styles.stepBadge}>
                <Text style={styles.stepBadgeText}>1</Text>
              </View>
              <Text style={styles.stepText}>
                Open the confirmation email sent from Supabase Auth.
              </Text>
            </View>

            <View style={styles.stepRow}>
              <View style={styles.stepBadge}>
                <Text style={styles.stepBadgeText}>2</Text>
              </View>
              <Text style={styles.stepText}>
                Tap the link in your email to open the HTTPS verification bridge.
              </Text>
            </View>

            <View style={styles.stepRow}>
              <View style={styles.stepBadge}>
                <Text style={styles.stepBadgeText}>3</Text>
              </View>
              <Text style={styles.stepText}>
                Tap <Text style={{ fontWeight: 'bold' }}>OPEN GANG</Text> on the bridge to return here automatically.
              </Text>
            </View>
          </View>

          {/* Success Banner if Resent */}
          {resendSuccess && (
            <View style={styles.resendSuccessBox}>
              <Ionicons name="checkmark-circle" size={18} color="#27AE60" />
              <Text style={styles.resendSuccessText}>Fresh verification link sent to your email!</Text>
            </View>
          )}

          {/* Error Message if present */}
          {(localError || storeError) && (
            <Text style={styles.errorText}>{localError || storeError}</Text>
          )}

          {/* Primary Action Button: Check Status */}
          <RetroButton
            title="I'VE TAPPED THE LINK →"
            onPress={handleCheckStatus}
            loading={checkingStatus || isLoading}
            style={styles.verifyButton}
          />

          {/* Resend Link Section */}
          <View style={styles.resendSection}>
            <Text style={styles.resendQuestion}>Didn&apos;t receive the email?</Text>
            {resendCooldown > 0 ? (
              <Text style={styles.resendCountdown}>
                Resend Link in {resendCooldown}s
              </Text>
            ) : (
              <TouchableOpacity onPress={handleResend} disabled={isLoading}>
                <Text style={styles.resendActive}>Resend Confirmation Link</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Change Email Option */}
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.changeEmailButton}
            hitSlop={{ top: 8, bottom: 8, left: 12, right: 12 }}
          >
            <Text style={styles.changeEmailText}>Use a different email address</Text>
          </TouchableOpacity>

          {/* Campus Building Pixel Art at Bottom */}
          <CampusIllustration />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: SPACING.xl,
    paddingBottom: SPACING.md,
    alignItems: 'center',
  },
  topBar: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'flex-start',
    paddingTop: SPACING.xs,
  },
  backButton: {
    padding: SPACING.xs,
  },
  logoWrapper: {
    marginTop: -SPACING.sm,
    marginBottom: SPACING.xs,
  },
  envelopeIllustration: {
    width: 160,
    height: 90,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    marginVertical: SPACING.xs,
  },
  envelopeSparkle: {
    position: 'absolute',
    fontSize: 20,
    color: '#FFB800',
    fontWeight: '900',
  },
  envelopeBody: {
    width: 100,
    height: 64,
    backgroundColor: COLORS.primary, // Yellow #FFCC00
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: 8,
    position: 'relative',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'flex-start',
    ...SHADOWS.small,
  },
  envelopeCard: {
    width: 74,
    height: 38,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#121212',
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
    marginTop: 4,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  cardAsterisks: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 20,
    fontWeight: '900',
    color: '#121212',
    letterSpacing: 2,
  },
  envelopeFlapLeft: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    width: 0,
    height: 0,
    borderStyle: 'solid',
    borderBottomWidth: 54,
    borderRightWidth: 50,
    borderBottomColor: '#E6B800',
    borderRightColor: 'transparent',
    zIndex: 1,
  },
  envelopeFlapRight: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 0,
    height: 0,
    borderStyle: 'solid',
    borderBottomWidth: 54,
    borderLeftWidth: 50,
    borderBottomColor: '#D4A800',
    borderLeftColor: 'transparent',
    zIndex: 1,
  },
  title: {
    fontFamily: TYPOGRAPHY.fontFamily.pixel,
    fontSize: TYPOGRAPHY.size.xl - 2,
    fontWeight: '900',
    color: COLORS.textPrimary,
    textAlign: 'center',
    letterSpacing: 1,
    marginTop: SPACING.xs,
    marginBottom: 4,
  },
  subtitle: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: TYPOGRAPHY.size.sm,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: SPACING.sm,
    maxWidth: 290,
    lineHeight: 18,
  },
  emailPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFE57F',
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.pill,
    paddingVertical: 6,
    paddingHorizontal: 16,
    marginBottom: SPACING.md,
    ...SHADOWS.small,
  },
  emailPillText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: TYPOGRAPHY.size.sm,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  stepsCard: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: COLORS.surface,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.md,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    gap: SPACING.sm,
    ...SHADOWS.small,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  stepBadge: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: COLORS.primary,
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 1,
    flexShrink: 0,
  },
  stepBadgeText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 12,
    fontWeight: '900',
    color: COLORS.textPrimary,
  },
  stepText: {
    flex: 1,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 12,
    color: COLORS.textPrimary,
    lineHeight: 17,
  },
  resendSuccessBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F8F5',
    borderWidth: 1.5,
    borderColor: '#27AE60',
    padding: SPACING.sm,
    borderRadius: 8,
    marginBottom: SPACING.sm,
    gap: 8,
    maxWidth: 340,
  },
  resendSuccessText: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 12,
    color: '#27AE60',
    fontWeight: '700',
  },
  errorText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: TYPOGRAPHY.size.xs + 1,
    color: COLORS.error,
    marginBottom: SPACING.sm,
    textAlign: 'center',
    maxWidth: 320,
    lineHeight: 16,
  },
  verifyButton: {
    width: '100%',
    maxWidth: 340,
    marginTop: SPACING.xs,
    marginBottom: SPACING.sm,
  },
  resendSection: {
    alignItems: 'center',
    marginVertical: SPACING.xs,
  },
  resendQuestion: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: TYPOGRAPHY.size.sm,
    color: COLORS.textSecondary,
    marginBottom: 2,
  },
  resendCountdown: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: TYPOGRAPHY.size.sm,
    fontWeight: '700',
    color: COLORS.secondary, // Orange
    textDecorationLine: 'underline',
  },
  resendActive: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: TYPOGRAPHY.size.sm,
    fontWeight: '800',
    color: COLORS.secondary,
    textDecorationLine: 'underline',
  },
  changeEmailButton: {
    marginTop: SPACING.xs,
    paddingVertical: 6,
  },
  changeEmailText: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 12,
    color: COLORS.textMuted,
    textDecorationLine: 'underline',
  },
});
