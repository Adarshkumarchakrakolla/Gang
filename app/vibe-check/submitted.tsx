import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Switch,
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
import { triggerHaptic } from '../../lib/haptics';
import { MOTION, getIsReducedMotion } from '../../lib/motion';
import { playSound } from '../../lib/sounds';

export default function VibeCheckSubmittedScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    ruleLocked?: string;
    gangName?: string;
    variant?: string;
  }>();

  const gangName = params.gangName || 'Late Night Talks';
  const isRuleLocked = params.ruleLocked === 'true';
  const [notifyMe, setNotifyMe] = useState(true);

  // Celebratory bounce animation
  const [checkScaleAnim] = useState(() => new Animated.Value(0));

  useEffect(() => {
    triggerHaptic('success');
    playSound('success');
    if (getIsReducedMotion()) {
      checkScaleAnim.setValue(1);
      return;
    }

    Animated.spring(checkScaleAnim, {
      toValue: 1,
      ...MOTION.spring.bouncy,
    }).start();
  }, [checkScaleAnim]);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Header */}
        <AnimatedFadeIn delay={0}>
          <View style={styles.topHeader}>
            <AnimatedPressable
              onPress={() => router.replace('/(tabs)')}
              style={styles.backButton}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
              hapticFeedback="light"
            >
              <Ionicons name="arrow-back" size={26} color={COLORS.textPrimary} />
            </AnimatedPressable>
            <RetroLogo size="small" showSubtitle={true} />
            <View style={styles.headerRightSpacer} />
          </View>
        </AnimatedFadeIn>

        {/* Clipboard Illustration & Title Banner */}
        <AnimatedFadeIn delay={60}>
          <View style={styles.illustrationCard}>
            <View style={styles.clipboardArtBox}>
              <View style={styles.clipboardPaper}>
                <View style={styles.clipTop} />
                <View style={styles.paperRow}>
                  <Ionicons name="checkbox" size={16} color="#10B981" />
                  <View style={styles.paperLine} />
                </View>
                <View style={styles.paperRow}>
                  <Ionicons name="checkbox" size={16} color="#10B981" />
                  <View style={styles.paperLine} />
                </View>
                <View style={styles.paperRow}>
                  <Ionicons name="checkbox" size={16} color="#10B981" />
                  <View style={styles.paperLine} />
                </View>
              </View>
              <Animated.View
                style={[
                  styles.greenCheckBadge,
                  { transform: [{ scale: checkScaleAnim }] },
                ]}
              >
                <Ionicons name="checkmark" size={20} color="#FFFFFF" />
              </Animated.View>
            </View>

            <View style={styles.bannerTextCol}>
              <View style={styles.submittedTitleRow}>
                <Text style={styles.submittedTitle}>Vibe Check{'\n'}Submitted!</Text>
                <Text style={styles.partyPopper}>🎉</Text>
              </View>
              <Text style={styles.submittedSub}>Your answers for</Text>
              <View style={styles.gangNamePill}>
                <Text style={styles.gangNameText}>{gangName}</Text>
              </View>
              <Text style={styles.submittedEnd}>have been sent for review by the gang.</Text>
            </View>
          </View>
        </AnimatedFadeIn>

        {/* Screen 14: Rule 2 Blue Alert Banner (if locked or active application) */}
        {isRuleLocked && (
          <View style={styles.ruleAlertBanner}>
            <Ionicons
              name="information-circle"
              size={22}
              color="#0284C7"
              style={{ marginRight: 8, marginTop: 2 }}
            />
            <View style={{ flex: 1 }}>
              <Text style={styles.ruleAlertHeading}>
                You already have an active application.
              </Text>
              <Text style={styles.ruleAlertBody}>
                You can&apos;t explore or apply to other gangs until this request is decided.
              </Text>
            </View>
          </View>
        )}

        {/* Card: What Happens Next? (Workflow Stepper) */}
        <View style={styles.workflowCard}>
          <View style={styles.workflowBadge}>
            <Text style={styles.workflowBadgeText}>What Happens Next?</Text>
          </View>

          <View style={styles.stepsLineRow}>
            {/* Step 1: Vibe Check Submitted */}
            <View style={styles.workflowStep}>
              <View style={[styles.stepCircle, styles.circleGreen]}>
                <Ionicons name="checkmark" size={16} color="#1E1E1E" />
              </View>
              <Text style={styles.stepTitleText}>Vibe Check{'\n'}Submitted</Text>
            </View>

            <View style={styles.connectingLine} />

            {/* Step 2: Gang Review (In Progress) */}
            <View style={styles.workflowStep}>
              <View style={[styles.stepCircle, styles.circleYellow]}>
                <Ionicons name="people" size={16} color="#1E1E1E" />
              </View>
              <Text style={[styles.stepTitleText, styles.stepTitleActive]}>
                Gang Review{'\n'}(In Progress)
              </Text>
            </View>

            <View style={styles.connectingLine} />

            {/* Step 3: Anonymous Vibe Check */}
            <View style={styles.workflowStep}>
              <View style={styles.stepCircle}>
                <Ionicons name="chatbubble-ellipses-outline" size={14} color="#9CA3AF" />
              </View>
              <Text style={styles.stepTitleText}>Anonymous{'\n'}Vibe Check</Text>
            </View>

            <View style={styles.connectingLine} />

            {/* Step 4: Mutual Approval */}
            <View style={styles.workflowStep}>
              <View style={styles.stepCircle}>
                <Ionicons name="people-outline" size={14} color="#9CA3AF" />
              </View>
              <Text style={styles.stepTitleText}>Mutual{'\n'}Approval</Text>
            </View>
          </View>
        </View>

        {/* Review in Progress Card */}
        <View style={styles.reviewCard}>
          <View style={styles.hourglassBox}>
            <Text style={{ fontSize: 28 }}>⏳</Text>
          </View>
          <View style={styles.reviewTextCol}>
            <Text style={styles.reviewHeading}>Review in Progress...</Text>
            <Text style={styles.reviewBody}>
              The gang members are currently reviewing your vibe check. You&apos;ll be notified once there&apos;s an update.
            </Text>
          </View>
        </View>

        {/* Push Notification Toggle (Screen 13) */}
        <View style={styles.notifyBar}>
          <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
            <Ionicons name="notifications" size={20} color={COLORS.textPrimary} style={{ marginRight: 8 }} />
            <Text style={styles.notifyText}>Notify Me When There&apos;s an Update</Text>
          </View>
          <Switch
            value={notifyMe}
            onValueChange={setNotifyMe}
            trackColor={{ false: '#D1D5DB', true: '#10B981' }}
            thumbColor={COLORS.surface}
          />
        </View>

        {/* Actions */}
        <RetroButton
          title="🔔 View Application Status →"
          onPress={() => router.push('/applications')}
          style={styles.actionBtn}
        />

        <RetroButton
          title="🏠 Back to Home"
          onPress={() => router.replace('/(tabs)')}
          variant="surface"
          style={styles.actionBtn}
        />

        {/* Decorative Bush Foliage along bottom */}
        <View style={styles.bushDecoration}>
          <View style={[styles.bushCircle, { width: 44, height: 44, left: 10 }]} />
          <View style={[styles.bushCircle, { width: 60, height: 60, left: 38 }]} />
          <View style={[styles.bushCircle, { width: 50, height: 50, left: 82 }]} />
          <View style={[styles.bushCircle, { width: 52, height: 52, right: 64 }]} />
          <View style={[styles.bushCircle, { width: 60, height: 60, right: 26 }]} />
          <View style={[styles.bushCircle, { width: 40, height: 40, right: 6 }]} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.xl,
  },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginVertical: -SPACING.xs,
  },
  backButton: {
    padding: SPACING.xs,
  },
  headerRightSpacer: {
    width: 36,
  },
  illustrationCard: {
    backgroundColor: COLORS.surface,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.lg,
    padding: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: SPACING.sm,
    ...SHADOWS.retro,
  },
  clipboardArtBox: {
    width: 90,
    height: 100,
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.sm,
  },
  clipboardPaper: {
    width: 70,
    height: 86,
    backgroundColor: '#FEF3C7',
    borderWidth: 2,
    borderColor: BORDERS.color,
    borderRadius: 8,
    padding: 6,
    justifyContent: 'space-evenly',
  },
  clipTop: {
    width: 28,
    height: 8,
    backgroundColor: '#D97706',
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    borderRadius: 3,
    alignSelf: 'center',
    marginTop: -10,
  },
  paperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  paperLine: {
    flex: 1,
    height: 3,
    backgroundColor: '#1E1E1E',
    borderRadius: 2,
  },
  greenCheckBadge: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#10B981',
    borderWidth: 2,
    borderColor: BORDERS.color,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bannerTextCol: {
    flex: 1,
  },
  submittedTitleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 2,
  },
  submittedTitle: {
    fontFamily: TYPOGRAPHY.fontFamily.pixel,
    fontSize: TYPOGRAPHY.size.lg + 1,
    fontWeight: '900',
    color: COLORS.textPrimary,
    lineHeight: 22,
  },
  partyPopper: {
    fontSize: 22,
    marginLeft: 6,
  },
  submittedSub: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  gangNamePill: {
    backgroundColor: '#FEF3C7',
    borderWidth: 1,
    borderColor: BORDERS.color,
    borderRadius: 6,
    paddingVertical: 2,
    paddingHorizontal: 6,
    alignSelf: 'flex-start',
    marginVertical: 2,
  },
  gangNameText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  submittedEnd: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 10,
    color: COLORS.textSecondary,
    lineHeight: 14,
  },
  ruleAlertBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#E0F2FE', // Light sky blue
    borderWidth: BORDERS.width,
    borderColor: '#0284C7',
    borderRadius: BORDERS.radius.md,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    ...SHADOWS.small,
  },
  ruleAlertHeading: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 12,
    fontWeight: '800',
    color: '#0369A1',
    marginBottom: 2,
  },
  ruleAlertBody: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 11,
    color: '#075985',
    lineHeight: 16,
  },
  workflowCard: {
    backgroundColor: COLORS.surface,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.lg,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    ...SHADOWS.small,
  },
  workflowBadge: {
    backgroundColor: '#FFE8A3',
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    borderRadius: 12,
    paddingVertical: 2,
    paddingHorizontal: 8,
    alignSelf: 'flex-start',
    marginBottom: SPACING.md,
  },
  workflowBadgeText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  stepsLineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  workflowStep: {
    alignItems: 'center',
    width: 65,
  },
  stepCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  circleGreen: {
    backgroundColor: '#D1FAE5',
  },
  circleYellow: {
    backgroundColor: COLORS.primary,
  },
  stepTitleText: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 9,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 12,
  },
  stepTitleActive: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  connectingLine: {
    flex: 1,
    height: 2,
    backgroundColor: '#D1D5DB',
    marginBottom: 20,
  },
  reviewCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.md,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    ...SHADOWS.small,
  },
  hourglassBox: {
    width: 50,
    height: 50,
    borderRadius: BORDERS.radius.md,
    backgroundColor: '#FEF3C7',
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  reviewTextCol: {
    flex: 1,
  },
  reviewHeading: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginBottom: 2,
  },
  reviewBody: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 11,
    color: COLORS.textSecondary,
    lineHeight: 16,
  },
  notifyBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.primary,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.md,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    marginBottom: SPACING.md,
    ...SHADOWS.small,
  },
  notifyText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  actionBtn: {
    width: '100%',
    marginBottom: SPACING.sm,
  },
  bushDecoration: {
    width: '100%',
    height: 44,
    position: 'relative',
    marginTop: SPACING.sm,
  },
  bushCircle: {
    borderRadius: 30,
    backgroundColor: '#27AE60',
    borderWidth: 2,
    borderColor: '#121212',
    position: 'absolute',
    bottom: 0,
  },
});
