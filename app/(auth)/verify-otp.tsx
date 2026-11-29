import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TextInput,
  Pressable,
  Animated,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, BORDERS, SHADOWS, TYPOGRAPHY, SPACING } from '../../constants/theme';
import { RetroLogo } from '../../components/RetroLogo';
import { RetroButton } from '../../components/RetroButton';
import { AnimatedPressable } from '../../components/animated/AnimatedPressable';
import { AnimatedFadeIn } from '../../components/animated/AnimatedFadeIn';
import { CampusIllustration } from '../../components/CampusIllustration';
import { useAuthStore } from '../../store/authStore';
import { triggerHaptic } from '../../lib/haptics';
import { MOTION, getIsReducedMotion } from '../../lib/motion';

export default function VerifyOtpScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ email?: string }>();
  const {
    sendOtp,
    verifyOtp,
    isLoading,
    error: storeError,
    setError,
    resendCooldown,
    decrementCooldown,
    resetCooldown,
    pendingEmail,
  } = useAuthStore();

  const targetEmail = params.email || pendingEmail || '';
  const [otp, setOtp] = useState('');
  const [isFocused, setIsFocused] = useState(true);
  const [localError, setLocalError] = useState<string | null>(null);
  const [resendSuccess, setResendSuccess] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const inputRef = useRef<any>(null);
  const isVerifyingRef = useRef(false);

  // Animated shake for input errors
  const [shakeAnim] = useState(() => new Animated.Value(0));

  // Individual pop scale for each cell
  const [cellScaleAnims] = useState(() =>
    [0, 1, 2, 3, 4, 5].map(() => new Animated.Value(1))
  );

  // Focus input automatically on mount
  useEffect(() => {
    const timer = setTimeout(() => {
      inputRef.current?.focus();
    }, 200);
    return () => clearTimeout(timer);
  }, []);

  // 60-second resend countdown timer
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => {
      decrementCooldown();
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown, decrementCooldown]);

  const triggerErrorShake = () => {
    triggerHaptic('error');
    if (getIsReducedMotion()) return;

    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: -10, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -8, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 8, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -4, duration: 40, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 4, duration: 40, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0, duration: 40, useNativeDriver: true }),
    ]).start();
  };

  const executeVerify = async (tokenCandidate: string) => {
    if (isVerifyingRef.current || isVerifying || isLoading || isSuccess) return;
    const cleanToken = tokenCandidate.trim();

    if (cleanToken.length !== 6 || !/^\d{6}$/.test(cleanToken)) {
      setLocalError('Please enter a valid 6-digit code.');
      triggerErrorShake();
      return;
    }

    if (!targetEmail) {
      setLocalError('No target email specified. Please return to the previous screen.');
      triggerErrorShake();
      return;
    }

    isVerifyingRef.current = true;
    setIsVerifying(true);
    setLocalError(null);
    setError(null);
    setResendSuccess(false);

    try {
      const res = await verifyOtp(targetEmail, cleanToken);
      if (res.success) {
        setIsSuccess(true);
        triggerHaptic('success');

        // Smooth 400ms transition into app after success animation
        setTimeout(() => {
          if (res.profile?.display_name) {
            router.replace('/(tabs)');
          } else {
            router.replace('/(auth)/complete-profile');
          }
        }, 400);
      } else if (res.error) {
        setLocalError(res.error);
        triggerErrorShake();
      }
    } catch {
      setLocalError('Verification failed. Please check your network and try again.');
      triggerErrorShake();
    } finally {
      setIsVerifying(false);
      isVerifyingRef.current = false;
    }
  };

  const handleOtpChange = (text: string) => {
    const cleaned = text.replace(/[^0-9]/g, '').slice(0, 6);
    setOtp(cleaned);
    if (localError) setLocalError(null);
    if (storeError) setError(null);

    // Subtle tactile pop on the newly filled cell
    const newlyFilledIdx = cleaned.length - 1;
    if (newlyFilledIdx >= 0 && newlyFilledIdx < 6 && !getIsReducedMotion()) {
      triggerHaptic('light');
      Animated.sequence([
        Animated.spring(cellScaleAnims[newlyFilledIdx], {
          toValue: 1.14,
          ...MOTION.spring.snappy,
        }),
        Animated.spring(cellScaleAnims[newlyFilledIdx], {
          toValue: 1,
          ...MOTION.spring.tactile,
        }),
      ]).start();
    }

    // Auto-trigger verification when 6th digit is typed or pasted
    if (cleaned.length === 6) {
      executeVerify(cleaned);
    }
  };

  const handleManualVerify = () => {
    executeVerify(otp);
  };

  const handleResend = async () => {
    if (resendCooldown > 0 || isLoading || isVerifying || isSuccess) return;
    setLocalError(null);
    setError(null);
    setResendSuccess(false);
    triggerHaptic('light');

    if (!targetEmail) {
      setLocalError('No target email address to resend code.');
      return;
    }

    const res = await sendOtp(targetEmail);
    if (res.success) {
      resetCooldown(60);
      setResendSuccess(true);
      setOtp('');
      inputRef.current?.focus();
    } else if (res.error) {
      setLocalError(res.error);
    }
  };

  const handleBoxPress = () => {
    inputRef.current?.focus();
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
          keyboardShouldPersistTaps="handled"
        >
          {/* Top Bar with Back Arrow */}
          <AnimatedFadeIn delay={0}>
            <View style={styles.topBar}>
              <AnimatedPressable
                onPress={() => router.back()}
                style={styles.backButton}
                hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
                hapticFeedback="light"
              >
                <Ionicons name="arrow-back" size={26} color={COLORS.textPrimary} />
              </AnimatedPressable>
            </View>
          </AnimatedFadeIn>

          {/* Retro Logo */}
          <AnimatedFadeIn delay={40}>
            <View style={styles.logoWrapper}>
              <RetroLogo size="medium" showSubtitle={true} />
            </View>
          </AnimatedFadeIn>

          {/* Retro Keypad Badge Illustration with Success State */}
          <AnimatedFadeIn delay={80}>
            <View style={styles.badgeIllustration}>
              <Text style={[styles.badgeSparkle, { top: 0, left: 24 }]}>✦</Text>
              <Text style={[styles.badgeSparkle, { top: 8, right: 24 }]}>✦</Text>
              <View style={[styles.keycardBody, isSuccess && styles.keycardBodySuccess]}>
                <View style={styles.keycardChip} />
                <Ionicons
                  name={isSuccess ? 'checkmark-circle' : 'keypad'}
                  size={28}
                  color={isSuccess ? '#FFFFFF' : COLORS.textPrimary}
                />
              </View>
            </View>
          </AnimatedFadeIn>

          {/* Title & Instructions */}
          <AnimatedFadeIn delay={110}>
            <Text style={styles.title}>
              {isSuccess ? 'VERIFIED! WELCOME' : 'ENTER 6-DIGIT OTP'}
            </Text>
            <Text style={styles.subtitle}>
              {isSuccess
                ? 'Your student account is verified. Entering campus...'
                : 'We’ve sent a six-digit verification code to your university email:'}
            </Text>
          </AnimatedFadeIn>

          {/* Email Address Pill Badge */}
          <AnimatedFadeIn delay={140}>
            <View style={styles.emailPill}>
              <Ionicons
                name="mail-outline"
                size={18}
                color={COLORS.textPrimary}
                style={{ marginRight: 6 }}
              />
              <Text style={styles.emailPillText}>{targetEmail || 'student@rguktn.ac.in'}</Text>
            </View>
          </AnimatedFadeIn>

          {/* 6-Digit OTP Input Container with Shake Animation */}
          <Animated.View
            style={[
              styles.otpGridWrapper,
              { transform: [{ translateX: shakeAnim }] },
            ]}
          >
            <Pressable onPress={handleBoxPress} style={{ width: '100%' }}>
              {/* Hidden Native TextInput */}
              <TextInput
                ref={inputRef}
                value={otp}
                onChangeText={handleOtpChange}
                onFocus={() => setIsFocused(true)}
                onBlur={() => setIsFocused(false)}
                keyboardType="number-pad"
                maxLength={6}
                textContentType="oneTimeCode"
                autoComplete="sms-otp"
                style={styles.hiddenInput}
                caretHidden={true}
                selectTextOnFocus={false}
              />

              {/* 6 Individual Digit Boxes with Animated Spring Pop */}
              <View style={styles.otpBoxesRow}>
                {[0, 1, 2, 3, 4, 5].map((index) => {
                  const digit = otp[index] || '';
                  const isCurrent = isFocused && index === otp.length;
                  const isFilled = digit.length > 0;

                  return (
                    <Animated.View
                      key={index}
                      style={[
                        styles.digitBox,
                        isCurrent && styles.digitBoxActive,
                        isFilled && styles.digitBoxFilled,
                        isSuccess && styles.digitBoxSuccess,
                        {
                          transform: [{ scale: cellScaleAnims[index] }],
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.digitText,
                          isSuccess && { color: COLORS.green },
                        ]}
                      >
                        {digit || (isCurrent ? '|' : '·')}
                      </Text>
                    </Animated.View>
                  );
                })}
              </View>
            </Pressable>
          </Animated.View>

          {/* Success Banner if Resent */}
          {resendSuccess && (
            <AnimatedFadeIn delay={0}>
              <View style={styles.resendSuccessBox}>
                <Ionicons name="checkmark-circle" size={18} color="#27AE60" />
                <Text style={styles.resendSuccessText}>Fresh 6-digit code sent to your email!</Text>
              </View>
            </AnimatedFadeIn>
          )}

          {/* Error Message with Shake Feedback */}
          {(localError || storeError) && (
            <AnimatedFadeIn delay={0}>
              <View style={styles.errorBox}>
                <Ionicons name="alert-circle" size={18} color={COLORS.error} />
                <Text style={styles.errorText}>{localError || storeError}</Text>
              </View>
            </AnimatedFadeIn>
          )}

          {/* Primary Action Button */}
          <RetroButton
            title={
              isSuccess
                ? 'VERIFIED! ENTERING...'
                : isVerifying
                ? 'VERIFYING CODE...'
                : 'VERIFY OTP →'
            }
            onPress={handleManualVerify}
            loading={isVerifying || isLoading}
            disabled={otp.length !== 6 || isVerifying || isLoading || isSuccess}
            variant={isSuccess ? 'primary' : 'primary'}
            style={styles.verifyButton}
          />

          {/* Resend OTP Section */}
          <View style={styles.resendSection}>
            <Text style={styles.resendQuestion}>Didn&apos;t receive the code?</Text>
            {resendCooldown > 0 ? (
              <Text style={styles.resendCountdown}>
                Resend Code in {resendCooldown}s
              </Text>
            ) : (
              <AnimatedPressable
                onPress={handleResend}
                disabled={isLoading || isVerifying || isSuccess}
                hitSlop={{ top: 8, bottom: 8, left: 12, right: 12 }}
                hapticFeedback="light"
              >
                <Text style={styles.resendActive}>Resend 6-Digit Code</Text>
              </AnimatedPressable>
            )}
          </View>

          {/* Change Email Option */}
          <AnimatedPressable
            onPress={() => router.back()}
            style={styles.changeEmailButton}
            hitSlop={{ top: 8, bottom: 8, left: 12, right: 12 }}
            hapticFeedback="light"
          >
            <Text style={styles.changeEmailText}>Wrong email? Use a different email address</Text>
          </AnimatedPressable>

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
  badgeIllustration: {
    width: 140,
    height: 76,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    marginVertical: SPACING.xs,
  },
  badgeSparkle: {
    position: 'absolute',
    fontSize: 20,
    color: '#FFB800',
    fontWeight: '900',
  },
  keycardBody: {
    width: 80,
    height: 52,
    backgroundColor: COLORS.primary, // #FBBF24
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    ...SHADOWS.small,
  },
  keycardBodySuccess: {
    backgroundColor: COLORS.green,
  },
  keycardChip: {
    position: 'absolute',
    top: 6,
    left: 8,
    width: 14,
    height: 10,
    backgroundColor: '#FFF8F0',
    borderWidth: 1,
    borderColor: BORDERS.color,
    borderRadius: 2,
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
    maxWidth: 310,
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
  otpGridWrapper: {
    width: '100%',
    maxWidth: 340,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: SPACING.sm,
    position: 'relative',
  },
  hiddenInput: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    opacity: 0.01,
  },
  otpBoxesRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    paddingHorizontal: 4,
  },
  digitBox: {
    width: 46,
    height: 56,
    backgroundColor: COLORS.surface,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.retroSmall,
  },
  digitBoxActive: {
    borderColor: COLORS.primary,
    backgroundColor: '#FFFDF0',
    borderWidth: 2.5,
  },
  digitBoxFilled: {
    borderColor: BORDERS.color,
    backgroundColor: '#FFFFFF',
  },
  digitBoxSuccess: {
    borderColor: COLORS.green,
    backgroundColor: '#F0FDF4',
  },
  digitText: {
    fontFamily: TYPOGRAPHY.fontFamily.pixel,
    fontSize: 22,
    fontWeight: '900',
    color: COLORS.textPrimary,
    textAlign: 'center',
  },
  resendSuccessBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F8F5',
    borderWidth: 1.5,
    borderColor: '#27AE60',
    padding: SPACING.sm,
    borderRadius: 8,
    marginVertical: SPACING.xs,
    gap: 8,
    maxWidth: 340,
  },
  resendSuccessText: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 12,
    color: '#27AE60',
    fontWeight: '700',
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEE2E2',
    borderWidth: 1.5,
    borderColor: COLORS.error,
    padding: SPACING.sm,
    borderRadius: 8,
    marginVertical: SPACING.xs,
    gap: 8,
    maxWidth: 340,
  },
  errorText: {
    flex: 1,
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: TYPOGRAPHY.size.xs + 1,
    color: COLORS.error,
    lineHeight: 16,
  },
  verifyButton: {
    width: '100%',
    maxWidth: 340,
    marginTop: SPACING.sm,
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
    color: COLORS.secondary,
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
