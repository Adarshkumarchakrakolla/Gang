import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, BORDERS, SHADOWS, TYPOGRAPHY, SPACING } from '../../constants/theme';
import { RetroLogo } from '../../components/RetroLogo';
import { useApplicationStore } from '../../store/applicationStore';
import { useGangStore } from '../../store/gangStore';
import { useAuthStore } from '../../store/authStore';

export default function ApplicationsDashboardScreen() {
  const router = useRouter();
  const { user } = useAuthStore();
  const { activeGang, gangs, fetchGangs } = useGangStore();
  const { creatorApplicants, fetchCreatorApplicants } = useApplicationStore();
  const [activeTab, setActiveTab] = useState<'all' | 'shortlisted' | 'rejected'>('all');

  const managedGang = activeGang || gangs.find((g) => g.creator_id === user?.id) || null;

  useEffect(() => {
    if (managedGang?.id) {
      fetchCreatorApplicants(managedGang.id);
    } else if (user?.id) {
      fetchGangs();
    }
  }, [managedGang?.id, user?.id, fetchCreatorApplicants, fetchGangs]);

  const pendingCount = creatorApplicants.filter((a) => a.status === 'PENDING').length;
  const shortlistedCount = creatorApplicants.filter((a) => a.status === 'SHORTLISTED').length;
  const rejectedCount = creatorApplicants.filter((a) => a.status === 'REJECTED').length;

  const filteredApplicants =
    activeTab === 'shortlisted'
      ? creatorApplicants.filter((a) => a.status === 'SHORTLISTED')
      : activeTab === 'rejected'
      ? creatorApplicants.filter((a) => a.status === 'REJECTED')
      : creatorApplicants;

  const gangInterests = managedGang?.interests || (managedGang as any)?.tags || ['Campus', 'RGUKT'];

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
          <Text style={styles.titleIcon}>🧑‍🤝‍🧑</Text>
          <Text style={styles.title}>Gang Applications</Text>
        </View>
        <Text style={styles.subtitle}>
          People who matched your gang are waiting for your review.
        </Text>

        {/* Gang Summary Card */}
        <View style={styles.gangCard}>
          <View style={styles.gangCardTop}>
            <View style={styles.nightBox}>
              <Text style={{ fontSize: 28 }}>🌙 🧑‍🤝‍🧑</Text>
            </View>
            <View style={styles.gangDetailsCol}>
              <View style={styles.gangTitleRow}>
                <Text style={styles.gangTitle}>{managedGang?.name || 'Your Gang'}</Text>
                <View style={styles.adminBadge}>
                  <Text style={styles.adminBadgeText}>👑 You are Admin</Text>
                </View>
              </View>
              <Text style={styles.gangDesc}>
                {managedGang?.description || 'Review applications and manage your gang.'}
              </Text>
            </View>
          </View>
          <View style={styles.tagsRow}>
            {gangInterests.map((tag: string, idx: number) => (
              <View key={idx} style={styles.tagPill}>
                <Text style={styles.tagText}>{tag}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* 4 Status Counters Row */}
        <View style={styles.countersRow}>
          <View style={[styles.counterBox, { backgroundColor: '#F3E8FF' }]}>
            <Text style={styles.counterNum}>{creatorApplicants.length}</Text>
            <Text style={styles.counterLabel}>Applications</Text>
          </View>
          <View style={[styles.counterBox, { backgroundColor: '#FEF9C3' }]}>
            <Text style={styles.counterNum}>{pendingCount}</Text>
            <Text style={styles.counterLabel}>Pending</Text>
          </View>
          <View style={[styles.counterBox, { backgroundColor: '#DCFCE7' }]}>
            <Text style={styles.counterNum}>{shortlistedCount}</Text>
            <Text style={styles.counterLabel}>Shortlisted</Text>
          </View>
          <View style={[styles.counterBox, { backgroundColor: '#FEE2E2' }]}>
            <Text style={styles.counterNum}>{rejectedCount}</Text>
            <Text style={styles.counterLabel}>Rejected</Text>
          </View>
        </View>

        {/* Tabs Bar */}
        <View style={styles.tabsRow}>
          <TouchableOpacity
            style={[styles.tabBtn, activeTab === 'all' && styles.tabBtnActive]}
            onPress={() => setActiveTab('all')}
          >
            <Text style={[styles.tabBtnText, activeTab === 'all' && styles.tabBtnTextActive]}>
              Applications ({creatorApplicants.length})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tabBtn, activeTab === 'shortlisted' && styles.tabBtnActive]}
            onPress={() => setActiveTab('shortlisted')}
          >
            <Text
              style={[styles.tabBtnText, activeTab === 'shortlisted' && styles.tabBtnTextActive]}
            >
              Shortlisted ({shortlistedCount})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tabBtn, activeTab === 'rejected' && styles.tabBtnActive]}
            onPress={() => setActiveTab('rejected')}
          >
            <Text style={[styles.tabBtnText, activeTab === 'rejected' && styles.tabBtnTextActive]}>
              Rejected ({rejectedCount})
            </Text>
          </TouchableOpacity>
        </View>

        {/* Applicant Cards List or Empty State */}
        {filteredApplicants.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyEmoji}>📭</Text>
            <Text style={styles.emptyTitle}>No Applications</Text>
            <Text style={styles.emptySubtitle}>
              {activeTab === 'all'
                ? 'When students submit the Vibe Check for your gang, their anonymous applications will appear here.'
                : `No ${activeTab} applications found.`}
            </Text>
          </View>
        ) : (
          <View style={styles.applicantsList}>
            {filteredApplicants.map((applicant) => (
              <TouchableOpacity
                key={applicant.id}
                style={styles.applicantCard}
                onPress={() =>
                  router.push({
                    pathname: '/applications/[id]',
                    params: { id: applicant.id },
                  })
                }
                activeOpacity={0.8}
              >
                {/* Anonymous Avatar with Label */}
                <View style={styles.avatarCol}>
                  <View style={styles.avatarCircle}>
                    <Text style={{ fontSize: 26 }}>
                      {applicant.anonymous_avatar_id === 'avatar-1'
                        ? '🎧'
                        : applicant.anonymous_avatar_id === 'avatar-2'
                        ? '🧢'
                        : '✌️'}
                    </Text>
                  </View>
                  <View style={styles.anonymousBadge}>
                    <Text style={styles.anonymousBadgeText}>Anonymous</Text>
                  </View>
                </View>

                {/* Center Details */}
                <View style={styles.applicantDetailsCol}>
                  <Text style={styles.applicantAlias}>{applicant.anonymous_alias}</Text>
                  <View style={styles.applicantTagsRow}>
                    {applicant.tags.map((t, idx) => (
                      <View key={idx} style={styles.applicantTagPill}>
                        <Text style={styles.applicantTagText}>{t}</Text>
                      </View>
                    ))}
                  </View>
                  <Text style={styles.applicantQuote} numberOfLines={1}>
                    &ldquo;{applicant.ai_summary || 'Vibe Check Submitted'}&rdquo;
                  </Text>
                </View>

                {/* Right Vibe Match Circular Score */}
                <View style={styles.matchScoreCol}>
                  <Text style={styles.vibeMatchLabel}>Vibe Match</Text>
                  <View style={styles.matchScoreCircle}>
                    <Text style={styles.matchScoreText}>
                      {applicant.ai_score !== null && applicant.ai_score !== undefined
                        ? `${applicant.ai_score}%`
                        : 'N/A'}
                    </Text>
                  </View>
                </View>

                <Ionicons name="chevron-forward" size={18} color={COLORS.textSecondary} />
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Bottom Actions */}
        <View style={styles.bottomActionsRow}>
          <TouchableOpacity
            style={styles.filterBtn}
            onPress={() => router.push('/applications/review')}
          >
            <Ionicons name="funnel-outline" size={16} color={COLORS.textPrimary} style={{ marginRight: 4 }} />
            <Text style={styles.filterBtnText}>Review Mode</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.shortlistActionBtn}
            onPress={() => router.push('/applications/shortlisted')}
          >
            <Ionicons name="people" size={16} color={COLORS.textPrimary} style={{ marginRight: 6 }} />
            <Text style={styles.shortlistActionText}>Shortlist Candidates</Text>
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
  gangCard: {
    backgroundColor: COLORS.surface,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.lg,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    ...SHADOWS.retro,
  },
  gangCardTop: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  nightBox: {
    width: 50,
    height: 50,
    backgroundColor: '#1E1B4B',
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  gangDetailsCol: {
    flex: 1,
  },
  gangTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
    fontSize: 9,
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
    marginTop: SPACING.xs,
  },
  tagPill: {
    backgroundColor: '#FFFBEA',
    borderWidth: 1,
    borderColor: BORDERS.color,
    borderRadius: 4,
    paddingVertical: 2,
    paddingHorizontal: 6,
  },
  tagText: {
    fontSize: 9,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  countersRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: SPACING.md,
  },
  counterBox: {
    flex: 1,
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    borderRadius: 8,
    paddingVertical: 6,
    alignItems: 'center',
  },
  counterNum: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 14,
    fontWeight: '900',
    color: COLORS.textPrimary,
  },
  counterLabel: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 9,
    color: COLORS.textSecondary,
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
    paddingVertical: 6,
    alignItems: 'center',
    borderRadius: BORDERS.radius.pill,
  },
  tabBtnActive: {
    backgroundColor: COLORS.surface,
    borderWidth: 1.5,
    borderColor: BORDERS.color,
  },
  tabBtnText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 10,
    color: COLORS.textSecondary,
  },
  tabBtnTextActive: {
    color: COLORS.textPrimary,
    fontWeight: '900',
  },
  applicantsList: {
    gap: 8,
    marginBottom: SPACING.lg,
  },
  applicantCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.md,
    padding: SPACING.sm,
    ...SHADOWS.small,
  },
  avatarCol: {
    alignItems: 'center',
    marginRight: SPACING.sm,
  },
  avatarCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    backgroundColor: '#FFF2C6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  anonymousBadge: {
    backgroundColor: '#1E1E1E',
    borderRadius: 4,
    paddingHorizontal: 4,
    paddingVertical: 1,
    marginTop: -4,
  },
  anonymousBadgeText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 7,
    color: '#FFFFFF',
    fontWeight: '800',
  },
  applicantDetailsCol: {
    flex: 1,
  },
  applicantAlias: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 12,
    fontWeight: '900',
    color: COLORS.textPrimary,
  },
  applicantTagsRow: {
    flexDirection: 'row',
    gap: 4,
    marginVertical: 2,
  },
  applicantTagPill: {
    backgroundColor: '#FFF8F0',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 4,
    paddingHorizontal: 4,
    paddingVertical: 1,
  },
  applicantTagText: {
    fontSize: 9,
    color: COLORS.textPrimary,
    fontWeight: '700',
  },
  applicantQuote: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 10,
    color: COLORS.textSecondary,
    fontStyle: 'italic',
  },
  matchScoreCol: {
    alignItems: 'center',
    marginRight: 6,
  },
  vibeMatchLabel: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 8,
    color: COLORS.textSecondary,
  },
  matchScoreCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 2,
    borderColor: '#10B981',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  matchScoreText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 11,
    fontWeight: '900',
    color: COLORS.textPrimary,
  },
  bottomActionsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: SPACING.md,
  },
  filterBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.surface,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.md,
    paddingVertical: SPACING.sm,
    ...SHADOWS.small,
  },
  filterBtnText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  shortlistActionBtn: {
    flex: 1.6,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.md,
    paddingVertical: SPACING.sm,
    ...SHADOWS.small,
  },
  shortlistActionText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 11,
    fontWeight: '900',
    color: COLORS.textPrimary,
  },
  emptyContainer: {
    backgroundColor: COLORS.surface,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.lg,
    padding: SPACING.xl,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.lg,
    ...SHADOWS.small,
  },
  emptyEmoji: {
    fontSize: 36,
    marginBottom: SPACING.sm,
  },
  emptyTitle: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: TYPOGRAPHY.size.md,
    fontWeight: '900',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  emptySubtitle: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: TYPOGRAPHY.size.xs + 1,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 18,
  },
});
