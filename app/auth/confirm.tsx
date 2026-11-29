import React, { useEffect, useState, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Animated,
  TouchableOpacity,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Linking from 'expo-linking';
import { COLORS, BORDERS, SHADOWS, TYPOGRAPHY, SPACING } from '../../constants/theme';
import { RetroLogo } from '../../components/RetroLogo';
import { RetroButton } from '../../components/RetroButton';
import { useAuthStore } from '../../store/authStore';
import { parseAuthUrl } from '../../lib/authDeepLink';

export default function AuthConfirmScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    code?: string;
    access_token?: string;
    refresh_token?: string;
    error?: string;
    error_description?: string;
    error_code?: string;
    email?: string;
  }>();

  const {
    profile,
    handleAuthCallback,
    resendConfirmation,
    pendingEmail,
    resendCooldown,
    resetCooldown,
    isLoading: storeLoading,
  } = useAuthStore();

  const [status, setStatus] = useState<'verifying' | 'success' | 'error'>('verifying');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isExpired, setIsExpired] = useState(false);
  const [resendSuccess, setResendSuccess] = useState(false);

  // Execution guards to prevent duplicate exchanges across events/renders
  const isProcessingRef = useRef(false);
  const handledRef = useRef(false);

  // Animated progress bar for neo-brutalist verification badge
  const [progressAnim] = useState(() => new Animated.Value(0));

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(progressAnim, {
          toValue: 1,
          duration: 1200,
          useNativeDriver: false,
        }),
        Animated.timing(progressAnim, {
          toValue: 0,
          duration: 1200,
          useNativeDriver: false,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [progressAnim]);

  // Safe navigation helper that verifies authenticated session before routing (Requirement 8)
  const navigateAfterSuccess = useCallback(() => {
    setTimeout(() => {
      const activeSession = useAuthStore.getState().session;
      if (!activeSession?.user) {
        console.warn('[AuthConfirm] Hold navigation: Active session not confirmed');
        setStatus('error');
        setErrorMessage('Session confirmation pending. Please try logging in again.');
        return;
      }

      console.log('[AuthConfirm] Session confirmed, navigating user to destination');
      const currentProfile = useAuthStore.getState().profile;
      if (currentProfile?.display_name) {
        router.replace('/(tabs)');
      } else {
        router.replace('/(auth)/complete-profile');
      }
    }, 1000);
  }, [router]);

  // Unified callback execution pipeline
  const processAuthPayload = useCallback(
    async (sourceUrlOrParams: string) => {
      if (isProcessingRef.current || handledRef.current) {
        console.log('[AuthConfirm] Processing already active or completed, skipping duplicate');
        return;
      }

      isProcessingRef.current = true;
      try {
        console.log('[AuthConfirm] Dispatching auth payload to handler');
        const res = await handleAuthCallback(sourceUrlOrParams);

        if (res.success) {
          handledRef.current = true;
          console.log('[AuthConfirm] Auth callback succeeded');
          setStatus('success');
          navigateAfterSuccess();
        } else {
          console.warn('[AuthConfirm] Auth callback rejected:', res.error);
          setErrorMessage(res.error || 'Verification link could not be processed.');
          setIsExpired(Boolean(res.isExpired));
          setStatus('error');
        }
      } catch (err: unknown) {
        console.warn('[AuthConfirm] Exception during payload processing');
        const msg = err instanceof Error ? err.message : 'Error processing confirmation link';
        setErrorMessage(msg);
        setStatus('error');
      } finally {
        isProcessingRef.current = false;
      }
    },
    [handleAuthCallback, navigateAfterSuccess]
  );

  useEffect(() => {
    let isMounted = true;
    let urlSubscription: { remove: () => void } | null = null;
    let timeoutTimer: ReturnType<typeof setTimeout> | null = null;

    async function evaluateIncomingState() {
      // Stage 1: Fast-path for already established session
      const activeSession = useAuthStore.getState().session;
      if (activeSession?.user) {
        console.log('[AuthConfirm] Fast-path: Active session already present in store');
        if (isMounted) {
          handledRef.current = true;
          setStatus('success');
          navigateAfterSuccess();
        }
        return;
      }

      // Stage 2: Check for error parameters passed in route query
      if (params.error || params.error_description) {
        const desc = (params.error_description || params.error || 'Verification link error') as string;
        const cleanDesc = decodeURIComponent(desc.replace(/\+/g, ' '));
        console.warn('[AuthConfirm] Error detected in route parameters');
        if (isMounted) {
          handledRef.current = true;
          setErrorMessage(cleanDesc);
          setIsExpired(
            params.error_code === 'otp_expired' ||
            cleanDesc.toLowerCase().includes('expired') ||
            cleanDesc.toLowerCase().includes('invalid')
          );
          setStatus('error');
        }
        return;
      }

      // Stage 3: Setup warm-start deep link listener while screen is mounted
      urlSubscription = Linking.addEventListener('url', async ({ url }) => {
        console.log('[AuthConfirm] Deep link URL event received (warm start)');
        if (url && (url.includes('access_token=') || url.includes('code=') || url.includes('error='))) {
          if (timeoutTimer) clearTimeout(timeoutTimer);
          await processAuthPayload(url);
        }
      });

      // Stage 4: Check if code or tokens are directly present in route params
      if (params.code) {
        console.log('[AuthConfirm] PKCE authorization code detected in route search params');
        const syntheticUrl = `gang://auth/confirm?code=${encodeURIComponent(params.code as string)}`;
        await processAuthPayload(syntheticUrl);
        return;
      }

      if (params.access_token && params.refresh_token) {
        console.log('[AuthConfirm] Implicit tokens detected in route search params');
        const syntheticUrl = `gang://auth/confirm#access_token=${encodeURIComponent(
          params.access_token as string
        )}&refresh_token=${encodeURIComponent(params.refresh_token as string)}`;
        await processAuthPayload(syntheticUrl);
        return;
      }

      // Stage 5: Check initial cold-start launch URL
      try {
        const initialUrl = await Linking.getInitialURL();
        if (initialUrl) {
          const parsedInitial = parseAuthUrl(initialUrl);
          if (
            parsedInitial.type === 'code' ||
            parsedInitial.type === 'tokens' ||
            parsedInitial.type === 'error'
          ) {
            console.log('[AuthConfirm] Cold start payload detected in initialURL, type:', parsedInitial.type);
            await processAuthPayload(initialUrl);
            return;
          }
        }
      } catch {
        // Fall through to grace period timer
      }

      // Stage 6: Grace-period fallback timer (ensures loading spinner NEVER hangs indefinitely)
      // Checks !isProcessingRef.current so we never cancel an exchange legitimately in progress
      timeoutTimer = setTimeout(() => {
        if (isMounted && !handledRef.current && !isProcessingRef.current) {
          console.log('[AuthConfirm] Grace period elapsed without incoming auth payload, displaying guidance');
          setStatus('error');
          setErrorMessage(
            'No confirmation link or code detected. Please tap the verification link sent to your institutional email, or enter the 6-digit code.'
          );
        }
      }, 3500);
    }

    evaluateIncomingState();

    return () => {
      isMounted = false;
      urlSubscription?.remove();
      if (timeoutTimer) clearTimeout(timeoutTimer);
    };
  }, [
    navigateAfterSuccess,
    params.access_token,
    params.code,
    params.error,
    params.error_code,
    params.error_description,
    params.refresh_token,
    processAuthPayload,
  ]);

  const handleResend = async () => {
    if (resendCooldown > 0 || storeLoading) return;
    setResendSuccess(false);

    const emailToUse = pendingEmail || (params.email as string);
    if (!emailToUse) {
      router.replace('/(auth)/verify-email');
      return;
    }

    const res = await resendConfirmation(emailToUse);
    if (res.success) {
      resetCooldown(60);
      setResendSuccess(true);
    } else if (res.error) {
      setErrorMessage(res.error);
    }
  };

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['15%', '95%'],
  });

  return (
    <SafeAreaView style={styles.container}>
      {/* Top Header */}
      <View style={styles.header}>
        <RetroLogo size="medium" showSubtitle={true} />
      </View>

      <View style={styles.content}>
        {status === 'verifying' && (
          <View style={styles.card}>
            <View style={styles.iconCircle}>
              <ActivityIndicator size="large" color={COLORS.primary} />
            </View>

            <Text style={styles.cardTitle}>VERIFYING LINK...</Text>
            <Text style={styles.cardSubtitle}>
              Exchanging your confirmation token with RGUKT security...
            </Text>

            <View style={styles.progressTrack}>
              <Animated.View style={[styles.progressBar, { width: progressWidth }]} />
            </View>

            <Text style={styles.infoNote}>
              Please wait while we verify your institutional session.
            </Text>
          </View>
        )}

        {status === 'success' && (
          <View style={[styles.card, styles.cardSuccess]}>
            <View style={[styles.iconCircle, styles.iconCircleSuccess]}>
              <Ionicons name="checkmark-sharp" size={40} color="#27AE60" />
            </View>

            <Text style={styles.cardTitle}>EMAIL CONFIRMED!</Text>
            <Text style={styles.cardSubtitle}>
              Your @rguktn.ac.in student identity has been verified.
            </Text>

            <View style={styles.verifiedBadge}>
              <Text style={styles.verifiedBadgeText}>CAMPUS VERIFIED 🎓</Text>
            </View>

            <RetroButton
              title="CONTINUE →"
              onPress={() => {
                if (profile?.display_name) {
                  router.replace('/(tabs)');
                } else {
                  router.replace('/(auth)/complete-profile');
                }
              }}
              style={styles.actionBtn}
            />
          </View>
        )}

        {status === 'error' && (
          <View style={[styles.card, styles.cardError]}>
            <View style={[styles.iconCircle, styles.iconCircleError]}>
              <Ionicons name="alert-circle" size={40} color={COLORS.error} />
            </View>

            <Text style={styles.cardTitle}>
              {isExpired ? 'LINK EXPIRED' : 'VERIFICATION FAILED'}
            </Text>

            <Text style={styles.cardSubtitle}>
              {errorMessage || 'This verification link is invalid or has already been used.'}
            </Text>

            {resendSuccess && (
              <View style={styles.resendSuccessBox}>
                <Ionicons name="mail-unread" size={18} color="#27AE60" />
                <Text style={styles.resendSuccessText}>
                  Fresh confirmation link sent! Check your inbox.
                </Text>
              </View>
            )}

            <RetroButton
              title={
                resendCooldown > 0
                  ? `RESEND IN ${resendCooldown}s`
                  : 'RESEND CONFIRMATION LINK'
              }
              onPress={handleResend}
              disabled={resendCooldown > 0 || storeLoading}
              loading={storeLoading}
              style={styles.actionBtn}
            />

            <TouchableOpacity
              style={styles.secondaryAction}
              onPress={() => router.replace('/(auth)/verify-otp')}
            >
              <Text style={styles.secondaryActionText}>ENTER 6-DIGIT CODE INSTEAD</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.textLinkBtn}
              onPress={() => router.replace('/(auth)/verify-email')}
            >
              <Text style={styles.textLink}>Use a different university email</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    padding: SPACING.md,
  },
  header: {
    alignItems: 'center',
    paddingVertical: SPACING.lg,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: SPACING.sm,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.lg,
    padding: SPACING.xl,
    width: '100%',
    maxWidth: 380,
    alignItems: 'center',
    ...SHADOWS.retro,
  },
  cardSuccess: {
    borderColor: '#27AE60',
  },
  cardError: {
    borderColor: COLORS.error,
  },
  iconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: COLORS.surface,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.lg,
    ...SHADOWS.retroSmall,
  },
  iconCircleSuccess: {
    backgroundColor: '#E8F8F5',
    borderColor: '#27AE60',
  },
  iconCircleError: {
    backgroundColor: '#FDEDEC',
    borderColor: COLORS.error,
  },
  cardTitle: {
    fontFamily: TYPOGRAPHY.fontFamily.pixel,
    fontSize: 16,
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
    textAlign: 'center',
    letterSpacing: 1,
  },
  cardSubtitle: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: SPACING.lg,
    lineHeight: 20,
  },
  progressTrack: {
    width: '100%',
    height: 14,
    backgroundColor: COLORS.surface,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.pill,
    overflow: 'hidden',
    marginBottom: SPACING.md,
    padding: 2,
  },
  progressBar: {
    height: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: 6,
  },
  infoNote: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 12,
    color: COLORS.textMuted,
    textAlign: 'center',
  },
  verifiedBadge: {
    backgroundColor: '#E8F8F5',
    borderWidth: 2,
    borderColor: '#27AE60',
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginBottom: SPACING.lg,
  },
  verifiedBadgeText: {
    fontFamily: TYPOGRAPHY.fontFamily.pixel,
    fontSize: 11,
    color: '#27AE60',
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  actionBtn: {
    width: '100%',
    marginTop: SPACING.sm,
  },
  resendSuccessBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F8F5',
    borderWidth: 1.5,
    borderColor: '#27AE60',
    padding: SPACING.sm,
    borderRadius: 8,
    marginBottom: SPACING.md,
    gap: 8,
  },
  resendSuccessText: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 13,
    color: '#27AE60',
    fontWeight: 'bold',
  },
  secondaryAction: {
    marginTop: SPACING.md,
    paddingVertical: 8,
  },
  secondaryActionText: {
    fontFamily: TYPOGRAPHY.fontFamily.pixel,
    fontSize: 11,
    color: COLORS.textPrimary,
    textDecorationLine: 'underline',
  },
  textLinkBtn: {
    marginTop: SPACING.xs,
    paddingVertical: 4,
  },
  textLink: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 13,
    color: COLORS.textMuted,
    textDecorationLine: 'underline',
  },
});
