import React, { useEffect, useState } from 'react';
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

export default function AuthConfirmScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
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

  // Animated progress for neo-brutalist verification badge
  const [progressAnim] = useState(() => new Animated.Value(0));

  useEffect(() => {
    Animated.loop(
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
    ).start();
  }, [progressAnim]);

  useEffect(() => {
    let isMounted = true;
    let urlSubscription: { remove: () => void } | null = null;

    async function processConfirmation() {
      try {
        // 1. If an active session is already established, succeed immediately
        const activeSession = useAuthStore.getState().session;
        if (activeSession?.user) {
          if (isMounted) {
            setStatus('success');
            setTimeout(() => {
              if (isMounted) {
                const currentProfile = useAuthStore.getState().profile;
                if (currentProfile?.display_name) {
                  router.replace('/(tabs)');
                } else {
                  router.replace('/(auth)/complete-profile');
                }
              }
            }, 1200);
          }
          return;
        }

        // 2. If error passed in route params
        if (params.error || params.error_description) {
          const desc = (params.error_description || params.error || 'Invalid confirmation link') as string;
          const cleanDesc = decodeURIComponent(desc.replace(/\+/g, ' '));
          if (isMounted) {
            setErrorMessage(cleanDesc);
            setIsExpired(cleanDesc.toLowerCase().includes('expired') || cleanDesc.toLowerCase().includes('invalid'));
            setStatus('error');
          }
          return;
        }

        // 3. Listen for incoming deep links while screen is mounted (warm start)
        urlSubscription = Linking.addEventListener('url', async ({ url }) => {
          if (url && (url.includes('access_token=') || url.includes('code=') || url.includes('error='))) {
            const res = await handleAuthCallback(url);
            if (isMounted) {
              if (res.success) {
                setStatus('success');
                setTimeout(() => {
                  if (isMounted) {
                    const currentProfile = useAuthStore.getState().profile;
                    if (currentProfile?.display_name) {
                      router.replace('/(tabs)');
                    } else {
                      router.replace('/(auth)/complete-profile');
                    }
                  }
                }, 1200);
              } else {
                setErrorMessage(res.error || 'Verification link could not be processed.');
                setIsExpired(Boolean(res.isExpired));
                setStatus('error');
              }
            }
          }
        });

        // 4. Check initial deep link or query params
        const initialUrl = await Linking.getInitialURL();
        let targetUrl = initialUrl || '';

        // If code passed in route search params
        if (!targetUrl && params.code) {
          targetUrl = `gang://auth/confirm?code=${encodeURIComponent(params.code as string)}`;
        }

        if (targetUrl) {
          const res = await handleAuthCallback(targetUrl);
          if (!isMounted) return;

          if (res.success) {
            setStatus('success');
            setTimeout(() => {
              if (isMounted) {
                const currentProfile = useAuthStore.getState().profile;
                if (currentProfile?.display_name) {
                  router.replace('/(tabs)');
                } else {
                  router.replace('/(auth)/complete-profile');
                }
              }
            }, 1200);
          } else {
            setErrorMessage(res.error || 'Verification link could not be processed.');
            setIsExpired(Boolean(res.isExpired));
            setStatus('error');
          }
        }
      } catch (err: unknown) {
        if (!isMounted) return;
        const msg = err instanceof Error ? err.message : 'Error processing confirmation';
        setErrorMessage(msg);
        setStatus('error');
      }
    }

    processConfirmation();

    return () => {
      isMounted = false;
      urlSubscription?.remove();
    };
  }, [handleAuthCallback, params, router]);

  const handleResend = async () => {
    if (resendCooldown > 0) return;
    setResendSuccess(false);
    const res = await resendConfirmation(pendingEmail);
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
