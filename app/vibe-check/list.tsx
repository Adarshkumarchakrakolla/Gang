import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, BORDERS, SHADOWS, TYPOGRAPHY, SPACING } from '../../constants/theme';
import { RetroLogo } from '../../components/RetroLogo';
import { RetroButton } from '../../components/RetroButton';
import { useApplicationStore } from '../../store/applicationStore';
import { DEFAULT_VIBE_QUESTIONS } from '../../types/questionnaire';

export default function VibeCheckListScreen() {
  const router = useRouter();

  const { currentAnswers, setAnswer } = useApplicationStore();
  const [currentStep, setCurrentStep] = useState(0); // 0 to 9

  const totalQuestions = DEFAULT_VIBE_QUESTIONS.length;
  const activeQ = DEFAULT_VIBE_QUESTIONS[currentStep];
  const activeAnswer = currentAnswers[activeQ.id] || '';

  const isMcq = activeQ.question_type === 'MCQ';
  const isShort = activeQ.question_type === 'SHORT';

  const handleNext = () => {
    if (currentStep < totalQuestions - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      router.push({
        pathname: '/vibe-check/[gangId]',
        params: { gangId: 'gang-late-night-talks' },
      });
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const progressPercent = ((currentStep + 1) / totalQuestions) * 100;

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

        {/* Title Box with 1/10 Counter Badge */}
        <View style={styles.titleCard}>
          <View style={styles.titleRow}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Text style={styles.clipEmoji}>📋</Text>
              <Text style={styles.titleText}>Vibe Check Questionnaire</Text>
            </View>
            <View style={styles.counterBadge}>
              <Text style={styles.counterBadgeText}>
                {currentStep + 1} / {totalQuestions}
              </Text>
            </View>
          </View>
          <Text style={styles.subtitleText}>
            Answer honestly and show us the real you!
          </Text>

          {/* Progress bar */}
          <View style={styles.progressBarWrapper}>
            <View style={[styles.progressBarFill, { width: `${progressPercent}%` }]} />
          </View>
          <Text style={styles.progressLabel}>10 Questions Fixed</Text>
        </View>

        {/* Active Question Card */}
        <View style={styles.activeQuestionCard}>
          <View style={styles.qBadgesRow}>
            <View style={styles.qIndexPill}>
              <Text style={styles.qIndexText}>Q{currentStep + 1}</Text>
            </View>
            <View style={styles.qTypePill}>
              <Text style={styles.qTypeText}>{activeQ.question_type}</Text>
            </View>
            <Text style={styles.qRightCounter}>
              {currentStep + 1} / {totalQuestions}
            </Text>
          </View>

          <Text style={styles.activePrompt}>{activeQ.prompt}</Text>

          {/* MCQ Options */}
          {isMcq && activeQ.options && (
            <View style={styles.mcqList}>
              {activeQ.options.map((opt, idx) => {
                const isSelected = activeAnswer === opt;
                return (
                  <TouchableOpacity
                    key={idx}
                    style={[styles.radioRow, isSelected && styles.radioRowActive]}
                    onPress={() => setAnswer(activeQ.id, opt)}
                    activeOpacity={0.8}
                  >
                    <View style={[styles.radioCircle, isSelected && styles.radioCircleActive]}>
                      {isSelected && <View style={styles.radioDot} />}
                    </View>
                    <Text style={[styles.radioText, isSelected && styles.radioTextActive]}>
                      {idx === 0 ? '🎬 ' : idx === 1 ? '🎮 ' : idx === 2 ? '✈️ ' : '🏠 '}
                      {opt}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}

          {/* Short Answer */}
          {isShort && (
            <TextInput
              style={styles.textInputBox}
              placeholder="e.g., Chill, curious, and a good listener..."
              placeholderTextColor={COLORS.textMuted}
              value={activeAnswer}
              onChangeText={(val) => {
                if (val.length <= 50) setAnswer(activeQ.id, val);
              }}
              maxLength={50}
            />
          )}

          {/* Long Answer */}
          {!isMcq && !isShort && (
            <TextInput
              style={[styles.textInputBox, styles.longInputBox]}
              placeholder="Write your thoughts here..."
              placeholderTextColor={COLORS.textMuted}
              value={activeAnswer}
              onChangeText={(val) => {
                if (val.length <= 200) setAnswer(activeQ.id, val);
              }}
              multiline
              numberOfLines={4}
              maxLength={200}
            />
          )}

          {/* Stepper Navigation Buttons */}
          <View style={styles.stepperNavRow}>
            <TouchableOpacity
              style={[styles.prevButton, currentStep === 0 && { opacity: 0.5 }]}
              onPress={handlePrev}
              disabled={currentStep === 0}
            >
              <Ionicons name="arrow-back" size={16} color={COLORS.textPrimary} style={{ marginRight: 4 }} />
              <Text style={styles.prevButtonText}>Previous</Text>
            </TouchableOpacity>

            <RetroButton
              title={currentStep === totalQuestions - 1 ? 'Finish & Review →' : 'Next Question →'}
              onPress={handleNext}
              style={{ flex: 1, marginLeft: SPACING.sm }}
            />
          </View>
        </View>

        {/* List of remaining questions */}
        <View style={styles.accordionList}>
          {DEFAULT_VIBE_QUESTIONS.map((q, idx) => {
            if (idx === currentStep) return null;
            return (
              <TouchableOpacity
                key={q.id}
                style={styles.accordionItem}
                onPress={() => setCurrentStep(idx)}
                activeOpacity={0.7}
              >
                <View style={styles.accBadge}>
                  <Text style={styles.accBadgeText}>Q{idx + 1}</Text>
                </View>
                <View style={styles.accTypePill}>
                  <Text style={styles.accTypeText}>{q.question_type}</Text>
                </View>
                <Text style={styles.accPrompt} numberOfLines={1}>
                  {q.prompt}
                </Text>
                <Ionicons name="chevron-forward" size={18} color={COLORS.textSecondary} />
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Quick Note Card */}
        <View style={styles.quickNoteCard}>
          <Text style={styles.noteEmoji}>💡</Text>
          <View style={styles.noteTextCol}>
            <Text style={styles.noteHeading}>Quick Note</Text>
            <Text style={styles.noteBody}>
              Your answers will help us find the best matches for your gang!
            </Text>
          </View>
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
  titleCard: {
    backgroundColor: '#FFFBEA',
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.lg,
    padding: SPACING.md,
    marginVertical: SPACING.sm,
    ...SHADOWS.small,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  clipEmoji: {
    fontSize: 18,
    marginRight: 6,
  },
  titleText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: TYPOGRAPHY.size.md,
    fontWeight: '900',
    color: COLORS.textPrimary,
  },
  counterBadge: {
    backgroundColor: COLORS.primary,
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    borderRadius: 6,
    paddingVertical: 2,
    paddingHorizontal: 8,
  },
  counterBadgeText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 11,
    fontWeight: '900',
    color: COLORS.textPrimary,
  },
  subtitleText: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 11,
    color: COLORS.textSecondary,
    marginBottom: SPACING.sm,
  },
  progressBarWrapper: {
    width: '100%',
    height: 10,
    backgroundColor: COLORS.surface,
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    borderRadius: 5,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: COLORS.primary,
  },
  progressLabel: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 9,
    color: COLORS.textSecondary,
    textAlign: 'right',
    marginTop: 4,
  },
  activeQuestionCard: {
    backgroundColor: COLORS.surface,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.lg,
    padding: SPACING.lg,
    marginVertical: SPACING.sm,
    ...SHADOWS.retro,
  },
  qBadgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  qIndexPill: {
    backgroundColor: COLORS.primary,
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    borderRadius: 6,
    paddingVertical: 2,
    paddingHorizontal: 8,
    marginRight: 6,
  },
  qIndexText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 10,
    fontWeight: '900',
    color: COLORS.textPrimary,
  },
  qTypePill: {
    backgroundColor: '#E9D5FF',
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    borderRadius: 6,
    paddingVertical: 2,
    paddingHorizontal: 8,
  },
  qTypeText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  qRightCounter: {
    marginLeft: 'auto',
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  activePrompt: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: TYPOGRAPHY.size.md,
    fontWeight: '900',
    color: COLORS.textPrimary,
    lineHeight: 22,
    marginBottom: SPACING.md,
  },
  mcqList: {
    gap: 8,
    marginBottom: SPACING.md,
  },
  radioRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFDF9',
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  radioRowActive: {
    backgroundColor: '#FEF3C7',
    borderColor: COLORS.primary,
  },
  radioCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  radioCircleActive: {
    borderColor: COLORS.textPrimary,
  },
  radioDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.textPrimary,
  },
  radioText: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 12,
    color: COLORS.textPrimary,
  },
  radioTextActive: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontWeight: '800',
  },
  textInputBox: {
    backgroundColor: '#FFFDF9',
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
    fontSize: 12,
    color: COLORS.textPrimary,
    marginBottom: SPACING.md,
  },
  longInputBox: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  stepperNavRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SPACING.xs,
  },
  prevButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.surface,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.md,
    paddingVertical: SPACING.md - 4,
    paddingHorizontal: SPACING.md,
    ...SHADOWS.small,
  },
  prevButtonText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  accordionList: {
    marginVertical: SPACING.sm,
    gap: 6,
  },
  accordionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 10,
    ...SHADOWS.small,
  },
  accBadge: {
    backgroundColor: '#FEF3C7',
    borderWidth: 1,
    borderColor: BORDERS.color,
    borderRadius: 4,
    paddingVertical: 2,
    paddingHorizontal: 6,
    marginRight: 6,
  },
  accBadgeText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 10,
    fontWeight: '900',
  },
  accTypePill: {
    backgroundColor: '#F3E8FF',
    borderRadius: 4,
    paddingVertical: 2,
    paddingHorizontal: 6,
    marginRight: 8,
  },
  accTypeText: {
    fontSize: 9,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  accPrompt: {
    flex: 1,
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 11,
    color: COLORS.textPrimary,
  },
  quickNoteCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF9C3',
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.md,
    padding: SPACING.md,
    marginVertical: SPACING.sm,
    ...SHADOWS.small,
  },
  noteEmoji: {
    fontSize: 22,
    marginRight: SPACING.sm,
  },
  noteTextCol: {
    flex: 1,
  },
  noteHeading: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginBottom: 2,
  },
  noteBody: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 11,
    color: COLORS.textSecondary,
    lineHeight: 16,
  },
});
