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

export default function CreatorGangReviewScreen() {
  const router = useRouter();
  const { user } = useAuthStore();
  const { activeGang, gangs, fetchGangDetails } = useGangStore();
  const { creatorApplicants } = useApplicationStore();
  const [activeTab, setActiveTab] = useState<'pending' | 'reviewed' | 'members'>('pending');
  const [members, setMembers] = useState<any[]>([]);

  const managedGang = activeGang || gangs.find((g) => g.creator_id === user?.id) || null;

  useEffect(() => {
    if (managedGang?.id) {
      fetchGangDetails(managedGang.id).then((details) => {
        if (details && (details as any).members) {
          setMembers((details as any).members);
        }
      });
    }
  }, [managedGang?.id, fetchGangDetails]);

  const capacity = managedGang?.capacity || 8;
  const memberCount = members.length > 0 ? members.length : 1;
  const spotsLeft = Math.max(0, capacity - memberCount);
  const tagsDisplay = (managedGang?.interests || (managedGang as any)?.tags || ['Campus', 'Community']).join(' • ');

  const pendingList = creatorApplicants.filter((a) => a.status === 'PENDING');
  const reviewedList = creatorApplicants.filter((a) => a.status !== 'PENDING');

  const displayedList =
    activeTab === 'pending'
      ? pendingList
      : activeTab === 'reviewed'
      ? reviewedList
      : [];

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
          <Text style={styles.title}>Gang Review</Text>
        </View>
        <Text style={styles.subtitle}>
          Review applications and decide who fits your gang&apos;s vibe.
        </Text>

        {/* Gang Summary Banner */}
        <View style={styles.gangBanner}>
          <View style={styles.bannerArtBox}>
            <Text style={{ fontSize: 26 }}>🌅</Text>
          </View>
          <View style={styles.bannerInfoCol}>
            <Text style={styles.bannerGangTitle}>{managedGang?.name || 'Your Gang'}</Text>
            <Text style={styles.bannerTags}>{tagsDisplay}</Text>
          </View>
          <View style={styles.spotsBadgeCol}>
            <Text style={styles.spotsRatio}>👥 {memberCount} / {capacity}</Text>
            <View style={styles.spotsPill}>
              <Text style={styles.spotsPillText}>{spotsLeft} spots left</Text>
            </View>
          </View>
        </View>

        {/* Tabs Row */}
        <View style={styles.tabsRow}>
          <TouchableOpacity
            style={[styles.tabBtn, activeTab === 'pending' && styles.tabBtnActive]}
            onPress={() => setActiveTab('pending')}
          >
            <Text style={[styles.tabBtnText, activeTab === 'pending' && styles.tabBtnTextActive]}>
              👤+ Pending ({pendingList.length})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tabBtn, activeTab === 'reviewed' && styles.tabBtnActive]}
            onPress={() => setActiveTab('reviewed')}
          >
            <Text style={[styles.tabBtnText, activeTab === 'reviewed' && styles.tabBtnTextActive]}>
              ✓ Reviewed ({reviewedList.length})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tabBtn, activeTab === 'members' && styles.tabBtnActive]}
            onPress={() => setActiveTab('members')}
          >
            <Text style={[styles.tabBtnText, activeTab === 'members' && styles.tabBtnTextActive]}>
              🧑‍🤝‍🧑 Members ({memberCount})
            </Text>
          </TouchableOpacity>
        </View>

        {/* Applicant Cards */}
        {activeTab === 'members' ? (
          <View style={styles.membersPlaceholder}>
            <Text style={styles.membersPlaceholderText}>
              Currently {memberCount} of {capacity} confirmed active gang members in the group.
            </Text>
          </View>
        ) : displayedList.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyEmoji}>📭</Text>
            <Text style={styles.emptyTitle}>No Applications</Text>
            <Text style={styles.emptySubtitle}>
              {activeTab === 'pending'
                ? 'No pending applications to review right now.'
                : 'No reviewed applications yet.'}
            </Text>
          </View>
        ) : (
          <View style={styles.applicantCardsList}>
            {displayedList.map((app) => (
              <TouchableOpacity
                key={app.id}
                style={styles.reviewCard}
                onPress={() =>
                  router.push({
                    pathname: '/applications/[id]',
                    params: { id: app.id },
                  })
                }
                activeOpacity={0.8}
              >
                {/* Avatar */}
                <View style={styles.cardAvatar}>
                  <Text style={{ fontSize: 24 }}>🧑‍🎓</Text>
                </View>

                {/* Info */}
                <View style={styles.cardInfoCol}>
                  <Text style={styles.cardAlias}>{app.anonymous_alias}</Text>
                  <Text style={styles.cardUniversity}>
                    🎓 RGUKT Nuzvid {app.age ? `| ${app.age} yrs` : ''}
                  </Text>
                  <View style={styles.tagsRow}>
                    {app.tags.map((t, idx) => (
                      <View key={idx} style={styles.tagPill}>
                        <Text style={styles.tagText}>{t}</Text>
                      </View>
                    ))}
                  </View>
                </View>

                {/* AI Match Pill */}
                <View style={styles.aiMatchBox}>
                  <Text style={styles.aiMatchLabel}>✦ Match</Text>
                  <View style={styles.aiScorePill}>
                    <Text style={styles.aiScoreText}>
                      {app.ai_score !== null && app.ai_score !== undefined ? `${app.ai_score}%` : 'In Review'}
                    </Text>
                  </View>
                </View>

                <Ionicons name="chevron-forward" size={18} color={COLORS.textSecondary} />
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Notice Info Box */}
        <View style={styles.noticeBox}>
          <Ionicons
            name="information-circle"
            size={20}
            color="#0284C7"
            style={{ marginRight: 8, marginTop: 2 }}
          />
          <Text style={styles.noticeText}>
            Accepted applicants move to <Text style={{ fontWeight: '800' }}>Anonymous Vibe Check</Text> with the gang for final mutual approval.
          </Text>
        </View>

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
  bannerArtBox: {
    width: 48,
    height: 48,
    backgroundColor: '#FFE5B4',
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  bannerInfoCol: {
    flex: 1,
  },
  bannerGangTitle: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: TYPOGRAPHY.size.md,
    fontWeight: '900',
    color: COLORS.textPrimary,
  },
  bannerTags: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 10,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  spotsBadgeCol: {
    alignItems: 'center',
  },
  spotsRatio: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 11,
    fontWeight: '900',
    color: COLORS.textPrimary,
    marginBottom: 2,
  },
  spotsPill: {
    backgroundColor: '#FEF3C7',
    borderWidth: 1,
    borderColor: BORDERS.color,
    borderRadius: 4,
    paddingHorizontal: 4,
    paddingVertical: 1,
  },
  spotsPillText: {
    fontSize: 9,
    fontWeight: '800',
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
    paddingVertical: 7,
    alignItems: 'center',
    borderRadius: BORDERS.radius.pill,
  },
  tabBtnActive: {
    backgroundColor: COLORS.primary, // Yellow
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
  applicantCardsList: {
    gap: 8,
    marginBottom: SPACING.md,
  },
  reviewCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.md,
    padding: SPACING.sm,
    ...SHADOWS.small,
  },
  cardAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    backgroundColor: '#FFF2C6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.sm,
  },
  cardInfoCol: {
    flex: 1,
  },
  cardAlias: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 12,
    fontWeight: '900',
    color: COLORS.textPrimary,
  },
  cardUniversity: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 10,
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
  },
  aiMatchBox: {
    alignItems: 'center',
    marginRight: 6,
  },
  aiMatchLabel: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 9,
    color: COLORS.textSecondary,
    marginBottom: 2,
  },
  aiScorePill: {
    backgroundColor: '#DCFCE7',
    borderWidth: 1.5,
    borderColor: '#10B981',
    borderRadius: 8,
    paddingVertical: 2,
    paddingHorizontal: 8,
  },
  aiScoreText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 11,
    fontWeight: '900',
    color: '#065F46',
  },
  membersPlaceholder: {
    padding: SPACING.lg,
    backgroundColor: COLORS.surface,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.md,
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  membersPlaceholderText: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 11,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  noticeBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#E0F2FE',
    borderWidth: BORDERS.width,
    borderColor: '#0284C7',
    borderRadius: BORDERS.radius.md,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    ...SHADOWS.small,
  },
  noticeText: {
    flex: 1,
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 11,
    color: '#0369A1',
    lineHeight: 16,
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
  emptyContainer: {
    backgroundColor: COLORS.surface,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.lg,
    padding: SPACING.xl,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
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
