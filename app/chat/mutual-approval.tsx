import React, { useEffect, useState } from 'react';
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
import { AnimatedProgressBar } from '../../components/animated/AnimatedProgressBar';
import { useApprovalStore } from '../../store/approvalStore';
import { useGangStore } from '../../store/gangStore';
import { triggerHaptic } from '../../lib/haptics';
import { playSound } from '../../lib/sounds';
import { ThreeDExtrusionButton } from '../../components/3d';

export default function MutualApprovalScreen() {
  const router = useRouter();
  const { gangId } = useLocalSearchParams();
  const { activeGang, gangs } = useGangStore();
  const gId = (Array.isArray(gangId) ? gangId[0] : gangId) || activeGang?.id || '';

  const currentGang = gangs.find((g) => g.id === gId) || activeGang || {
    name: 'Campus Gang',
    id: gId,
  };

  const {
    applicantDecision,
    gangVotes,
    approvalThreshold,
    isThresholdMet,
    isFullyApproved,
    isSubmitting,
    initializeApproval,
    submitApplicantDecision,
    finalizeReveal,
  } = useApprovalStore();

  const [celebrationActive, setCelebrationActive] = useState(false);

  useEffect(() => {
    if (gId) {
      initializeApproval(gId);
    }
  }, [gId, initializeApproval]);

  const approvedVotesCount = gangVotes.filter((v) => v.vote === 'APPROVE').length;
  const totalVotesCount = gangVotes.length;
  const currentPercentage = totalVotesCount > 0 ? Math.round((approvedVotesCount / totalVotesCount) * 100) : 0;

  const handleApplicantChoice = async (decision: 'APPROVE' | 'WITHDRAW') => {
    if (decision === 'WITHDRAW') {
      triggerHaptic('warning');
      playSound('tap');
      Alert.alert(
        'Confirm Withdrawal',
        'Are you sure you want to withdraw? This will release your active application so you can join or create another gang.',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Yes, Withdraw',
            style: 'destructive',
            onPress: async () => {
              await submitApplicantDecision(gId, 'WITHDRAW');
              Alert.alert('Application Withdrawn', 'Your application has been released.');
              router.replace('/(tabs)/discover');
            },
          },
        ]
      );
      return;
    }

    triggerHaptic('success');
    playSound('success');
    const success = await submitApplicantDecision(gId, 'APPROVE');
    if (success && isThresholdMet) {
      setCelebrationActive(true);
    }
  };

  const handleEnterGang = async () => {
    triggerHaptic('success');
    playSound('success');
    await finalizeReveal(gId);
    router.replace(`/gang/welcome?gangId=${gId}` as any);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
          accessibilityLabel="Back to chat"
        >
          <Ionicons name="arrow-back" size={20} color={COLORS.textPrimary} />
        </TouchableOpacity>

        <View style={styles.headerTitleContainer}>
          <Text style={styles.headerTitle}>Mutual Approval</Text>
          <Text style={styles.headerSubtitle} numberOfLines={1}>
            {currentGang.name} • Final Stage
          </Text>
        </View>

        <View style={styles.badge70}>
          <Text style={styles.badge70Text}>≥ 70% Required</Text>
        </View>
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Intro Banner */}
        <View style={styles.introBanner}>
          <Text style={styles.introEmoji}>🤝</Text>
          <View style={styles.introTextWrapper}>
            <Text style={styles.introTitle}>Two-Way Mutual Approval</Text>
            <Text style={styles.introDesc}>
              To prevent unwanted matches, identities unlock ONLY when both sides agree: you say YES, and ≥ 70% of gang members approve.
            </Text>
          </View>
        </View>

        {/* 1. Applicant Decision Card */}
        <View style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <View style={styles.stepNumBadge}>
              <Text style={styles.stepNumText}>1</Text>
            </View>
            <Text style={styles.cardTitle}>Your Decision</Text>
            <View
              style={[
                styles.statusPill,
                applicantDecision === 'APPROVE'
                  ? styles.statusPillApproved
                  : applicantDecision === 'WITHDRAW'
                  ? styles.statusPillRejected
                  : styles.statusPillPending,
              ]}
            >
              <Text
                style={[
                  styles.statusPillText,
                  applicantDecision === 'APPROVE' && styles.statusPillTextApproved,
                ]}
              >
                {applicantDecision === 'APPROVE'
                  ? '✓ YES, JOIN'
                  : applicantDecision === 'WITHDRAW'
                  ? 'WITHDRAWN'
                  : 'ACTION REQUIRED'}
              </Text>
            </View>
          </View>

          <Text style={styles.cardQuestion}>
            Do you want to confirm your spot in {currentGang.name} and reveal real identities?
          </Text>

          {applicantDecision === null ? (
            <View style={styles.applicantActionRow}>
              <TouchableOpacity
                style={[styles.decisionBtn, styles.approveBtn]}
                onPress={() => handleApplicantChoice('APPROVE')}
                disabled={isSubmitting}
              >
                <Ionicons name="checkmark-circle" size={18} color={COLORS.textPrimary} />
                <Text style={styles.approveBtnText}>Yes, Join Gang</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.decisionBtn, styles.withdrawBtn]}
                onPress={() => handleApplicantChoice('WITHDRAW')}
                disabled={isSubmitting}
              >
                <Ionicons name="close-circle-outline" size={18} color="#DC2626" />
                <Text style={styles.withdrawBtnText}>No, Withdraw</Text>
              </TouchableOpacity>
            </View>
          ) : applicantDecision === 'APPROVE' ? (
            <View style={styles.decisionConfirmedBox}>
              <Ionicons name="checkmark-done-circle" size={24} color="#10B981" />
              <View style={{ flex: 1, marginLeft: 8 }}>
                <Text style={styles.decisionConfirmedTitle}>You Approved!</Text>
                <Text style={styles.decisionConfirmedSubtitle}>
                  You have confirmed your choice to join this circle.
                </Text>
              </View>
            </View>
          ) : (
            <View style={styles.decisionConfirmedBox}>
              <Ionicons name="close-circle" size={24} color="#DC2626" />
              <View style={{ flex: 1, marginLeft: 8 }}>
                <Text style={styles.decisionConfirmedTitle}>Withdrawn</Text>
                <Text style={styles.decisionConfirmedSubtitle}>
                  You withdrew from this gang application.
                </Text>
              </View>
            </View>
          )}
        </View>

        {/* 2. Gang Decision Card */}
        <View style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <View style={styles.stepNumBadge}>
              <Text style={styles.stepNumText}>2</Text>
            </View>
            <Text style={styles.cardTitle}>Gang Member Votes</Text>
            <View
              style={[
                styles.statusPill,
                isThresholdMet ? styles.statusPillApproved : styles.statusPillPending,
              ]}
            >
              <Text
                style={[
                  styles.statusPillText,
                  isThresholdMet && styles.statusPillTextApproved,
                ]}
              >
                {isThresholdMet ? '✓ THRESHOLD MET' : 'VOTING IN PROGRESS'}
              </Text>
            </View>
          </View>

          <View style={styles.tallyRow}>
            <Text style={styles.tallyStats}>
              <Text style={styles.tallyBig}>{approvedVotesCount}</Text> of {totalVotesCount} Voted YES ({currentPercentage}%)
            </Text>
            <Text style={styles.tallyTarget}>Target: ≥{Math.round(approvalThreshold * 100)}%</Text>
          </View>

          {/* Animated Progress Bar with 70% Marker */}
          <View style={styles.progressBarContainer}>
            <AnimatedProgressBar
              progress={currentPercentage / 100}
              height={18}
              fillColor={isThresholdMet ? COLORS.green : COLORS.primary}
              trackColor={COLORS.surface}
            />
            {/* 70% threshold marker line */}
            <View style={styles.thresholdMarker}>
              <View style={styles.thresholdLine} />
              <Text style={styles.thresholdMarkerLabel}>70%</Text>
            </View>
          </View>

          {/* Member Votes Grid */}
          <Text style={styles.votesGridTitle}>MEMBER BALLOTS</Text>
          <View style={styles.votesGrid}>
            {gangVotes.map((m) => (
              <View key={m.memberId} style={styles.memberVoteChip}>
                <Text style={styles.memberVoteEmoji}>{m.avatarEmoji}</Text>
                <View style={styles.memberVoteInfo}>
                  <Text style={styles.memberVoteAlias} numberOfLines={1}>
                    {m.memberAlias}
                  </Text>
                  <Text style={styles.memberVoteComment} numberOfLines={1}>
                    {m.comment || 'Reviewing'}
                  </Text>
                </View>
                {m.vote === 'APPROVE' ? (
                  <View style={styles.voteYesBadge}>
                    <Ionicons name="checkmark" size={14} color="#FFF" />
                  </View>
                ) : m.vote === 'REJECT' ? (
                  <View style={styles.voteNoBadge}>
                    <Ionicons name="close" size={14} color="#FFF" />
                  </View>
                ) : (
                  <View style={styles.votePendingBadge}>
                    <Ionicons name="time-outline" size={14} color={COLORS.textSecondary} />
                  </View>
                )}
              </View>
            ))}
          </View>
        </View>

        {/* 3. Celebration & Identity Reveal Trigger */}
        {(isFullyApproved || (applicantDecision === 'APPROVE' && isThresholdMet) || celebrationActive) && (
          <View style={styles.celebrationCard}>
            <Text style={styles.celebrationEmoji}>🎉 🌴 👑</Text>
            <Text style={styles.celebrationTitle}>MUTUAL APPROVAL COMPLETE!</Text>
            <Text style={styles.celebrationSubtitle}>
              Congratulations! Both you and the gang members have mutually agreed. Real identities are now unlocked!
            </Text>

            <View style={styles.vanishNoticeBox}>
              <Ionicons name="timer-outline" size={16} color={COLORS.textPrimary} />
              <Text style={styles.vanishNoticeText}>
                <Text style={styles.vanishNoticeBold}>Temporary Gang Window:</Text> 24 hours to exchange contacts and meet on campus before this circle vanishes.
              </Text>
            </View>

            <ThreeDExtrusionButton
              title="ENTER GANG & REVEAL IDENTITIES →"
              variant="primary"
              extrusionDepth={6}
              onPress={handleEnterGang}
              style={{ marginTop: SPACING.md, width: '100%' }}
            />
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderBottomWidth: BORDERS.width,
    borderBottomColor: BORDERS.color,
    backgroundColor: COLORS.background,
  },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: BORDERS.radius.md,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.retro,
  },
  headerTitleContainer: {
    flex: 1,
    marginHorizontal: SPACING.sm,
  },
  headerTitle: {
    fontSize: TYPOGRAPHY.size.lg,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  headerSubtitle: {
    fontSize: TYPOGRAPHY.size.xs,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  badge70: {
    backgroundColor: COLORS.surfaceDark,
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.full,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  badge70Text: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: SPACING.md,
    paddingBottom: SPACING.xxl,
  },
  introBanner: {
    flexDirection: 'row',
    backgroundColor: '#FEF3C7',
    borderWidth: 2,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.lg,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    ...SHADOWS.retro,
  },
  introEmoji: {
    fontSize: 28,
    marginRight: SPACING.sm,
  },
  introTextWrapper: {
    flex: 1,
  },
  introTitle: {
    fontSize: TYPOGRAPHY.size.md,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  introDesc: {
    fontSize: TYPOGRAPHY.size.xs,
    color: COLORS.textPrimary,
    lineHeight: 18,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.lg,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    ...SHADOWS.retro,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  stepNumBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  stepNumText: {
    fontSize: 12,
    fontWeight: '900',
    color: COLORS.textPrimary,
  },
  cardTitle: {
    flex: 1,
    fontSize: TYPOGRAPHY.size.md,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  statusPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: BORDERS.radius.full,
    borderWidth: 1.5,
    borderColor: BORDERS.color,
  },
  statusPillApproved: {
    backgroundColor: '#D1FAE5',
  },
  statusPillRejected: {
    backgroundColor: '#FEE2E2',
  },
  statusPillPending: {
    backgroundColor: '#FEF3C7',
  },
  statusPillText: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  statusPillTextApproved: {
    color: '#065F46',
  },
  cardQuestion: {
    fontSize: TYPOGRAPHY.size.sm,
    color: COLORS.textSecondary,
    lineHeight: 20,
    marginBottom: SPACING.md,
  },
  applicantActionRow: {
    flexDirection: 'row',
    gap: 12,
  },
  decisionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: BORDERS.radius.md,
    borderWidth: 2,
    borderColor: BORDERS.color,
    ...SHADOWS.retro,
  },
  approveBtn: {
    backgroundColor: COLORS.primary,
  },
  approveBtnText: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  withdrawBtn: {
    backgroundColor: '#FFF',
  },
  withdrawBtnText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#DC2626',
  },
  decisionConfirmedBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.md,
    padding: SPACING.sm,
  },
  decisionConfirmedTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  decisionConfirmedSubtitle: {
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  tallyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: 6,
  },
  tallyStats: {
    fontSize: 12,
    color: COLORS.textPrimary,
    fontWeight: '600',
  },
  tallyBig: {
    fontSize: 18,
    fontWeight: '900',
    color: COLORS.textPrimary,
  },
  tallyTarget: {
    fontSize: 11,
    color: COLORS.textSecondary,
    fontWeight: '700',
  },
  progressBarContainer: {
    height: 18,
    backgroundColor: COLORS.surfaceDark,
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.full,
    overflow: 'hidden',
    position: 'relative',
    marginBottom: SPACING.md,
  },
  progressBarFill: {
    height: '100%',
  },
  progressBarMet: {
    backgroundColor: '#10B981',
  },
  progressBarPending: {
    backgroundColor: COLORS.primary,
  },
  thresholdMarker: {
    position: 'absolute',
    left: '70%',
    top: 0,
    bottom: 0,
    width: 2,
    alignItems: 'center',
  },
  thresholdLine: {
    width: 2,
    height: '100%',
    backgroundColor: '#000',
  },
  thresholdMarkerLabel: {
    position: 'absolute',
    top: -1,
    fontSize: 8,
    fontWeight: '900',
    color: '#000',
  },
  votesGridTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.textSecondary,
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  votesGrid: {
    gap: 8,
  },
  memberVoteChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.md,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  memberVoteEmoji: {
    fontSize: 18,
    marginRight: 8,
  },
  memberVoteInfo: {
    flex: 1,
    marginRight: 8,
  },
  memberVoteAlias: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  memberVoteComment: {
    fontSize: 10,
    color: COLORS.textSecondary,
  },
  voteYesBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#10B981',
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    justifyContent: 'center',
    alignItems: 'center',
  },
  voteNoBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#DC2626',
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    justifyContent: 'center',
    alignItems: 'center',
  },
  votePendingBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.surfaceDark,
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    justifyContent: 'center',
    alignItems: 'center',
  },
  celebrationCard: {
    backgroundColor: '#FEF3C7',
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.lg,
    padding: SPACING.lg,
    alignItems: 'center',
    marginTop: SPACING.xs,
    ...SHADOWS.retro,
  },
  celebrationEmoji: {
    fontSize: 36,
    marginBottom: 8,
  },
  celebrationTitle: {
    fontSize: TYPOGRAPHY.size.lg,
    fontWeight: '900',
    color: COLORS.textPrimary,
    letterSpacing: 0.5,
    textAlign: 'center',
    marginBottom: 6,
  },
  celebrationSubtitle: {
    fontSize: TYPOGRAPHY.size.xs,
    color: COLORS.textPrimary,
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: SPACING.md,
  },
  vanishNoticeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.md,
    padding: SPACING.sm,
    marginBottom: SPACING.sm,
    gap: 8,
  },
  vanishNoticeText: {
    flex: 1,
    fontSize: 11,
    color: COLORS.textPrimary,
    lineHeight: 16,
  },
  vanishNoticeBold: {
    fontWeight: '800',
  },
});
