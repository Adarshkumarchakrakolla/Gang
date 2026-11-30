import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, BORDERS, SHADOWS, TYPOGRAPHY, SPACING } from '../../constants/theme';
import { RetroLogo } from '../../components/RetroLogo';
import { RetroButton } from '../../components/RetroButton';
import { useApplicationStore } from '../../store/applicationStore';
import { useGangStore } from '../../store/gangStore';
import { useAuthStore } from '../../store/authStore';

export default function ShortlistedMembersScreen() {
  const router = useRouter();
  const { user } = useAuthStore();
  const { activeGang, gangs } = useGangStore();
  const { creatorApplicants } = useApplicationStore();

  const managedGang = activeGang || gangs.find((g) => g.creator_id === user?.id) || null;
  const gangId = managedGang?.id || 'active';
  const gangTags = managedGang?.interests || (managedGang as any)?.tags || ['Campus', 'RGUKT'];

  const shortlistedList = creatorApplicants.filter((a) => a.status === 'SHORTLISTED');

  const handleStartChat = () => {
    // Navigates to the shared anonymous room
    router.push({
      pathname: '/chat/[id]',
      params: { id: gangId },
    });
  };

  const handleMoveToMutualApproval = () => {
    Alert.alert(
      'Move to Mutual Approval?',
      'All shortlisted candidates and existing gang members will be invited to cast their mutual approval vote. Identities will only be revealed if 70% approve AND the applicant agrees.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Proceed →',
          onPress: () => {
            router.push({
              pathname: '/chat/[id]',
              params: { id: gangId, step: 'mutual-approval' },
            });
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
          <Text style={styles.titleIcon}>🤝</Text>
          <Text style={styles.title}>Shortlisted Members</Text>
        </View>
        <Text style={styles.subtitle}>
          Start anonymous interactions and complete the vibe check together.
        </Text>

        {/* Gang Summary Banner */}
        <View style={styles.gangBanner}>
          <View style={styles.nightArtBox}>
            <Text style={{ fontSize: 26 }}>🌙 🧑‍🤝‍🧑</Text>
          </View>
          <View style={styles.bannerInfoCol}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <Text style={styles.gangTitle}>{managedGang?.name || 'Your Gang'}</Text>
              <View style={styles.adminBadge}>
                <Text style={styles.adminBadgeText}>👑 You are Admin</Text>
              </View>
            </View>
            <Text style={styles.gangDesc}>
              {managedGang?.description || 'Review shortlisted members and initiate anonymous chats.'}
            </Text>
            <View style={styles.tagsRow}>
              {gangTags.map((t: string, idx: number) => (
                <View key={idx} style={styles.tagPill}>
                  <Text style={styles.tagText}>{t}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        {/* 5-Step Workflow Bar */}
        <View style={styles.workflowCard}>
          <View style={styles.workflowStepsRow}>
            {/* Step 1: Applications Received */}
            <View style={styles.wfStep}>
              <View style={[styles.wfCircle, styles.circlePurple]}>
                <Ionicons name="checkmark" size={14} color="#FFFFFF" />
              </View>
              <Text style={styles.wfLabel}>Applications{'\n'}Received</Text>
            </View>

            <View style={styles.wfLine} />

            {/* Step 2: Review & Shortlist */}
            <View style={styles.wfStep}>
              <View style={[styles.wfCircle, styles.circlePurple]}>
                <Ionicons name="checkmark" size={14} color="#FFFFFF" />
              </View>
              <Text style={styles.wfLabel}>Review &amp;{'\n'}Shortlist</Text>
            </View>

            <View style={styles.wfLine} />

            {/* Step 3: Anonymous Vibe Check (Active) */}
            <View style={styles.wfStep}>
              <View style={[styles.wfCircle, styles.circleYellow]}>
                <Ionicons name="chatbubble" size={14} color="#1E1E1E" />
              </View>
              <Text style={[styles.wfLabel, styles.wfLabelActive]}>
                Anonymous{'\n'}Vibe Check
              </Text>
            </View>

            <View style={styles.wfLine} />

            {/* Step 4: Mutual Approval */}
            <View style={styles.wfStep}>
              <View style={styles.wfCircle}>
                <Ionicons name="people-outline" size={14} color="#9CA3AF" />
              </View>
              <Text style={styles.wfLabel}>Mutual{'\n'}Approval</Text>
            </View>

            <View style={styles.wfLine} />

            {/* Step 5: Gang Finalized */}
            <View style={styles.wfStep}>
              <View style={styles.wfCircle}>
                <Ionicons name="checkmark-done" size={14} color="#9CA3AF" />
              </View>
              <Text style={styles.wfLabel}>Gang{'\n'}Finalized</Text>
            </View>
          </View>
        </View>

        {/* Card: Anonymous Vibe Check In Progress */}
        <View style={styles.inProgressCard}>
          <View style={styles.inProgressHeader}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Text style={{ fontSize: 20, marginRight: 6 }}>💬</Text>
              <Text style={styles.inProgressTitle}>Anonymous Vibe Check</Text>
            </View>
            <View style={styles.inProgressPill}>
              <View style={styles.greenDot} />
              <Text style={styles.inProgressPillText}>In Progress</Text>
            </View>
          </View>
          <Text style={styles.inProgressBody}>
            Chat with shortlisted applicants anonymously to know their vibe better before final approval.
          </Text>
        </View>

        {/* Shortlisted Participants List */}
        <View style={styles.participantsCard}>
          <View style={styles.participantsHeader}>
            <Text style={{ fontSize: 18, marginRight: 6 }}>🧑‍🤝‍🧑</Text>
            <Text style={styles.participantsTitle}>
              Shortlisted Participants ({shortlistedList.length})
            </Text>
          </View>

          {shortlistedList.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyEmoji}>👥</Text>
              <Text style={styles.emptyTitle}>No Shortlisted Candidates</Text>
              <Text style={styles.emptySubtitle}>
                Review applicant vibe checks and shortlist candidates to begin anonymous chats here.
              </Text>
            </View>
          ) : (
            <View style={styles.participantsList}>
              {shortlistedList.map((cand) => (
                <View key={cand.id} style={styles.candRow}>
                  {/* Anonymous Avatar */}
                  <View style={styles.candAvatar}>
                    <Text style={{ fontSize: 22 }}>
                      {cand.anonymous_avatar_id === 'avatar-3'
                        ? '🎧'
                        : cand.anonymous_avatar_id === 'avatar-4'
                        ? '🕶️'
                        : '🧢'}
                    </Text>
                  </View>

                  {/* Candidate Info */}
                  <View style={styles.candInfoCol}>
                    <Text style={styles.candAlias}>{cand.anonymous_alias}</Text>
                    <View style={styles.candTagsRow}>
                      {cand.tags.map((t, idx) => (
                        <View key={idx} style={styles.candTagPill}>
                          <Text style={styles.candTagText}>{t}</Text>
                        </View>
                      ))}
                    </View>
                  </View>

                  {/* Start Chat Button */}
                  <TouchableOpacity
                    style={styles.startChatBtn}
                    onPress={handleStartChat}
                    activeOpacity={0.8}
                  >
                    <Ionicons name="chatbubble-outline" size={14} color={COLORS.textPrimary} style={{ marginRight: 4 }} />
                    <Text style={styles.startChatText}>Start Chat</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Main CTA: Move to Mutual Approval */}
        {shortlistedList.length > 0 && (
          <RetroButton
            title="🧑‍🤝‍🧑 Move to Mutual Approval →"
            onPress={handleMoveToMutualApproval}
            style={styles.mainCta}
          />
        )}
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
  titleIcon: {
    fontSize: 22,
    marginRight: 6,
  },
  title: {
    fontFamily: TYPOGRAPHY.fontFamily.pixel,
    fontSize: TYPOGRAPHY.size.xl,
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
  },
  gangBanner: {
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
  nightArtBox: {
    width: 50,
    height: 50,
    backgroundColor: '#1E1B4B',
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.sm,
  },
  bannerInfoCol: {
    flex: 1,
  },
  gangTitle: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: TYPOGRAPHY.size.md,
    fontWeight: '900',
    color: COLORS.textPrimary,
  },
  adminBadge: {
    backgroundColor: '#F3E8FF',
    borderWidth: 1,
    borderColor: '#C084FC',
    borderRadius: 4,
    paddingVertical: 1,
    paddingHorizontal: 4,
  },
  adminBadgeText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 8,
    fontWeight: '800',
    color: '#7E22CE',
  },
  gangDesc: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 10,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  tagsRow: {
    flexDirection: 'row',
    gap: 4,
    marginTop: 4,
  },
  tagPill: {
    backgroundColor: '#FFFBEA',
    borderWidth: 1,
    borderColor: BORDERS.color,
    borderRadius: 4,
    paddingVertical: 1,
    paddingHorizontal: 5,
  },
  tagText: {
    fontSize: 8,
    fontWeight: '700',
    color: COLORS.textPrimary,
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
  workflowStepsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  wfStep: {
    alignItems: 'center',
    width: 52,
  },
  wfCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  circlePurple: {
    backgroundColor: '#A855F7',
  },
  circleYellow: {
    backgroundColor: COLORS.primary,
  },
  wfLabel: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 8,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 11,
  },
  wfLabelActive: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  wfLine: {
    flex: 1,
    height: 2,
    backgroundColor: '#D1D5DB',
    marginBottom: 16,
  },
  inProgressCard: {
    backgroundColor: '#FFFBEF',
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.md,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    ...SHADOWS.small,
  },
  inProgressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  inProgressTitle: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 12,
    fontWeight: '900',
    color: COLORS.textPrimary,
  },
  inProgressPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#DCFCE7',
    borderWidth: 1,
    borderColor: '#10B981',
    borderRadius: 10,
    paddingVertical: 2,
    paddingHorizontal: 6,
  },
  greenDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#10B981',
    marginRight: 4,
  },
  inProgressPillText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 9,
    fontWeight: '800',
    color: '#065F46',
  },
  inProgressBody: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 11,
    color: COLORS.textSecondary,
    lineHeight: 16,
  },
  participantsCard: {
    backgroundColor: COLORS.surface,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.lg,
    padding: SPACING.md,
    marginBottom: SPACING.lg,
    ...SHADOWS.retro,
  },
  participantsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  participantsTitle: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 12,
    fontWeight: '900',
    color: COLORS.textPrimary,
  },
  participantsList: {
    gap: 8,
  },
  candRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFDF9',
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    borderRadius: 8,
    padding: SPACING.sm,
  },
  candAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    backgroundColor: '#FFF2C6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.sm,
  },
  candInfoCol: {
    flex: 1,
  },
  candAlias: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 12,
    fontWeight: '900',
    color: COLORS.textPrimary,
  },
  candTagsRow: {
    flexDirection: 'row',
    gap: 4,
    marginTop: 2,
  },
  candTagPill: {
    backgroundColor: '#FFF8F0',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 4,
    paddingHorizontal: 4,
    paddingVertical: 1,
  },
  candTagText: {
    fontSize: 8,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  startChatBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3E8FF',
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    borderRadius: 6,
    paddingVertical: 5,
    paddingHorizontal: 8,
  },
  startChatText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  mainCta: {
    width: '100%',
    marginBottom: SPACING.xl,
  },
  emptyContainer: {
    padding: SPACING.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyEmoji: {
    fontSize: 32,
    marginBottom: SPACING.xs,
  },
  emptyTitle: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: TYPOGRAPHY.size.sm,
    fontWeight: '900',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  emptySubtitle: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: TYPOGRAPHY.size.xs,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 16,
  },
});
