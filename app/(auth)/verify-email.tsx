import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, BORDERS, SHADOWS, TYPOGRAPHY, SPACING } from '../../constants/theme';
import { RetroLogo } from '../../components/RetroLogo';
import { RetroButton } from '../../components/RetroButton';
import { RetroInput } from '../../components/RetroInput';
import { AnimatedPressable } from '../../components/animated/AnimatedPressable';
import { AnimatedFadeIn } from '../../components/animated/AnimatedFadeIn';
import { CampusIllustration } from '../../components/CampusIllustration';
import { useAuthStore, validateRguktnEmail } from '../../store/authStore';

export default function VerifyEmailScreen() {
  const router = useRouter();
  const { sendOtp, isLoading, error: storeError, setError } = useAuthStore();
  const [email, setEmail] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);

  const handleVerify = async () => {
    if (isLoading) return;
    setLocalError(null);
    setError(null);
    const trimmed = email.trim().toLowerCase();

    if (!trimmed) {
      setLocalError('Please enter your university email.');
      return;
    }

    if (!validateRguktnEmail(trimmed)) {
      setLocalError('Only @rguktn.ac.in university emails are allowed.');
      return;
    }

    const res = await sendOtp(trimmed);
    if (res.success) {
      router.push({
        pathname: '/(auth)/verify-otp',
        params: { email: trimmed },
      });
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

          {/* Heading */}
          <AnimatedFadeIn delay={80}>
            <Text style={styles.title}>University Verification</Text>
            <Text style={styles.subtitle}>
              Use your university email to create your GANG account.
            </Text>
          </AnimatedFadeIn>

          {/* Email Input Field */}
          <AnimatedFadeIn delay={120} style={{ width: '100%' }}>
            <View style={styles.inputContainer}>
              <RetroInput
                value={email}
                onChangeText={(text) => {
                  setEmail(text);
                  if (localError) setLocalError(null);
                }}
                placeholder="yourname@rguktn.ac.in"
                autoCapitalize="none"
                keyboardType="email-address"
                autoCorrect={false}
                leftIcon={
                  <Ionicons name="mail-outline" size={22} color={COLORS.textPrimary} />
                }
                error={localError || storeError || undefined}
              />
            </View>
          </AnimatedFadeIn>

          {/* Submit Button */}
          <AnimatedFadeIn delay={160} style={{ width: '100%' }}>
            <RetroButton
              title="SEND OTP →"
              onPress={handleVerify}
              loading={isLoading}
              style={styles.submitButton}
            />
          </AnimatedFadeIn>

          {/* "Why University Email?" Section */}
          <AnimatedFadeIn delay={200} style={{ width: '100%' }}>
            <View style={styles.whySection}>
              <View style={styles.whyHeaderRow}>
                <View style={styles.dividerLine} />
                <Text style={styles.whyHeaderText}>Why University Email?</Text>
                <View style={styles.dividerLine} />
              </View>

              {/* Feature 1: Campus Exclusive */}
              <View style={styles.featureRow}>
                <View style={[styles.iconBox, { backgroundColor: '#E8F8F5' }]}>
                  <Ionicons name="shield-checkmark" size={22} color="#27AE60" />
                </View>
                <View style={styles.featureTextWrapper}>
                  <Text style={styles.featureTitle}>Campus Exclusive</Text>
                  <Text style={styles.featureDescription}>
                    Only students from your university.
                  </Text>
                </View>
              </View>

              {/* Feature 2: Safer Community */}
              <View style={styles.featureRow}>
                <View style={[styles.iconBox, { backgroundColor: '#FEF9E7' }]}>
                  <Ionicons name="people" size={22} color="#F39C12" />
                </View>
                <View style={styles.featureTextWrapper}>
                  <Text style={styles.featureTitle}>Safer Community</Text>
                  <Text style={styles.featureDescription}>
                    A verified and trusted student space.
                  </Text>
                </View>
              </View>

              {/* Feature 3: Your Privacy */}
              <View style={styles.featureRow}>
                <View style={[styles.iconBox, { backgroundColor: '#F4ECF7' }]}>
                  <Ionicons name="lock-closed" size={22} color="#8E44AD" />
                </View>
                <View style={styles.featureTextWrapper}>
                  <Text style={styles.featureTitle}>Your Privacy</Text>
                  <Text style={styles.featureDescription}>
                    No roll number or personal details shared.
                  </Text>
                </View>
              </View>
            </View>
          </AnimatedFadeIn>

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
  title: {
    fontFamily: TYPOGRAPHY.fontFamily.pixel,
    fontSize: TYPOGRAPHY.size.xl,
    fontWeight: '900',
    color: COLORS.textPrimary,
    textAlign: 'center',
    letterSpacing: 1,
    marginBottom: SPACING.xs,
  },
  subtitle: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: TYPOGRAPHY.size.sm + 1,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: SPACING.lg,
    paddingHorizontal: SPACING.md,
  },
  inputContainer: {
    width: '100%',
    marginBottom: SPACING.xs,
  },
  submitButton: {
    width: '100%',
    marginTop: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  whySection: {
    width: '100%',
    marginVertical: SPACING.sm,
  },
  whyHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  dividerLine: {
    flex: 1,
    height: 1.5,
    backgroundColor: '#D5C4A1',
  },
  whyHeaderText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: TYPOGRAPHY.size.sm,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginHorizontal: SPACING.md,
    letterSpacing: 0.5,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: BORDERS.radius.md,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
    ...SHADOWS.small,
  },
  featureTextWrapper: {
    flex: 1,
  },
  featureTitle: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: TYPOGRAPHY.size.sm + 1,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginBottom: 2,
  },
  featureDescription: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: TYPOGRAPHY.size.xs + 1,
    color: COLORS.textSecondary,
    lineHeight: 16,
  },
});
