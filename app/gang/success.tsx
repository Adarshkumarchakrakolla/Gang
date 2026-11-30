import React from 'react';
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
import { RetroButton } from '../../components/RetroButton';
import { useGangStore } from '../../store/gangStore';

export default function GangSuccessScreen() {
  const router = useRouter();
  const { creationDraft, activeGang } = useGangStore();

  const gangName = activeGang?.name || creationDraft.name || 'Your Gang';
  const gangDesc =
    activeGang?.description ||
    creationDraft.description ||
    'Welcome to your new circle.';
  const interests =
    activeGang?.interests || (creationDraft.interests.length > 0 ? creationDraft.interests : ['Campus', 'Community']);
  const capacity = activeGang?.capacity || creationDraft.capacity || 8;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Header */}
        <View style={styles.topHeader}>
          <TouchableOpacity
            onPress={() => router.replace('/(tabs)')}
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
          <Text style={styles.megaphoneIcon}>📣</Text>
          <Text style={styles.title}>Gang Created Successfully!</Text>
        </View>
        <Text style={styles.subtitle}>
          Your gang is now live and ready to receive applications.
        </Text>

        {/* Gang Summary Card */}
        <View style={styles.summaryCard}>
          <View style={styles.cardHeaderRow}>
            <View style={styles.nightArtBox}>
              <Text style={{ fontSize: 32 }}>🌙 🧑‍🤝‍🧑</Text>
            </View>
            <View style={styles.titleCol}>
              <View style={styles.titleWithBadge}>
                <Text style={styles.gangName} numberOfLines={1}>
                  {gangName}
                </Text>
                <View style={styles.adminBadge}>
                  <Text style={styles.adminBadgeText}>👑 You are Admin</Text>
                </View>
              </View>
              <Text style={styles.gangDesc} numberOfLines={2}>
                {gangDesc}
              </Text>
            </View>
          </View>

          {/* Interests Tags */}
          <View style={styles.tagsRow}>
            {interests.map((tag, idx) => (
              <View key={idx} style={styles.tagPill}>
                <Text style={styles.tagText}>{tag}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Card: Vibe Check Configured */}
        <View style={[styles.card, { backgroundColor: '#F5F3FF' }]}>
          <View style={styles.vibeConfigHeader}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Text style={styles.cardIcon}>📋</Text>
              <Text style={styles.cardTitle}>Vibe Check Configured</Text>
            </View>
            <Ionicons name="checkmark-circle" size={22} color="#10B981" />
          </View>

          <View style={styles.statsPillRow}>
            <View style={styles.miniStatBox}>
              <Text style={styles.miniStatText}>🎯 10 Questions</Text>
            </View>
            <View style={styles.dividerV} />
            <View style={styles.miniStatBox}>
              <Text style={styles.miniStatText}>4 MCQs</Text>
            </View>
            <View style={styles.miniStatBox}>
              <Text style={styles.miniStatText}>3 Short</Text>
            </View>
            <View style={styles.miniStatBox}>
              <Text style={styles.miniStatText}>3 Long</Text>
            </View>
          </View>

          <View style={styles.checkConfirmRow}>
            <Ionicons name="checkbox" size={16} color="#FFCC00" />
            <Text style={styles.checkConfirmText}>
              Your custom questions are saved and will be shown to all applicants.
            </Text>
          </View>
        </View>

        {/* Card: What Happens Next? */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardIcon}>🧑‍🤝‍🧑</Text>
            <Text style={styles.cardTitle}>What Happens Next?</Text>
          </View>

          {/* Timeline */}
          <View style={styles.timelineItem}>
            <View style={styles.timelineDot} />
            <View style={styles.timelineContent}>
              <View style={styles.stepTitleRow}>
                <Ionicons name="paper-plane-outline" size={16} color={COLORS.textPrimary} style={{ marginRight: 6 }} />
                <Text style={styles.stepTitle}>Receive Applications</Text>
              </View>
              <Text style={styles.stepDesc}>
                People who match your interests can now apply to your gang.
              </Text>
            </View>
          </View>

          <View style={styles.timelineItem}>
            <View style={styles.timelineDot} />
            <View style={styles.timelineContent}>
              <View style={styles.stepTitleRow}>
                <Ionicons name="clipboard-outline" size={16} color={COLORS.textPrimary} style={{ marginRight: 6 }} />
                <Text style={styles.stepTitle}>Review &amp; Shortlist</Text>
              </View>
              <Text style={styles.stepDesc}>
                Go through their vibe check answers and profiles.
              </Text>
            </View>
          </View>

          <View style={styles.timelineItem}>
            <View style={styles.timelineDot} />
            <View style={styles.timelineContent}>
              <View style={styles.stepTitleRow}>
                <Ionicons name="hand-left-outline" size={16} color={COLORS.textPrimary} style={{ marginRight: 6 }} />
                <Text style={styles.stepTitle}>Mutual Approval</Text>
              </View>
              <Text style={styles.stepDesc}>
                Once you and the applicant approve each other, they join the gang.
              </Text>
            </View>
          </View>
        </View>

        {/* Capacity & Identity Reveal Rules Row */}
        <View style={styles.statsSummaryRow}>
          <View style={styles.statSummaryCol}>
            <Text style={styles.statSummaryIcon}>👥</Text>
            <Text style={styles.statSummaryTitle}>Gang Capacity</Text>
            <Text style={styles.statSummaryVal}>{capacity} Members</Text>
          </View>
          <View style={styles.statSummaryDivider} />
          <View style={styles.statSummaryCol}>
            <Text style={styles.statSummaryIcon}>👁️</Text>
            <Text style={styles.statSummaryTitle}>Identity Reveal</Text>
            <Text style={styles.statSummaryVal}>After mutual approval only</Text>
          </View>
        </View>

        {/* Actions */}
        <RetroButton
          title="View Applications →"
          onPress={() => router.push('/applications')}
          style={styles.actionBtn}
        />

        <RetroButton
          title="Back to Dashboard"
          onPress={() => router.replace('/(tabs)')}
          variant="surface"
          style={styles.actionBtn}
        />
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
  megaphoneIcon: {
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
  summaryCard: {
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
  },
  nightArtBox: {
    width: 60,
    height: 60,
    backgroundColor: '#1E1B4B', // Dark indigo night
    borderRadius: BORDERS.radius.md,
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  titleCol: {
    flex: 1,
  },
  titleWithBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  gangName: {
    flex: 1,
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: TYPOGRAPHY.size.md,
    fontWeight: '900',
    color: COLORS.textPrimary,
    marginRight: 4,
  },
  adminBadge: {
    backgroundColor: '#F3E8FF',
    borderWidth: 1,
    borderColor: '#C084FC',
    borderRadius: 6,
    paddingVertical: 2,
    paddingHorizontal: 6,
  },
  adminBadgeText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 9,
    fontWeight: '800',
    color: '#7E22CE',
  },
  gangDesc: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 11,
    color: COLORS.textSecondary,
    lineHeight: 16,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: SPACING.sm,
  },
  tagPill: {
    backgroundColor: '#FFF8F0',
    borderWidth: 1,
    borderColor: BORDERS.color,
    borderRadius: 6,
    paddingVertical: 2,
    paddingHorizontal: 8,
  },
  tagText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  card: {
    backgroundColor: '#FFFBEF',
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.lg,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    ...SHADOWS.retro,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  cardIcon: {
    fontSize: 18,
    marginRight: 6,
  },
  cardTitle: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: TYPOGRAPHY.size.md,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  vibeConfigHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  statsPillRow: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: BORDERS.color,
    borderRadius: 8,
    paddingVertical: 4,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.sm,
  },
  miniStatBox: {
    alignItems: 'center',
  },
  miniStatText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  dividerV: {
    width: 1,
    height: 16,
    backgroundColor: '#E5E7EB',
  },
  checkConfirmRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkConfirmText: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 11,
    color: COLORS.textPrimary,
    marginLeft: 6,
    flex: 1,
  },
  timelineItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: SPACING.sm,
  },
  timelineDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#FFCC00',
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    marginTop: 4,
    marginRight: 10,
  },
  timelineContent: {
    flex: 1,
  },
  stepTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 2,
  },
  stepTitle: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  stepDesc: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 11,
    color: COLORS.textSecondary,
    lineHeight: 16,
  },
  statsSummaryRow: {
    flexDirection: 'row',
    backgroundColor: '#F0FDF4', // Light green
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.md,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
    ...SHADOWS.small,
  },
  statSummaryCol: {
    flex: 1,
    alignItems: 'center',
  },
  statSummaryIcon: {
    fontSize: 18,
    marginBottom: 2,
  },
  statSummaryTitle: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 10,
    color: COLORS.textSecondary,
  },
  statSummaryVal: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.textPrimary,
    textAlign: 'center',
  },
  statSummaryDivider: {
    width: 1,
    height: 32,
    backgroundColor: '#D1FAE5',
    marginHorizontal: 8,
  },
  actionBtn: {
    width: '100%',
    marginBottom: SPACING.sm,
  },
});
