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
import { RetroButton } from '../../components/RetroButton';
import { useAuthStore } from '../../store/authStore';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';

interface NotificationItem {
  id: string;
  type: 'gang' | 'matches' | 'updates';
  title: string;
  body: string;
  time: string;
  isRead: boolean;
  route: string;
  icon: keyof typeof Ionicons.glyphMap;
  iconBg: string;
  iconColor: string;
}

export default function NotificationsScreen() {
  const router = useRouter();
  const { user, profile } = useAuthStore();

  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [activeFilter, setActiveFilter] = useState<'all' | 'gang' | 'matches' | 'updates'>('all');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let isCancelled = false;
    async function loadRealNotifications() {
      if (!isSupabaseConfigured() || !user) {
        setNotifications([]);
        return;
      }

      try {
        const items: NotificationItem[] = [];

        // 1. Check account verification notification
        if (profile?.is_verified) {
          items.push({
            id: 'notif-verified',
            type: 'updates',
            title: 'RGUKT Verification Confirmed',
            body: `Your @rguktn.ac.in credentials (${profile.university_email}) are confirmed. Welcome to campus!`,
            time: 'Active',
            isRead: true,
            route: '/(tabs)/profile',
            icon: 'shield-checkmark',
            iconBg: '#EDE9FE',
            iconColor: '#6D28D9',
          });
        }

        // 2. Fetch real active applications
        const { data: apps } = await supabase
          .from('gang_applications')
          .select('id, gang_id, status, submitted_at, gang:gangs(name)')
          .eq('applicant_id', user.id)
          .order('submitted_at', { ascending: false });

        if (apps && apps.length > 0) {
          apps.forEach((app: any) => {
            const gangName = app.gang?.name || 'Gang';
            if (app.status === 'SHORTLISTED' || app.status === 'CHAT_ACTIVE') {
              items.push({
                id: `notif-app-${app.id}`,
                type: 'gang',
                title: 'Shortlisted for Vibe Check!',
                body: `Your Vibe Check for ${gangName} has been shortlisted. Enter the anonymous room to chat!`,
                time: 'Recent',
                isRead: false,
                route: `/chat/${app.gang_id}`,
                icon: 'chatbubble',
                iconBg: '#FEF3C7',
                iconColor: '#B45309',
              });
            } else if (app.status === 'VOTING_PENDING') {
              items.push({
                id: `notif-vote-${app.id}`,
                type: 'gang',
                title: 'Mutual Approval In Progress',
                body: `Voting is underway for ${gangName}. Cast your confirmation vote!`,
                time: 'Recent',
                isRead: false,
                route: `/chat/mutual-approval?gangId=${app.gang_id}`,
                icon: 'checkmark-circle',
                iconBg: '#D1FAE5',
                iconColor: '#065F46',
              });
            } else if (app.status === 'ACCEPTED') {
              items.push({
                id: `notif-accepted-${app.id}`,
                type: 'matches',
                title: 'Gang Membership Confirmed!',
                body: `Congratulations! Both parties mutually approved. Welcome to ${gangName}!`,
                time: 'Recent',
                isRead: false,
                route: `/gang/welcome?gangId=${app.gang_id}`,
                icon: 'sparkles',
                iconBg: '#DBEAFE',
                iconColor: '#1E40AF',
              });
            }
          });
        }

        // 3. Fetch real active gang memberships
        const { data: memberships } = await supabase
          .from('gang_members')
          .select('gang_id, role, joined_at, gang:gangs(name, status, expires_at)')
          .eq('user_id', user.id)
          .eq('membership_status', 'ACTIVE');

        if (memberships && memberships.length > 0) {
          memberships.forEach((m: any) => {
            const gangName = m.gang?.name || 'Your Gang';
            if (m.gang?.status === 'REVEALED') {
              items.push({
                id: `notif-revealed-${m.gang_id}`,
                type: 'matches',
                title: 'Identities Revealed & Meetup Ready',
                body: `${gangName} identities are unlocked. Connect with your circle before the 24h timer expires!`,
                time: 'Today',
                isRead: false,
                route: `/meetup?gangId=${m.gang_id}`,
                icon: 'location',
                iconBg: '#DBEAFE',
                iconColor: '#1E40AF',
              });
            }
          });
        }

        if (!isCancelled) {
          setNotifications(items);
        }
      } catch {
        if (!isCancelled) {
          setNotifications([]);
        }
      }
    }

    loadRealNotifications();
    return () => {
      isCancelled = true;
    };
  }, [user, profile, refreshKey]);

  const filtered = notifications.filter((item) => {
    if (activeFilter === 'all') return true;
    return item.type === activeFilter;
  });

  const handleMarkAsRead = (id: string, route: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
    );
    router.push(route as any);
  };

  const handleClearAll = () => {
    setNotifications([]);
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    setRefreshKey((k) => k + 1);
    setIsRefreshing(false);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
          accessibilityLabel="Back"
        >
          <Ionicons name="arrow-back" size={20} color={COLORS.textPrimary} />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Notifications</Text>

        {notifications.length > 0 ? (
          <TouchableOpacity onPress={handleClearAll}>
            <Text style={styles.clearAllText}>Clear All</Text>
          </TouchableOpacity>
        ) : (
          <View style={{ width: 38 }} />
        )}
      </View>

      {/* Filter Pills */}
      <View style={styles.filterPillsContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterPillsScroll}
        >
          {(['all', 'gang', 'matches', 'updates'] as const).map((filter) => {
            const isActive = activeFilter === filter;
            const count =
              filter === 'all'
                ? notifications.length
                : notifications.filter((n) => n.type === filter).length;
            return (
              <TouchableOpacity
                key={filter}
                style={[styles.filterPill, isActive && styles.filterPillActive]}
                onPress={() => setActiveFilter(filter)}
              >
                <Text style={[styles.filterPillText, isActive && styles.filterPillTextActive]}>
                  {filter.toUpperCase()} ({count})
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {filtered.length > 0 ? (
          <View style={styles.notificationsList}>
            {filtered.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={[styles.notificationCard, !item.isRead && styles.unreadCard]}
                onPress={() => handleMarkAsRead(item.id, item.route)}
                activeOpacity={0.85}
              >
                <View style={[styles.iconCircle, { backgroundColor: item.iconBg }]}>
                  <Ionicons name={item.icon} size={18} color={item.iconColor} />
                </View>

                <View style={styles.notifContent}>
                  <View style={styles.notifHeaderRow}>
                    <Text style={styles.notifTitle}>{item.title}</Text>
                    <Text style={styles.notifTime}>{item.time}</Text>
                  </View>
                  <Text style={styles.notifBody}>{item.body}</Text>
                </View>

                {!item.isRead && <View style={styles.unreadDot} />}
              </TouchableOpacity>
            ))}
          </View>
        ) : (
          /* Empty State */
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIconCircle}>
              <Ionicons name="notifications-off-outline" size={36} color={COLORS.textSecondary} />
            </View>
            <Text style={styles.emptyTitle}>NO NOTIFICATIONS</Text>
            <Text style={styles.emptySubtitle}>
              You are completely caught up! We will notify you when vibe checks, approvals, or gang updates arrive.
            </Text>

            <RetroButton
              title={isRefreshing ? 'REFRESHING...' : 'REFRESH FEED'}
              variant="primary"
              onPress={handleRefresh}
              disabled={isRefreshing}
              style={{ marginTop: SPACING.lg, width: '100%' }}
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
    justifyContent: 'space-between',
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
  headerTitle: {
    fontSize: TYPOGRAPHY.size.xl,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  clearAllText: {
    fontSize: TYPOGRAPHY.size.sm,
    color: COLORS.textSecondary,
    fontWeight: '700',
  },
  filterPillsContainer: {
    borderBottomWidth: BORDERS.width,
    borderBottomColor: BORDERS.color,
    backgroundColor: COLORS.surface,
  },
  filterPillsScroll: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    gap: SPACING.xs,
  },
  filterPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: BORDERS.radius.full,
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    backgroundColor: COLORS.background,
  },
  filterPillActive: {
    backgroundColor: COLORS.primary,
  },
  filterPillText: {
    fontSize: TYPOGRAPHY.size.xs,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  filterPillTextActive: {
    color: COLORS.textPrimary,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: SPACING.md,
  },
  notificationsList: {
    gap: SPACING.sm,
  },
  notificationCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    backgroundColor: COLORS.surface,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.md,
    ...SHADOWS.retro,
  },
  unreadCard: {
    backgroundColor: '#FEFDF5',
    borderLeftWidth: 4,
    borderLeftColor: COLORS.primary,
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.sm,
  },
  notifContent: {
    flex: 1,
  },
  notifHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 2,
  },
  notifTitle: {
    fontSize: TYPOGRAPHY.size.sm,
    fontWeight: '800',
    color: COLORS.textPrimary,
    flex: 1,
  },
  notifTime: {
    fontSize: 10,
    color: COLORS.textMuted,
    fontWeight: '600',
    marginLeft: 6,
  },
  notifBody: {
    fontSize: TYPOGRAPHY.size.xs,
    color: COLORS.textSecondary,
    lineHeight: 16,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.primary,
    borderWidth: 1,
    borderColor: BORDERS.color,
    marginLeft: SPACING.xs,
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
