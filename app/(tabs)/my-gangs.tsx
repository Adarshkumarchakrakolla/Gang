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
import { RetroButton } from '../../components/RetroButton';
import { useGangStore } from '../../store/gangStore';
import { useAuthStore } from '../../store/authStore';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';

interface PastGangItem {
  id: string;
  name: string;
  category: string;
  membersCount: number;
  vanishedAt: string;
}

export default function MyGangsTab() {
  const router = useRouter();
  const { user } = useAuthStore();
  const { activeGang, fetchMyActiveJourney } = useGangStore();

  const [activeTab, setActiveTab] = useState<'active' | 'past'>('active');
  const [pastGangs, setPastGangs] = useState<PastGangItem[]>([]);
  const [timeRemainingStr, setTimeRemainingStr] = useState<string>('24h Window');

  useEffect(() => {
    let isCancelled = false;
    async function loadData() {
      if (!isSupabaseConfigured() || !user) return;

      // 1. Fetch active journey
      await fetchMyActiveJourney(user.id);

      // 2. Fetch past memberships
      try {
        const { data, error } = await supabase
          .from('gang_members')
          .select('*, gang:gangs(*)')
          .eq('user_id', user.id)
          .neq('membership_status', 'ACTIVE')
          .order('joined_at', { ascending: false });

        if (!isCancelled) {
          if (!error && data) {
            const mapped: PastGangItem[] = data.map((d: any) => ({
              id: d.gang?.id || d.id,
              name: d.gang?.name || 'Past Circle',
              category: (d.gang?.interests && d.gang?.interests[0]) || 'CAMPUS',
              membersCount: d.gang?.member_count || 8,
              vanishedAt: d.left_at
                ? new Date(d.left_at).toLocaleDateString()
                : 'Completed',
            }));
            setPastGangs(mapped);
          } else {
            setPastGangs([]);
          }
        }
      } catch {
        if (!isCancelled) {
          setPastGangs([]);
        }
      }
    }

    loadData();
    return () => {
      isCancelled = true;
    };
  }, [user, fetchMyActiveJourney]);

  // Live timer calculation if gang is revealed
  useEffect(() => {
    if (!activeGang?.expires_at) return;

    const updateTimer = () => {
      const expiryMs = new Date(activeGang.expires_at!).getTime();
      const diffSecs = Math.max(0, Math.floor((expiryMs - Date.now()) / 1000));
      if (diffSecs <= 0) {
        setTimeRemainingStr('Expired');
        return;
      }
      const hrs = Math.floor(diffSecs / 3600);
      const mins = Math.floor((diffSecs % 3600) / 60);
      setTimeRemainingStr(`⏳ ${hrs}h ${mins}m left`);
    };

    updateTimer();
    const interval = setInterval(updateTimer, 60000);
    return () => clearInterval(interval);
  }, [activeGang?.expires_at]);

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
            ACTIVE GANG {activeGang ? '(1)' : '(0)'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tabButton, activeTab === 'past' && styles.tabButtonActive]}
          onPress={() => setActiveTab('past')}
        >
          <Text
            style={[styles.tabText, activeTab === 'past' && styles.tabTextActive]}
          >
            PAST CIRCLES ({pastGangs.length})
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {activeTab === 'active' ? (
          activeGang ? (
            <>
              {/* Active Gang Card */}
              <View style={styles.activeGangCard}>
                <View style={styles.activeCardHeader}>
                  <View style={styles.statusBadge}>
                    <View style={styles.greenPulseDot} />
                    <Text style={styles.statusBadgeText}>ACTIVE CIRCLE</Text>
                  </View>
                  <Text style={styles.vanishCountdownText}>{timeRemainingStr}</Text>
                </View>

                <Text style={styles.gangName}>{activeGang.name}</Text>
                <Text style={styles.gangDesc}>{activeGang.description}</Text>

                {/* Stats Row */}
                <View style={styles.statsRow}>
                  <View style={styles.statBox}>
                    <Text style={styles.statVal}>
                      {activeGang.member_count} / {activeGang.capacity}
                    </Text>
                    <Text style={styles.statLbl}>Members</Text>
                  </View>
                  <View style={styles.statDivider} />
                  <View style={styles.statBox}>
                    <Text style={styles.statVal}>
                      {activeGang.status === 'REVEALED' ? '✓ Passed' : 'In Progress'}
                    </Text>
                    <Text style={styles.statLbl}>Mutual Approval</Text>
                  </View>
                  <View style={styles.statDivider} />
                  <View style={styles.statBox}>
                    <Text style={styles.statVal}>
                      {activeGang.status === 'REVEALED' ? 'Revealed' : 'Anonymous'}
                    </Text>
                    <Text style={styles.statLbl}>Identities</Text>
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
                      title={`MEMBERS (${activeGang.member_count})`}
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
            /* Empty State for Active Gang */
            <View style={styles.emptyContainer}>
              <View style={styles.emptyIconCircle}>
                <Ionicons name="people-outline" size={40} color={COLORS.textSecondary} />
              </View>
              <Text style={styles.emptyTitle}>NO ACTIVE GANG</Text>
              <Text style={styles.emptySubtitle}>
                You are not currently in an active gang journey. Find and join a circle tailored to your vibe or start your own!
              </Text>
              <RetroButton
                title="EXPLORE GANGS →"
                variant="primary"
                onPress={() => router.push('/(tabs)/discover')}
                style={{ marginTop: SPACING.lg, width: '100%' }}
              />
            </View>
          )
        ) : pastGangs.length > 0 ? (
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
        ) : (
          /* Empty State for Past Gangs */
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIconCircle}>
              <Ionicons name="time-outline" size={40} color={COLORS.textSecondary} />
            </View>
            <Text style={styles.emptyTitle}>NO PAST CIRCLES</Text>
            <Text style={styles.emptySubtitle}>
              You do not have any past expired gangs yet. Once a gang completes its 24-hour cycle, it will be catalogued here.
            </Text>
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
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: BORDERS.radius.full,
  },
  ruleBadgeText: {
    fontSize: 11,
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
  },
  tabButtonActive: {
    borderBottomWidth: 3,
    borderBottomColor: COLORS.primary,
  },
  tabText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.textMuted,
    letterSpacing: 0.5,
  },
  tabTextActive: {
    color: COLORS.textPrimary,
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
    gap: 6,
    backgroundColor: '#DCFCE7',
    borderWidth: 1,
    borderColor: '#16A34A',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: BORDERS.radius.full,
  },
  greenPulseDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#16A34A',
  },
  statusBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#15803D',
  },
  vanishCountdownText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.textPrimary,
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: BORDERS.radius.full,
    borderWidth: 1,
    borderColor: BORDERS.color,
  },
  gangName: {
    fontSize: TYPOGRAPHY.size.xxl,
    fontWeight: '900',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  gangDesc: {
    fontSize: TYPOGRAPHY.size.sm,
    color: COLORS.textSecondary,
    marginBottom: SPACING.md,
    lineHeight: 18,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: COLORS.background,
    borderWidth: 1,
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
    fontSize: 10,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    height: 24,
    backgroundColor: '#E5E7EB',
  },
  cardActions: {
    marginTop: SPACING.xs,
  },
  actionRowTwo: {
    flexDirection: 'row',
  },
  ruleInfoBox: {
    flexDirection: 'row',
    backgroundColor: '#FEF3C7',
    borderWidth: 1,
    borderColor: '#F59E0B',
    borderRadius: BORDERS.radius.md,
    padding: SPACING.md,
    marginTop: SPACING.md,
    alignItems: 'center',
  },
  ruleInfoText: {
    flex: 1,
    fontSize: 11,
    color: '#92400E',
    marginLeft: 8,
    lineHeight: 16,
  },
  pastGangCard: {
    backgroundColor: COLORS.surface,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.md,
    padding: SPACING.md,
    marginBottom: SPACING.md,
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
  },
  vanishedBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.textSecondary,
  },
  vanishedTimeText: {
    fontSize: 11,
    color: COLORS.textMuted,
  },
  pastGangName: {
    fontSize: TYPOGRAPHY.size.lg,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginBottom: 2,
  },
  pastGangMeta: {
    fontSize: TYPOGRAPHY.size.xs,
    color: COLORS.textSecondary,
    marginBottom: 10,
  },
  viewRecapBtn: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: BORDERS.color,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: BORDERS.radius.sm,
  },
  viewRecapBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.xxl,
    paddingHorizontal: SPACING.lg,
  },
  emptyIconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 2,
    borderColor: BORDERS.color,
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.md,
    ...SHADOWS.retro,
  },
  emptyTitle: {
    fontSize: TYPOGRAPHY.size.lg,
    fontWeight: '900',
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  emptySubtitle: {
    fontSize: TYPOGRAPHY.size.sm,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
});
