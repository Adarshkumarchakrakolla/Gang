import React, { useState } from 'react';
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

export default function MyGangsTab() {
  const router = useRouter();
  const { gangs } = useGangStore();

  const [activeTab, setActiveTab] = useState<'active' | 'past'>('active');

  const activeGang = gangs[0] || {
    id: 'g-1',
    name: 'Midnight Coders',
    description: 'Competitive coding, hackathons, and late-night campus chai.',
  };

  const pastGangs = [
    {
      id: 'past-1',
      name: 'Weekend Trekkers',
      category: 'FITNESS',
      membersCount: 8,
      vanishedAt: '3 days ago',
    },
    {
      id: 'past-2',
      name: 'Acoustic Jam RGUKT',
      category: 'MUSIC',
      membersCount: 8,
      vanishedAt: '2 weeks ago',
    },
  ];

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTitleRow}>
          <RetroLogo size="small" />
          <Text style={styles.title}>MY GANG</Text>
        </View>
        <View style={styles.ruleBadge}>
          <Text style={styles.ruleBadgeText}>1 Gang at a Time</Text>
        </View>
      </View>

      {/* Tabs */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tabButton, activeTab === 'active' && styles.tabButtonActive]}
          onPress={() => setActiveTab('active')}
        >
          <Text
            style={[styles.tabText, activeTab === 'active' && styles.tabTextActive]}
          >
            ACTIVE GANG (1)
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tabButton, activeTab === 'past' && styles.tabButtonActive]}
          onPress={() => setActiveTab('past')}
        >
          <Text
            style={[styles.tabText, activeTab === 'past' && styles.tabTextActive]}
          >
            PAST CIRCLES (2)
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {activeTab === 'active' ? (
          <>
            {/* Active Gang Card */}
            <View style={styles.activeGangCard}>
              <View style={styles.activeCardHeader}>
                <View style={styles.statusBadge}>
                  <View style={styles.greenPulseDot} />
                  <Text style={styles.statusBadgeText}>ACTIVE CIRCLE</Text>
                </View>
                <Text style={styles.vanishCountdownText}>⏳ 23h 48m left</Text>
              </View>

              <Text style={styles.gangName}>{activeGang.name}</Text>
              <Text style={styles.gangDesc}>{activeGang.description}</Text>

              {/* Stats Row */}
              <View style={styles.statsRow}>
                <View style={styles.statBox}>
                  <Text style={styles.statVal}>8 / 8</Text>
                  <Text style={styles.statLbl}>Members</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statBox}>
                  <Text style={styles.statVal}>✓ Pass</Text>
                  <Text style={styles.statLbl}>Mutual Approval</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statBox}>
                  <Text style={styles.statVal}>Revealed</Text>
                  <Text style={styles.statLbl}>Identities</Text>
                </View>
              </View>

              {/* Members Avatars Row */}
              <View style={styles.membersRow}>
                <View style={[styles.avatarBubble, { backgroundColor: '#FDE68A' }]}>
                  <Text style={styles.avatarEmoji}>👑</Text>
                </View>
                <View style={[styles.avatarBubble, { backgroundColor: '#BFDBFE', marginLeft: -8 }]}>
                  <Text style={styles.avatarEmoji}>🦊</Text>
                </View>
                <View style={[styles.avatarBubble, { backgroundColor: '#BBF7D0', marginLeft: -8 }]}>
                  <Text style={styles.avatarEmoji}>🐼</Text>
                </View>
                <View style={[styles.avatarBubble, { backgroundColor: '#FED7AA', marginLeft: -8 }]}>
                  <Text style={styles.avatarEmoji}>⚡</Text>
                </View>
                <View style={[styles.avatarBubble, { backgroundColor: '#DDD6FE', marginLeft: -8 }]}>
                  <Text style={styles.avatarEmoji}>🚀</Text>
                </View>
                <View style={[styles.avatarBubble, { backgroundColor: '#FBCFE8', marginLeft: -8 }]}>
                  <Text style={styles.avatarEmoji}>🎸</Text>
                </View>
                <View style={[styles.avatarBubble, { backgroundColor: '#A7F3D0', marginLeft: -8 }]}>
                  <Text style={styles.avatarEmoji}>🧪</Text>
                </View>
                <View style={[styles.avatarBubble, { backgroundColor: '#FEF08A', marginLeft: -8 }]}>
                  <Text style={styles.avatarEmoji}>✨</Text>
                </View>
              </View>

              {/* Action Buttons */}
              <View style={styles.cardActions}>
                <RetroButton
                  title="MEETUP HUB →"
                  variant="primary"
                  onPress={() => router.push(`/meetup?gangId=${activeGang.id}` as any)}
                  style={{ marginBottom: 8, width: '100%' }}
                />

                <View style={styles.actionRowTwo}>
                  <RetroButton
                    title="REVEALED (8)"
                    variant="surface"
                    onPress={() => router.push(`/gang/revealed?gangId=${activeGang.id}` as any)}
                    style={{ flex: 1, marginRight: 6 }}
                  />

                  <RetroButton
                    title="VIBE CHAT"
                    variant="surface"
                    onPress={() => router.push(`/chat/${activeGang.id}` as any)}
                    style={{ flex: 1 }}
                  />
                </View>
              </View>
            </View>

            {/* Information Callout */}
            <View style={styles.ruleInfoBox}>
              <Ionicons name="information-circle" size={20} color={COLORS.textPrimary} />
              <Text style={styles.ruleInfoText}>
                Remember: To foster authentic connections, you can only be in one gang at a time. This gang will expire after 24h, unlocking your slot.
              </Text>
            </View>
          </>
        ) : (
          <>
            {pastGangs.map((item) => (
              <View key={item.id} style={styles.pastGangCard}>
                <View style={styles.pastHeader}>
                  <View style={styles.vanishedBadge}>
                    <Ionicons name="hourglass" size={12} color={COLORS.textSecondary} />
                    <Text style={styles.vanishedBadgeText}>VANISHED</Text>
                  </View>
                  <Text style={styles.vanishedTimeText}>{item.vanishedAt}</Text>
                </View>

                <Text style={styles.pastGangName}>{item.name}</Text>
                <Text style={styles.pastGangMeta}>
                  {item.category} • {item.membersCount} Members Connected
                </Text>

                <TouchableOpacity
                  style={styles.viewRecapBtn}
                  onPress={() => router.push('/gang/expired' as any)}
                >
                  <Text style={styles.viewRecapBtnText}>View Vanish Recap →</Text>
                </TouchableOpacity>
              </View>
            ))}
          </>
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
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderBottomWidth: BORDERS.width,
    borderBottomColor: BORDERS.color,
    backgroundColor: COLORS.background,
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: TYPOGRAPHY.size.xl,
    fontWeight: '900',
    color: COLORS.textPrimary,
    letterSpacing: 0.5,
  },
  ruleBadge: {
    backgroundColor: '#FEF3C7',
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.full,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  ruleBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  tabContainer: {
    flexDirection: 'row',
    borderBottomWidth: BORDERS.width,
    borderBottomColor: BORDERS.color,
    backgroundColor: COLORS.surface,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderBottomWidth: 3,
    borderBottomColor: 'transparent',
  },
  tabButtonActive: {
    borderBottomColor: COLORS.primary,
    backgroundColor: COLORS.background,
  },
  tabText: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.textSecondary,
    letterSpacing: 0.5,
  },
  tabTextActive: {
    color: COLORS.textPrimary,
    fontWeight: '900',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: SPACING.md,
    paddingBottom: SPACING.xxl,
  },
  activeGangCard: {
    backgroundColor: COLORS.surface,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.lg,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    ...SHADOWS.retro,
  },
  activeCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#D1FAE5',
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.full,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  greenPulseDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#10B981',
  },
  statusBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#065F46',
  },
  vanishCountdownText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#DC2626',
  },
  gangName: {
    fontSize: TYPOGRAPHY.size.xl,
    fontWeight: '900',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  gangDesc: {
    fontSize: 12,
    color: COLORS.textSecondary,
    lineHeight: 18,
    marginBottom: SPACING.md,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: COLORS.background,
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.md,
    paddingVertical: 10,
    marginBottom: SPACING.md,
  },
  statBox: {
    alignItems: 'center',
  },
  statVal: {
    fontSize: 14,
    fontWeight: '900',
    color: COLORS.textPrimary,
  },
  statLbl: {
    fontSize: 9,
    color: COLORS.textSecondary,
    fontWeight: '700',
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    height: 24,
    backgroundColor: BORDERS.color,
  },
  membersRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  avatarBubble: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarEmoji: {
    fontSize: 18,
  },
  cardActions: {
    marginTop: SPACING.xs,
  },
  actionRowTwo: {
    flexDirection: 'row',
  },
  ruleInfoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FEF3C7',
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.md,
    padding: SPACING.sm,
  },
  ruleInfoText: {
    flex: 1,
    fontSize: 11,
    color: COLORS.textPrimary,
    lineHeight: 16,
  },
  pastGangCard: {
    backgroundColor: COLORS.surface,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.md,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    ...SHADOWS.retro,
  },
  pastHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  vanishedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.surfaceDark,
    borderRadius: BORDERS.radius.sm,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  vanishedBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: COLORS.textSecondary,
  },
  vanishedTimeText: {
    fontSize: 10,
    color: COLORS.textSecondary,
  },
  pastGangName: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  pastGangMeta: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 2,
    marginBottom: 8,
  },
  viewRecapBtn: {
    alignSelf: 'flex-start',
  },
  viewRecapBtnText: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.orange,
  },
});
