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
import { RetroButton } from '../../components/RetroButton';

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

const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-1',
    type: 'gang',
    title: 'Mutual Approval Alert!',
    body: '5 of 6 members voted YES on your application for Midnight Coders! 83% threshold achieved.',
    time: '5m ago',
    isRead: false,
    route: '/chat/mutual-approval?gangId=g-1',
    icon: 'checkmark-circle',
    iconBg: '#D1FAE5',
    iconColor: '#065F46',
  },
  {
    id: 'notif-2',
    type: 'gang',
    title: 'New Anonymous Message',
    body: 'User_M7: "Excited to meet our shortlisted candidates! Loved your answers."',
    time: '24m ago',
    isRead: false,
    route: '/chat/g-1',
    icon: 'chatbubble',
    iconBg: '#FEF3C7',
    iconColor: '#B45309',
  },
  {
    id: 'notif-3',
    type: 'matches',
    title: 'Meetup Location Decided',
    body: 'Midnight Coders meetup set for RGUKT Central Cafeteria (Beside SAC Ground) at 5:30 PM.',
    time: '1h ago',
    isRead: true,
    route: '/meetup?gangId=g-1',
    icon: 'location',
    iconBg: '#DBEAFE',
    iconColor: '#1E40AF',
  },
  {
    id: 'notif-4',
    type: 'updates',
    title: 'RGUKT Verification Confirmed',
    body: 'Your @rguktn.ac.in credentials have been verified for the current academic session.',
    time: 'Yesterday',
    isRead: true,
    route: '/(tabs)/profile',
    icon: 'shield-checkmark',
    iconBg: '#EDE9FE',
    iconColor: '#6D28D9',
  },
];

export default function NotificationsScreen() {
  const router = useRouter();

  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [activeFilter, setActiveFilter] = useState<'all' | 'gang' | 'matches' | 'updates'>('all');
  const [isRefreshing, setIsRefreshing] = useState(false);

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

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setNotifications(INITIAL_NOTIFICATIONS);
      setIsRefreshing(false);
    }, 600);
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
          /* Screen 41: Empty / Refresh State */
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIconCircle}>
              <Ionicons name="notifications-off-outline" size={36} color={COLORS.textSecondary} />
            </View>
            <Text style={styles.emptyTitle}>NO NOTIFICATIONS</Text>
            <Text style={styles.emptySubtitle}>
              You are completely caught up! We will notify you when vibe checks, approvals, or gang messages arrive.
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
    fontSize: TYPOGRAPHY.size.lg,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  clearAllText: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.orange,
  },
  filterPillsContainer: {
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1.5,
    borderBottomColor: BORDERS.color,
    paddingVertical: 8,
  },
  filterPillsScroll: {
    paddingHorizontal: SPACING.md,
    gap: 8,
  },
  filterPill: {
    backgroundColor: COLORS.background,
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.full,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  filterPillActive: {
    backgroundColor: COLORS.primary,
  },
  filterPillText: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  filterPillTextActive: {
    fontWeight: '900',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: SPACING.md,
    paddingBottom: SPACING.xxl,
  },
  notificationsList: {
    gap: 10,
  },
  notificationCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: COLORS.surface,
    borderWidth: 2,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.md,
    padding: SPACING.md,
    position: 'relative',
    ...SHADOWS.retro,
  },
  unreadCard: {
    backgroundColor: '#FFFDF0',
    borderColor: '#D97706',
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  notifContent: {
    flex: 1,
  },
  notifHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  notifTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.textPrimary,
    flex: 1,
    marginRight: 6,
  },
  notifTime: {
    fontSize: 10,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  notifBody: {
    fontSize: 11,
    color: COLORS.textSecondary,
    lineHeight: 16,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.orange,
    position: 'absolute',
    top: 10,
    right: 10,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: SPACING.xxl,
    paddingHorizontal: SPACING.lg,
  },
  emptyIconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: COLORS.surfaceDark,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.md,
    ...SHADOWS.retro,
  },
  emptyTitle: {
    fontSize: TYPOGRAPHY.size.lg,
    fontWeight: '900',
    color: COLORS.textPrimary,
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  emptySubtitle: {
    fontSize: 12,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 18,
  },
});
