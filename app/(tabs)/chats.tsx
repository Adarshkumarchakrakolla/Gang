import React, { useEffect } from 'react';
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
import { useChatStore } from '../../store/chatStore';
import { useAuthStore } from '../../store/authStore';

export default function ChatsTab() {
  const router = useRouter();
  const { user } = useAuthStore();
  const { activeGang, activeApplication, fetchMyActiveJourney } = useGangStore();
  const { messagesByRoom, initializeRoom } = useChatStore();

  const activeGangId = activeGang?.id || activeApplication?.gang_id || null;
  const activeGangName = activeGang?.name || (activeApplication as any)?.gang?.name || 'Anonymous Circle';

  useEffect(() => {
    if (user?.id) {
      fetchMyActiveJourney(user.id);
    }
  }, [user, fetchMyActiveJourney]);

  useEffect(() => {
    if (activeGangId) {
      initializeRoom(activeGangId, user?.id);
    }
  }, [activeGangId, user?.id, initializeRoom]);

  const roomMessages = activeGangId ? messagesByRoom[activeGangId] || [] : [];
  const lastMessage = roomMessages[roomMessages.length - 1];

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTitleRow}>
          <RetroLogo size="small" />
          <Text style={styles.title}>GANG CHATS</Text>
        </View>
        <View style={styles.anonymityPill}>
          <Ionicons name="eye-off-outline" size={14} color={COLORS.textPrimary} />
          <Text style={styles.anonymityText}>Anonymous</Text>
        </View>
      </View>

      <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
        {/* Anonymity Banner */}
        <View style={styles.banner}>
          <View style={styles.bannerIcon}>
            <Text style={{ fontSize: 22 }}>🎭</Text>
          </View>
          <View style={styles.bannerTextContainer}>
            <Text style={styles.bannerTitle}>Single Shared Anonymous Rooms</Text>
            <Text style={styles.bannerSubtitle}>
              Everyone participates together in one room per gang. Real identities unlock after 70% mutual approval.
            </Text>
          </View>
        </View>

        {activeGangId ? (
          <>
            {/* Active Gang Anonymous Room Card */}
            <Text style={styles.sectionHeader}>ACTIVE GANG ROOM</Text>
            <TouchableOpacity
              style={styles.chatRoomCard}
              onPress={() => router.push(`/chat/${activeGangId}` as any)}
              activeOpacity={0.85}
            >
              <View style={styles.cardTopRow}>
                <View style={styles.avatarRow}>
                  <View style={[styles.avatarBubble, { backgroundColor: '#FDE68A' }]}>
                    <Text style={styles.avatarEmoji}>👑</Text>
                  </View>
                  <View style={[styles.avatarBubble, { backgroundColor: '#BFDBFE', marginLeft: -12 }]}>
                    <Text style={styles.avatarEmoji}>🎭</Text>
                  </View>
                  <View style={[styles.avatarBubble, { backgroundColor: '#BBF7D0', marginLeft: -12 }]}>
                    <Text style={styles.avatarEmoji}>⚡</Text>
                  </View>
                </View>

                <View style={styles.onlineBadge}>
                  <View style={styles.greenDot} />
                  <Text style={styles.onlineText}>Active Room</Text>
                </View>
              </View>

              <View style={styles.cardBody}>
                <Text style={styles.roomName}>{activeGangName}</Text>
                <Text style={styles.roomCategory}>RGUKT IIIT Nuzvid • Anonymous Vibe Check</Text>
                <Text style={styles.lastMessageText} numberOfLines={2}>
                  {lastMessage
                    ? `${lastMessage.senderAlias}: ${lastMessage.content}`
                    : 'No messages yet. Tap to start chatting anonymously!'}
                </Text>
              </View>

              <View style={styles.cardFooter}>
                <View style={styles.stagePill}>
                  <Ionicons name="git-network-outline" size={12} color={COLORS.textPrimary} />
                  <Text style={styles.stagePillText}>Stage 1: Vibe Chat</Text>
                </View>

                <View style={styles.openBtn}>
                  <Text style={styles.openBtnText}>Open Room →</Text>
                </View>
              </View>
            </TouchableOpacity>

            {/* Mutual Approval Quick Card */}
            <Text style={[styles.sectionHeader, { marginTop: SPACING.lg }]}>MUTUAL APPROVAL</Text>
            <View style={styles.approvalQuickCard}>
              <View style={styles.approvalQuickLeft}>
                <Text style={styles.approvalQuickTitle}>Ready for Mutual Approval?</Text>
                <Text style={styles.approvalQuickDesc}>
                  Cast your vote and check if the gang meets the 70% approval threshold.
                </Text>
              </View>
              <RetroButton
                title="VOTE"
                variant="primary"
                onPress={() => router.push(`/chat/mutual-approval?gangId=${activeGangId}` as any)}
                style={{ paddingHorizontal: 16 }}
              />
            </View>
          </>
        ) : (
          /* Empty State */
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIconCircle}>
              <Ionicons name="chatbubbles-outline" size={40} color={COLORS.textSecondary} />
            </View>
            <Text style={styles.emptyTitle}>NO ACTIVE GANG CHATS</Text>
            <Text style={styles.emptySubtitle}>
              You are not currently in an active gang journey. Discover available gangs or create your own to begin anonymous conversations!
            </Text>

            <RetroButton
              title="DISCOVER GANGS →"
              variant="primary"
              onPress={() => router.push('/(tabs)/discover')}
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
  anonymityPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.surfaceDark,
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: BORDERS.radius.full,
  },
  anonymityText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: SPACING.md,
    paddingBottom: SPACING.xxl,
  },
  banner: {
    flexDirection: 'row',
    backgroundColor: '#FEF3C7',
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.lg,
    padding: SPACING.md,
    marginBottom: SPACING.lg,
    ...SHADOWS.retro,
  },
  bannerIcon: {
    marginRight: SPACING.sm,
  },
  bannerTextContainer: {
    flex: 1,
  },
  bannerTitle: {
    fontSize: TYPOGRAPHY.size.sm,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  bannerSubtitle: {
    fontSize: TYPOGRAPHY.size.xs,
    color: COLORS.textSecondary,
    lineHeight: 16,
  },
  sectionHeader: {
    fontSize: TYPOGRAPHY.size.xs,
    fontWeight: '900',
    color: COLORS.textSecondary,
    letterSpacing: 1,
    marginBottom: SPACING.sm,
  },
  chatRoomCard: {
    backgroundColor: COLORS.surface,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.lg,
    padding: SPACING.md,
    ...SHADOWS.retro,
  },
  cardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  avatarRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarBubble: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarEmoji: {
    fontSize: 16,
  },
  onlineBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.surfaceDark,
    borderWidth: 1,
    borderColor: BORDERS.color,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: BORDERS.radius.full,
  },
  greenDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.green,
  },
  onlineText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  cardBody: {
    marginBottom: SPACING.md,
  },
  roomName: {
    fontSize: TYPOGRAPHY.size.lg,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginBottom: 2,
  },
  roomCategory: {
    fontSize: TYPOGRAPHY.size.xs,
    color: COLORS.textSecondary,
    marginBottom: 8,
  },
  lastMessageText: {
    fontSize: TYPOGRAPHY.size.sm,
    color: COLORS.textSecondary,
    backgroundColor: COLORS.background,
    padding: 8,
    borderRadius: BORDERS.radius.sm,
    borderWidth: 1,
    borderColor: BORDERS.color,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    paddingTop: SPACING.sm,
  },
  stagePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  stagePillText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  openBtn: {
    backgroundColor: COLORS.primary,
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: BORDERS.radius.sm,
    ...SHADOWS.retro,
  },
  openBtnText: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  approvalQuickCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.surface,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.md,
    padding: SPACING.md,
    ...SHADOWS.retro,
  },
  approvalQuickLeft: {
    flex: 1,
    marginRight: SPACING.sm,
  },
  approvalQuickTitle: {
    fontSize: TYPOGRAPHY.size.sm,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginBottom: 2,
  },
  approvalQuickDesc: {
    fontSize: TYPOGRAPHY.size.xs,
    color: COLORS.textSecondary,
    lineHeight: 16,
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
