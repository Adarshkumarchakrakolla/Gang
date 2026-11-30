import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, BORDERS, SHADOWS, TYPOGRAPHY, SPACING } from '../../constants/theme';
import { RetroLogo } from '../../components/RetroLogo';
import { AnimatedPressable } from '../../components/animated/AnimatedPressable';
import { AnimatedCard } from '../../components/animated/AnimatedCard';
import { AnimatedProgressBar } from '../../components/animated/AnimatedProgressBar';
import { AnimatedFadeIn } from '../../components/animated/AnimatedFadeIn';
import { useAuthStore } from '../../store/authStore';
import { useGangStore } from '../../store/gangStore';
import { useApplicationStore } from '../../store/applicationStore';
import { DEFAULT_VIBE_QUESTIONS } from '../../types/questionnaire';
import { triggerHaptic } from '../../lib/haptics';
import { playSound } from '../../lib/sounds';
import { ThreeDExtrusionButton } from '../../components/3d';

export default function VibeCheckFormScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ gangId: string }>();
  const { user } = useAuthStore();
  const { selectedGang, checkOneGangRule } = useGangStore();
  const {
    currentAnswers,
    setAnswer,
    submitVibeCheck,
    isLoading,
  } = useApplicationStore();

  const gangId = (Array.isArray(params.gangId) ? params.gangId[0] : params.gangId) || selectedGang?.id || '';
  const gangName = selectedGang?.name || 'Vibe Check';
  const interests = selectedGang?.interests || ['Campus', 'Community'];

  const [localError, setLocalError] = useState<string | null>(null);
  const [focusedQuestionId, setFocusedQuestionId] = useState<string | null>(null);

  // Calculate live progress (number of answered questions out of 10)
  const answeredCount = DEFAULT_VIBE_QUESTIONS.filter((q) => {
    const val = currentAnswers[q.id];
    return typeof val === 'string' && val.trim().length > 0;
  }).length;
  const progressRatio = answeredCount / 10;

  const handleSubmit = async () => {
    setLocalError(null);
    if (!user?.id) {
      triggerHaptic('warning');
      playSound('error');
      setLocalError('You must be signed in with your RGUKT institutional email to apply.');
      return;
    }
    const userId = user.id;

    // Validation: check if all 10 questions are answered
    if (answeredCount < 10) {
      triggerHaptic('warning');
      playSound('error');
      setLocalError(`Please answer all 10 questions before submitting (${answeredCount}/10 completed).`);
      return;
    }

    // Verify Rule 1 & Rule 2: Cannot apply if user already has an active gang or application
    const ruleCheck = await checkOneGangRule(userId);
    if (!ruleCheck.canApply) {
      triggerHaptic('error');
      playSound('error');
      router.push({
        pathname: '/vibe-check/submitted',
        params: { ruleLocked: 'true', gangName },
      });
      return;
    }

    const res = await submitVibeCheck(gangId, userId);
    if (res.success) {
      triggerHaptic('success');
      playSound('success');
      router.push({
        pathname: '/vibe-check/submitted',
        params: { gangName },
      });
    } else {
      triggerHaptic('error');
      playSound('error');
      setLocalError(res.error || 'Failed to submit vibe check.');
    }
  };

  const handleSelectMcq = (questionId: string, option: string) => {
    triggerHaptic('selection');
    playSound('pop');
    setAnswer(questionId, option);
    if (localError) setLocalError(null);
  };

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
              onPress={() => router.back()}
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

        {/* Title & Subtitle */}
        <AnimatedFadeIn delay={40}>
          <View style={styles.headerTitleRow}>
            <Text style={styles.title}>Vibe Check</Text>
          </View>
          <Text style={styles.subtitle}>
            Answer a quick set of questions so the gang can find the right vibe with you.
          </Text>
        </AnimatedFadeIn>

        {/* Gang Summary Banner */}
        <AnimatedFadeIn delay={80}>
          <View style={styles.summaryBanner}>
            <View style={styles.bannerArtBox}>
              <Text style={{ fontSize: 28 }}>🌅</Text>
            </View>
            <View style={styles.bannerTextCol}>
              <Text style={styles.bannerTitle}>Joining: {gangName}</Text>
              <View style={styles.tagsRow}>
                {interests.map((tag, idx) => (
                  <View key={idx} style={styles.bannerTagPill}>
                    <Text style={styles.bannerTagText}>
                      {tag.includes('Chat') ? '💬' : tag.includes('Movie') ? '🎬' : '🌙'} {tag}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          </View>
        </AnimatedFadeIn>

        {/* Interactive Live Progress Tracker */}
        <AnimatedFadeIn delay={120}>
          <View style={styles.progressCard}>
            <View style={styles.progressHeaderRow}>
              <Text style={styles.progressLabel}>Questionnaire Progress</Text>
              <View style={styles.progressBadge}>
                <Text style={styles.progressBadgeText}>{answeredCount} of 10 Answered</Text>
              </View>
            </View>
            <AnimatedProgressBar
              progress={progressRatio}
              height={12}
              trackColor="#F3F4F6"
              fillColor={answeredCount === 10 ? COLORS.green : COLORS.primary}
            />
          </View>
        </AnimatedFadeIn>

        {/* Distribution Summary Box */}
        <AnimatedFadeIn delay={150}>
          <View style={styles.statsSummaryBox}>
            <View style={styles.statCol}>
              <Text style={styles.statIcon}>📋</Text>
              <Text style={styles.statNum}>10 Questions</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statCol}>
              <Text style={styles.statIcon}>🔘</Text>
              <Text style={styles.statNum}>4 MCQs</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statCol}>
              <Text style={styles.statIcon}>✏️</Text>
              <Text style={styles.statNum}>3 Short</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statCol}>
              <Text style={styles.statIcon}>📝</Text>
              <Text style={styles.statNum}>3 Long</Text>
            </View>
          </View>
        </AnimatedFadeIn>

        {/* Questions Cards with Interactive Animated Inputs */}
        {DEFAULT_VIBE_QUESTIONS.map((q, idx) => {
          const isMcq = q.question_type === 'MCQ';
          const isShort = q.question_type === 'SHORT';
          const answer = currentAnswers[q.id] || '';
          const isAnswered = answer.trim().length > 0;
          const isFocused = focusedQuestionId === q.id;

          return (
            <AnimatedCard
              key={q.id}
              delay={idx * 30}
              style={[
                styles.questionCard,
                isAnswered && styles.questionCardAnswered,
              ]}
              elevationLevel="small"
            >
              <View style={styles.qBadgesRow}>
                <View style={[styles.qIndexPill, isAnswered && styles.qIndexPillDone]}>
                  <Text style={styles.qIndexText}>
                    {isAnswered ? '✓ ' : ''}Q{idx + 1} / 10
                  </Text>
                </View>
                <View
                  style={[
                    styles.qTypePill,
                    isMcq
                      ? styles.typePillPurple
                      : isShort
                      ? styles.typePillBlue
                      : styles.typePillPink,
                  ]}
                >
                  <Text style={styles.qTypeText}>
                    {isMcq ? 'MCQ' : isShort ? 'Short Answer' : 'Long Answer'}
                  </Text>
                </View>
              </View>

              <Text style={styles.qPrompt}>{q.prompt}</Text>

              {/* MCQ Options with Animated Selection */}
              {isMcq && q.options && (
                <View style={styles.mcqGrid}>
                  {q.options.map((opt, oIdx) => {
                    const isSelected = answer === opt;
                    return (
                      <AnimatedPressable
                        key={oIdx}
                        style={[
                          styles.radioItem,
                          isSelected && styles.radioItemSelected,
                        ]}
                        onPress={() => handleSelectMcq(q.id, opt)}
                        hapticFeedback="selection"
                      >
                        <View style={[styles.radioCircle, isSelected && styles.radioCircleActive]}>
                          {isSelected && <View style={styles.radioDot} />}
                        </View>
                        <Text style={[styles.radioLabel, isSelected && styles.radioLabelActive]}>
                          {opt}
                        </Text>
                      </AnimatedPressable>
                    );
                  })}
                </View>
              )}

              {/* Short Answer Input with Dynamic Focus Styling */}
              {isShort && (
                <View style={styles.inputWrapper}>
                  <TextInput
                    style={[
                      styles.textInputBox,
                      isFocused && styles.inputFocused,
                    ]}
                    placeholder="e.g., Chill, curious, and a good listener..."
                    placeholderTextColor={COLORS.textMuted}
                    value={answer}
                    onFocus={() => setFocusedQuestionId(q.id)}
                    onBlur={() => setFocusedQuestionId(null)}
                    onChangeText={(val) => {
                      if (val.length <= 50) setAnswer(q.id, val);
                      if (localError) setLocalError(null);
                    }}
                    maxLength={50}
                  />
                  <Text style={styles.counterText}>{answer.length} / 50</Text>
                </View>
              )}

              {/* Long Answer Input with Dynamic Focus Styling */}
              {!isMcq && !isShort && (
                <View style={styles.inputWrapper}>
                  <TextInput
                    style={[
                      styles.textInputBox,
                      styles.longInputBox,
                      isFocused && styles.inputFocused,
                    ]}
                    placeholder="Write your thoughts here..."
                    placeholderTextColor={COLORS.textMuted}
                    value={answer}
                    onFocus={() => setFocusedQuestionId(q.id)}
                    onBlur={() => setFocusedQuestionId(null)}
                    onChangeText={(val) => {
                      if (val.length <= 200) setAnswer(q.id, val);
                      if (localError) setLocalError(null);
                    }}
                    multiline
                    numberOfLines={4}
                    maxLength={200}
                  />
                  <Text style={styles.counterText}>{answer.length} / 200</Text>
                </View>
              )}
            </AnimatedCard>
          );
        })}

        {/* Error message */}
        {localError && (
          <View style={styles.errorBox}>
            <Ionicons name="alert-circle" size={18} color={COLORS.error} />
            <Text style={styles.errorText}>{localError}</Text>
          </View>
        )}

        {/* Main CTA with 3D Physical Extrusion Button */}
        <ThreeDExtrusionButton
          title={
            answeredCount === 10
              ? 'Submit Vibe Check →'
              : `Submit Vibe Check (${answeredCount}/10) →`
          }
          onPress={handleSubmit}
          loading={isLoading}
          variant={answeredCount === 10 ? 'primary' : 'secondary'}
          extrusionDepth={5}
          style={styles.submitCta}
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
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SPACING.xs,
  },
  title: {
    fontFamily: TYPOGRAPHY.fontFamily.pixel,
    fontSize: TYPOGRAPHY.size.xxl,
    fontWeight: '900',
    color: COLORS.textPrimary,
  },
  subtitle: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: TYPOGRAPHY.size.xs + 1,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: 4,
    marginBottom: SPACING.md,
    lineHeight: 18,
  },
  summaryBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.lg,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    ...SHADOWS.retro,
  },
  bannerArtBox: {
    width: 50,
    height: 50,
    backgroundColor: '#FFE5B4',
    borderRadius: BORDERS.radius.md,
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  bannerTextCol: {
    flex: 1,
  },
  bannerTitle: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: TYPOGRAPHY.size.sm + 1,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  tagsRow: {
    flexDirection: 'row',
    gap: 6,
  },
  bannerTagPill: {
    backgroundColor: '#FFFBEA',
    borderWidth: 1,
    borderColor: BORDERS.color,
    borderRadius: 6,
    paddingVertical: 2,
    paddingHorizontal: 6,
  },
  bannerTagText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  progressCard: {
    backgroundColor: COLORS.surface,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.md,
    padding: SPACING.sm,
    marginBottom: SPACING.md,
    ...SHADOWS.small,
  },
  progressHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  progressLabel: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  progressBadge: {
    backgroundColor: '#FFE57F',
    borderWidth: 1,
    borderColor: BORDERS.color,
    borderRadius: 4,
    paddingVertical: 1,
    paddingHorizontal: 6,
  },
  progressBadgeText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 10,
    fontWeight: '900',
    color: COLORS.textPrimary,
  },
  statsSummaryBox: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.md,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.xs,
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
    ...SHADOWS.small,
  },
  statCol: {
    flex: 1,
    alignItems: 'center',
  },
  statIcon: {
    fontSize: 14,
    marginBottom: 2,
  },
  statNum: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  statDivider: {
    width: 1,
    height: 24,
    backgroundColor: '#E5E7EB',
  },
  questionCard: {
    marginBottom: SPACING.md,
  },
  questionCardAnswered: {
    borderColor: '#10B981',
  },
  qBadgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: SPACING.xs,
  },
  qIndexPill: {
    backgroundColor: COLORS.primary,
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    borderRadius: 6,
    paddingVertical: 2,
    paddingHorizontal: 8,
  },
  qIndexPillDone: {
    backgroundColor: '#D1FAE5',
    borderColor: '#10B981',
  },
  qIndexText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 10,
    fontWeight: '900',
    color: COLORS.textPrimary,
  },
  qTypePill: {
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    borderRadius: 6,
    paddingVertical: 2,
    paddingHorizontal: 8,
  },
  typePillPurple: {
    backgroundColor: '#E9D5FF',
  },
  typePillBlue: {
    backgroundColor: '#BAE6FD',
  },
  typePillPink: {
    backgroundColor: '#FBCFE8',
  },
  qTypeText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  qPrompt: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: TYPOGRAPHY.size.sm + 1,
    fontWeight: '800',
    color: COLORS.textPrimary,
    lineHeight: 20,
    marginBottom: SPACING.sm,
  },
  mcqGrid: {
    gap: SPACING.xs + 2,
  },
  radioItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFDF9',
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.md,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
  },
  radioItemSelected: {
    backgroundColor: '#FFFBEA',
    borderColor: COLORS.primary,
    borderWidth: 2,
  },
  radioCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: BORDERS.color,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.sm,
    backgroundColor: COLORS.surface,
  },
  radioCircleActive: {
    borderColor: COLORS.primary,
  },
  radioDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.primary,
  },
  radioLabel: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: TYPOGRAPHY.size.xs + 2,
    color: COLORS.textPrimary,
    flex: 1,
  },
  radioLabelActive: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontWeight: '800',
  },
  inputWrapper: {
    position: 'relative',
  },
  textInputBox: {
    backgroundColor: COLORS.surface,
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.md,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.sm,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: TYPOGRAPHY.size.xs + 2,
    color: COLORS.textPrimary,
  },
  inputFocused: {
    borderColor: COLORS.primary,
    borderWidth: 2,
    backgroundColor: '#FFFDF5',
  },
  longInputBox: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  counterText: {
    position: 'absolute',
    right: 8,
    bottom: -18,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 10,
    color: COLORS.textSecondary,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEE2E2',
    borderWidth: 1.5,
    borderColor: COLORS.error,
    padding: SPACING.sm,
    borderRadius: 8,
    marginVertical: SPACING.sm,
    gap: 8,
  },
  errorText: {
    flex: 1,
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: TYPOGRAPHY.size.xs + 1,
    color: COLORS.error,
    lineHeight: 16,
  },
  submitCta: {
    width: '100%',
    marginVertical: SPACING.md,
  },
  bushDecoration: {
    flexDirection: 'row',
    height: 36,
    width: '100%',
    position: 'relative',
    marginTop: SPACING.xs,
    overflow: 'hidden',
  },
  bushCircle: {
    position: 'absolute',
    bottom: -15,
    backgroundColor: '#78B884',
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: 999,
  },
});
