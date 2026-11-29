import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, BORDERS, SHADOWS, TYPOGRAPHY, SPACING } from '../../constants/theme';
import { RetroLogo } from '../../components/RetroLogo';
import { RetroButton } from '../../components/RetroButton';
import { useAuthStore } from '../../store/authStore';
import { useGangStore } from '../../store/gangStore';
import { useApplicationStore } from '../../store/applicationStore';
import { DEFAULT_VIBE_QUESTIONS } from '../../types/questionnaire';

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

  const gangId = params.gangId || selectedGang?.id || 'gang-late-night-talks';
  const gangName = selectedGang?.name || 'Late Night Talks';
  const interests = selectedGang?.interests || ['Chat', 'Movies', 'Life'];

  const [localError, setLocalError] = useState<string | null>(null);

  const handleSubmit = async () => {
    setLocalError(null);
    const userId = user?.id || 'guest-user-id';

    // Verify Rule 1 & Rule 2: Cannot apply if user already has an active gang or application
    const ruleCheck = await checkOneGangRule(userId);
    if (!ruleCheck.canApply) {
      router.push({
        pathname: '/vibe-check/submitted',
        params: { ruleLocked: 'true', gangName },
      });
      return;
    }

    const res = await submitVibeCheck(gangId, userId);
    if (res.success) {
      router.push({
        pathname: '/vibe-check/submitted',
        params: { gangName },
      });
    } else {
      setLocalError(res.error || 'Failed to submit vibe check.');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Header */}
        <View style={styles.topHeader}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.backButton}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          >
            <Ionicons name="arrow-back" size={26} color={COLORS.textPrimary} />
          </TouchableOpacity>
          <RetroLogo size="small" showSubtitle={true} />
          <View style={styles.headerRightSpacer} />
        </View>

        {/* Title & Subtitle */}
        <View style={styles.headerTitleRow}>
          <Text style={styles.title}>Vibe Check</Text>
        </View>
        <Text style={styles.subtitle}>
          Answer a quick set of questions so the gang can find the right vibe with you.
        </Text>

        {/* Gang Summary Banner */}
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

        {/* Distribution Summary Box */}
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
            <Text style={styles.statNum}>3 Short Answer</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statCol}>
            <Text style={styles.statIcon}>📝</Text>
            <Text style={styles.statNum}>3 Long Answer</Text>
          </View>
        </View>

        {/* Mode Switcher Link to Screen 12 (Stepper List View) */}
        <TouchableOpacity
          style={styles.switchModeBar}
          onPress={() =>
            router.push({
              pathname: '/vibe-check/list',
              params: { gangName },
            })
          }
        >
          <Ionicons name="list-outline" size={18} color={COLORS.textPrimary} style={{ marginRight: 6 }} />
          <Text style={styles.switchModeText}>Open Stepper Questionnaire (1 / 10) →</Text>
        </TouchableOpacity>

        {/* Questions Cards */}
        {DEFAULT_VIBE_QUESTIONS.map((q, idx) => {
          const isMcq = q.question_type === 'MCQ';
          const isShort = q.question_type === 'SHORT';
          const answer = currentAnswers[q.id] || '';

          return (
            <View key={q.id} style={styles.questionCard}>
              <View style={styles.qBadgesRow}>
                <View style={styles.qIndexPill}>
                  <Text style={styles.qIndexText}>Q{idx + 1} / 10</Text>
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

              {/* MCQ Options */}
              {isMcq && q.options && (
                <View style={styles.mcqGrid}>
                  {q.options.map((opt, oIdx) => {
                    const isSelected = answer === opt;
                    return (
                      <TouchableOpacity
                        key={oIdx}
                        style={[styles.radioItem, isSelected && styles.radioItemSelected]}
                        onPress={() => setAnswer(q.id, opt)}
                        activeOpacity={0.8}
                      >
                        <View style={[styles.radioCircle, isSelected && styles.radioCircleActive]}>
                          {isSelected && <View style={styles.radioDot} />}
                        </View>
                        <Text style={[styles.radioLabel, isSelected && styles.radioLabelActive]}>
                          {opt}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              )}

              {/* Short Answer */}
              {isShort && (
                <View style={styles.inputWrapper}>
                  <TextInput
                    style={styles.textInputBox}
                    placeholder="e.g., Chill, curious, and a good listener..."
                    placeholderTextColor={COLORS.textMuted}
                    value={answer}
                    onChangeText={(val) => {
                      if (val.length <= 50) setAnswer(q.id, val);
                    }}
                    maxLength={50}
                  />
                  <Text style={styles.counterText}>{answer.length} / 50</Text>
                </View>
              )}

              {/* Long Answer */}
              {!isMcq && !isShort && (
                <View style={styles.inputWrapper}>
                  <TextInput
                    style={[styles.textInputBox, styles.longInputBox]}
                    placeholder="Write your thoughts here..."
                    placeholderTextColor={COLORS.textMuted}
                    value={answer}
                    onChangeText={(val) => {
                      if (val.length <= 200) setAnswer(q.id, val);
                    }}
                    multiline
                    numberOfLines={4}
                    maxLength={200}
                  />
                  <Text style={styles.counterText}>{answer.length} / 200</Text>
                </View>
              )}
            </View>
          );
        })}

        {/* Error message */}
        {localError && <Text style={styles.errorText}>{localError}</Text>}

        {/* 3 Pagination dots */}
        <View style={styles.dotsRow}>
          <View style={[styles.dot, styles.dotActive]} />
          <View style={styles.dot} />
          <View style={styles.dot} />
        </View>

        {/* Main CTA */}
        <RetroButton
          title="Submit Vibe Check →"
          onPress={handleSubmit}
          loading={isLoading}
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
  switchModeBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFF2C6',
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    borderRadius: 8,
    paddingVertical: 8,
    marginBottom: SPACING.md,
    ...SHADOWS.small,
  },
  switchModeText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  questionCard: {
    backgroundColor: COLORS.surface,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.lg,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    ...SHADOWS.retro,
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
    gap: 8,
  },
  radioItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFDF9',
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 10,
  },
  radioItemSelected: {
    backgroundColor: '#FEF3C7',
  },
  radioCircle: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  radioCircleActive: {
    borderColor: COLORS.textPrimary,
  },
  radioDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.textPrimary,
  },
  radioLabel: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 12,
    color: COLORS.textPrimary,
  },
  radioLabelActive: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontWeight: '800',
  },
  inputWrapper: {
    position: 'relative',
  },
  textInputBox: {
    backgroundColor: '#FFFDF9',
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 10,
    fontSize: 12,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    color: COLORS.textPrimary,
    paddingRight: 50,
  },
  longInputBox: {
    minHeight: 74,
    textAlignVertical: 'top',
    paddingBottom: 22,
  },
  counterText: {
    position: 'absolute',
    bottom: 6,
    right: 8,
    fontSize: 10,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    color: COLORS.textMuted,
  },
  errorText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: TYPOGRAPHY.size.xs,
    color: COLORS.error,
    textAlign: 'center',
    marginVertical: SPACING.sm,
  },
  dotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    marginVertical: SPACING.md,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: BORDERS.color,
  },
  dotActive: {
    backgroundColor: COLORS.primary,
  },
  submitCta: {
    width: '100%',
    marginBottom: SPACING.xl,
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
