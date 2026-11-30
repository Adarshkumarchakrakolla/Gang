import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, BORDERS, SHADOWS, TYPOGRAPHY, SPACING } from '../../constants/theme';
import { RetroLogo } from '../../components/RetroLogo';
import { useApplicationStore } from '../../store/applicationStore';

export default function ApplicantDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id: string }>();
  const {
    selectedApplicant,
    fetchApplicantDetail,
    acceptApplicant,
    rejectApplicant,
  } = useApplicationStore();

  const [activeTab, setActiveTab] = useState<'answers' | 'breakdown'>('answers');
  const [mcqOpen, setMcqOpen] = useState(true);
  const [shortOpen, setShortOpen] = useState(true);
  const [longOpen, setLongOpen] = useState(true);

  const appId = Array.isArray(params.id) ? params.id[0] : (params.id || '');

  useEffect(() => {
    if (appId) {
      fetchApplicantDetail(appId);
    }
  }, [appId, fetchApplicantDetail]);

  const applicant = selectedApplicant;

  const mcqAnswers = (applicant?.answers || []).filter(
    (a) => a.question?.question_type === 'MCQ' || (a.question as any)?.type === 'mcq'
  );
  const shortAnswers = (applicant?.answers || []).filter(
    (a) => a.question?.question_type === 'SHORT' || (a.question as any)?.type === 'short'
  );
  const longAnswers = (applicant?.answers || []).filter(
    (a) =>
      a.question?.question_type === 'LONG' ||
      (a.question as any)?.type === 'long' ||
      (!a.question?.question_type && a.answer && a.answer.length > 50)
  );

  const handleAccept = async () => {
    Alert.alert(
      'Accept Applicant?',
      `Are you sure you want to accept ${applicant?.anonymous_alias} into the Anonymous Vibe Check group?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Accept →',
          onPress: async () => {
            await acceptApplicant(appId);
            router.push('/applications/shortlisted');
          },
        },
      ]
    );
  };

  const handleReject = async () => {
    Alert.alert(
      'Reject Applicant?',
      `Are you sure you want to reject ${applicant?.anonymous_alias}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reject',
          style: 'destructive',
          onPress: async () => {
            await rejectApplicant(appId);
            router.back();
          },
        },
      ]
    );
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
          <Text style={styles.title}>Applicant Details</Text>
        </View>
        <Text style={styles.subtitle}>
          Review the vibe check answers and AI compatibility before making a decision.
        </Text>

        {/* Candidate Profile Card */}
        <View style={styles.profileCard}>
          <View style={styles.avatarBox}>
            <Text style={{ fontSize: 32 }}>🧑‍🎓</Text>
          </View>
          <View style={styles.profileInfoCol}>
            <Text style={styles.aliasText}>
              {applicant?.anonymous_alias || 'Anonymous Applicant'}
            </Text>
            <Text style={styles.universityText}>
              🎓 RGUKT Nuzvid {applicant?.age ? `| ${applicant.age} yrs` : ''}
            </Text>
            <View style={styles.tagsRow}>
              {(applicant?.tags && applicant.tags.length > 0 ? applicant.tags : ['RGUKT', 'Student']).map((t, idx) => (
                <View key={idx} style={styles.tagPill}>
                  <Text style={styles.tagText}>{t}</Text>
                </View>
              ))}
            </View>
          </View>
          {/* AI Score Box */}
          <View style={styles.aiScoreBox}>
            <Text style={styles.aiScoreLabel}>✦ Vibe Match{'\n'}Score</Text>
            <View style={styles.aiScoreCircle}>
              <Text style={styles.aiScoreValue}>
                {applicant?.ai_compatibility_score !== null && applicant?.ai_compatibility_score !== undefined
                  ? `${applicant.ai_compatibility_score}%`
                  : 'N/A'}
              </Text>
            </View>
          </View>
        </View>

        {/* Mode Tabs */}
        <View style={styles.tabsRow}>
          <TouchableOpacity
            style={[styles.tabBtn, activeTab === 'answers' && styles.tabBtnActive]}
            onPress={() => setActiveTab('answers')}
          >
            <Ionicons name="list" size={16} color={COLORS.textPrimary} style={{ marginRight: 6 }} />
            <Text style={styles.tabBtnText}>Vibe Check Answers</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tabBtn, activeTab === 'breakdown' && styles.tabBtnActive]}
            onPress={() => setActiveTab('breakdown')}
          >
            <Ionicons name="bar-chart" size={16} color={COLORS.textPrimary} style={{ marginRight: 6 }} />
            <Text style={styles.tabBtnText}>Vibe Analysis</Text>
          </TouchableOpacity>
        </View>

        {/* Content: Answers vs Breakdown */}
        {activeTab === 'answers' ? (
          <View style={styles.accordionsSection}>
            {/* Multiple Choice Accordion */}
            <View style={styles.accordionBox}>
              <TouchableOpacity
                style={styles.accordionHeader}
                onPress={() => setMcqOpen(!mcqOpen)}
                activeOpacity={0.8}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Text style={styles.accordionIcon}>🔘</Text>
                  <Text style={styles.accordionTitle}>Multiple Choice ({mcqAnswers.length})</Text>
                </View>
                <Ionicons
                  name={mcqOpen ? 'chevron-up' : 'chevron-down'}
                  size={20}
                  color={COLORS.textPrimary}
                />
              </TouchableOpacity>

              {mcqOpen && (
                <View style={styles.accordionBody}>
                  {mcqAnswers.length === 0 ? (
                    <Text style={styles.openAnswerText}>No multiple choice answers.</Text>
                  ) : (
                    mcqAnswers.map((item, idx) => (
                      <View key={idx} style={styles.qaItem}>
                        <Text style={styles.qPromptText}>{item.question.prompt}</Text>
                        <View style={styles.answerPill}>
                          <Text style={styles.answerPillText}>✓ {item.answer}</Text>
                        </View>
                      </View>
                    ))
                  )}
                </View>
              )}
            </View>

            {/* Short Answer Accordion */}
            <View style={styles.accordionBox}>
              <TouchableOpacity
                style={styles.accordionHeader}
                onPress={() => setShortOpen(!shortOpen)}
                activeOpacity={0.8}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Text style={styles.accordionIcon}>✏️</Text>
                  <Text style={styles.accordionTitle}>Short Answer ({shortAnswers.length})</Text>
                </View>
                <Ionicons
                  name={shortOpen ? 'chevron-up' : 'chevron-down'}
                  size={20}
                  color={COLORS.textPrimary}
                />
              </TouchableOpacity>

              {shortOpen && (
                <View style={styles.accordionBody}>
                  {shortAnswers.length === 0 ? (
                    <Text style={styles.openAnswerText}>No short answers.</Text>
                  ) : (
                    shortAnswers.map((item, idx) => (
                      <View key={idx} style={styles.qaItem}>
                        <Text style={styles.qPromptText}>{item.question.prompt}</Text>
                        <Text style={styles.openAnswerText}>&ldquo;{item.answer}&rdquo;</Text>
                      </View>
                    ))
                  )}
                </View>
              )}
            </View>

            {/* Long Answer Accordion */}
            <View style={styles.accordionBox}>
              <TouchableOpacity
                style={styles.accordionHeader}
                onPress={() => setLongOpen(!longOpen)}
                activeOpacity={0.8}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Text style={styles.accordionIcon}>📝</Text>
                  <Text style={styles.accordionTitle}>Long Answer ({longAnswers.length})</Text>
                </View>
                <Ionicons
                  name={longOpen ? 'chevron-up' : 'chevron-down'}
                  size={20}
                  color={COLORS.textPrimary}
                />
              </TouchableOpacity>

              {longOpen && (
                <View style={styles.accordionBody}>
                  {longAnswers.length === 0 ? (
                    <Text style={styles.openAnswerText}>No long answers.</Text>
                  ) : (
                    longAnswers.map((item, idx) => (
                      <View key={idx} style={styles.qaItem}>
                        <Text style={styles.qPromptText}>{item.question.prompt}</Text>
                        <Text style={styles.openAnswerText}>&ldquo;{item.answer}&rdquo;</Text>
                      </View>
                    ))
                  )}
                </View>
              )}
            </View>
          </View>
        ) : (
          /* AI Breakdown View */
          <View style={styles.breakdownCard}>
            <Text style={styles.breakdownHeading}>Compatibility Summary</Text>
            {(applicant?.ai_strengths && applicant.ai_strengths.length > 0
              ? applicant.ai_strengths
              : ['Vibe Check completed', 'Application in active review']
            ).map((s, idx) => (
              <View key={idx} style={styles.strengthRow}>
                <Ionicons name="sparkles" size={16} color="#FFCC00" style={{ marginRight: 6 }} />
                <Text style={styles.strengthText}>{s}</Text>
              </View>
            ))}

            <Text style={[styles.breakdownHeading, { marginTop: SPACING.md }]}>
              Campus Context Alignment
            </Text>
            <Text style={styles.alignmentBody}>
              • Verified RGUKT Nuzvid student {applicant?.department ? `(${applicant.department})` : ''}.{'\n'}
              • Verified institutional @rguktn.ac.in account.{'\n'}
              • Vibe check responses submitted and ready for mutual evaluation.
            </Text>
          </View>
        )}

        {/* Informational Next Step Box */}
        <View style={styles.nextStepBox}>
          <Ionicons
            name="information-circle"
            size={22}
            color="#0284C7"
            style={{ marginRight: 8, marginTop: 2 }}
          />
          <View style={{ flex: 1 }}>
            <Text style={styles.nextStepHeading}>Next Step</Text>
            <Text style={styles.nextStepBody}>
              If accepted, the applicant moves to <Text style={{ fontWeight: '800' }}>Anonymous Vibe Check</Text> with the gang for final mutual approval.
            </Text>
          </View>
        </View>

        {/* Decision Actions: Accept vs Reject */}
        <View style={styles.decisionRow}>
          <TouchableOpacity
            style={styles.acceptButton}
            onPress={handleAccept}
            activeOpacity={0.8}
          >
            <Ionicons name="checkmark-sharp" size={20} color="#1E1E1E" style={{ marginRight: 6 }} />
            <Text style={styles.decisionText}>Accept</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.rejectButton}
            onPress={handleReject}
            activeOpacity={0.8}
          >
            <Ionicons name="close-sharp" size={20} color="#1E1E1E" style={{ marginRight: 6 }} />
            <Text style={styles.decisionText}>Reject</Text>
          </TouchableOpacity>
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
  profileCard: {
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
  avatarBox: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    backgroundColor: '#FFF2C6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.sm,
  },
  profileInfoCol: {
    flex: 1,
  },
  aliasText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: TYPOGRAPHY.size.md,
    fontWeight: '900',
    color: COLORS.textPrimary,
  },
  universityText: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 11,
    color: COLORS.textSecondary,
    marginVertical: 2,
  },
  tagsRow: {
    flexDirection: 'row',
    gap: 4,
  },
  tagPill: {
    backgroundColor: '#FFF8F0',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 4,
    paddingHorizontal: 4,
    paddingVertical: 1,
  },
  tagText: {
    fontSize: 9,
    color: COLORS.textPrimary,
    fontWeight: '700',
  },
  aiScoreBox: {
    alignItems: 'center',
    backgroundColor: '#DCFCE7',
    borderWidth: 1.5,
    borderColor: '#10B981',
    borderRadius: 10,
    padding: 6,
    width: 90,
  },
  aiScoreLabel: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 8,
    color: '#065F46',
    textAlign: 'center',
    lineHeight: 11,
    marginBottom: 4,
  },
  aiScoreCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.surface,
    borderWidth: 2,
    borderColor: '#10B981',
    alignItems: 'center',
    justifyContent: 'center',
  },
  aiScoreValue: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 14,
    fontWeight: '900',
    color: COLORS.textPrimary,
  },
  tabsRow: {
    flexDirection: 'row',
    backgroundColor: '#E5E7EB',
    borderRadius: BORDERS.radius.pill,
    padding: 3,
    marginBottom: SPACING.md,
  },
  tabBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 7,
    borderRadius: BORDERS.radius.pill,
  },
  tabBtnActive: {
    backgroundColor: COLORS.primary, // Yellow
  },
  tabBtnText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  accordionsSection: {
    gap: 10,
    marginBottom: SPACING.md,
  },
  accordionBox: {
    backgroundColor: '#FFFBEA',
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.md,
    overflow: 'hidden',
    ...SHADOWS.small,
  },
  accordionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING.md,
  },
  accordionIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  accordionTitle: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 12,
    fontWeight: '900',
    color: COLORS.textPrimary,
  },
  accordionBody: {
    backgroundColor: COLORS.surface,
    borderTopWidth: 1.5,
    borderColor: BORDERS.color,
    padding: SPACING.md,
    gap: 10,
  },
  qaItem: {
    marginBottom: 6,
  },
  qPromptText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 11,
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  answerPill: {
    backgroundColor: '#FEF3C7',
    borderWidth: 1,
    borderColor: BORDERS.color,
    borderRadius: 6,
    paddingVertical: 4,
    paddingHorizontal: 8,
    alignSelf: 'flex-start',
  },
  answerPillText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 11,
    color: COLORS.textPrimary,
  },
  openAnswerText: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 11,
    color: COLORS.textSecondary,
    fontStyle: 'italic',
    lineHeight: 16,
  },
  breakdownCard: {
    backgroundColor: COLORS.surface,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
    ...SHADOWS.small,
  },
  breakdownHeading: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginBottom: 6,
  },
  strengthRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  strengthText: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 11,
    color: COLORS.textPrimary,
  },
  alignmentBody: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 11,
    color: COLORS.textSecondary,
    lineHeight: 18,
  },
  nextStepBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#E0F2FE',
    borderWidth: BORDERS.width,
    borderColor: '#0284C7',
    borderRadius: BORDERS.radius.md,
    padding: SPACING.md,
    marginBottom: SPACING.lg,
    ...SHADOWS.small,
  },
  nextStepHeading: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 12,
    fontWeight: '800',
    color: '#0369A1',
    marginBottom: 2,
  },
  nextStepBody: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 11,
    color: '#075985',
    lineHeight: 16,
  },
  decisionRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: SPACING.xl,
  },
  acceptButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#86EFAC', // Light Green
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.md,
    paddingVertical: SPACING.md - 2,
    ...SHADOWS.small,
  },
  rejectButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FCA5A5', // Light Red
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.md,
    paddingVertical: SPACING.md - 2,
    ...SHADOWS.small,
  },
  decisionText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 13,
    fontWeight: '900',
    color: COLORS.textPrimary,
  },
});
