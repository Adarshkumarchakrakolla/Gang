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
import { useChatStore } from '../../store/chatStore';

export default function ChatsTab() {
  const router = useRouter();
  const { gangs } = useGangStore();
  const { messagesByRoom } = useChatStore();

  const activeGang = gangs[0] || {
    id: 'g-1',
    name: 'Midnight Coders',
    category: 'TECH',
  };

  const defaultRoomMessages = messagesByRoom[activeGang.id] || messagesByRoom['default'] || [];
  const lastMessage = defaultRoomMessages[defaultRoomMessages.length - 1];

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

        {/* Active Gang Anonymous Room Card */}
        <Text style={styles.sectionHeader}>ACTIVE GANG ROOM</Text>
        <TouchableOpacity
          style={styles.chatRoomCard}
          onPress={() => router.push(`/chat/${activeGang.id}` as any)}
          activeOpacity={0.85}
        >
          <View style={styles.cardTopRow}>
            <View style={styles.avatarRow}>
              <View style={[styles.avatarBubble, { backgroundColor: '#FDE68A' }]}>
                <Text style={styles.avatarEmoji}>👑</Text>
              </View>
              <View style={[styles.avatarBubble, { backgroundColor: '#BFDBFE', marginLeft: -12 }]}>
                <Text style={styles.avatarEmoji}>🦊</Text>
              </View>
              <View style={[styles.avatarBubble, { backgroundColor: '#BBF7D0', marginLeft: -12 }]}>
                <Text style={styles.avatarEmoji}>🐼</Text>
              </View>
            </View>

            <View style={styles.onlineBadge}>
              <View style={styles.greenDot} />
              <Text style={styles.onlineText}>5 Active</Text>
            </View>
          </View>

          <View style={styles.cardBody}>
            <Text style={styles.roomName}>{activeGang.name}</Text>
            <Text style={styles.roomCategory}>RGUKT IIIT Nuzvid • Anonymous Vibe Check</Text>
            <Text style={styles.lastMessageText} numberOfLines={2}>
              {lastMessage
                ? `${lastMessage.senderAlias}: ${lastMessage.content}`
                : 'User_M7: Excited to meet our shortlisted candidates! Loved your answers.'}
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
            onPress={() => router.push(`/chat/mutual-approval?gangId=${activeGang.id}` as any)}
            style={{ paddingHorizontal: 16 }}
          />
        </View>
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
    fontSize: 11,
    color: COLORS.textSecondary,
    lineHeight: 16,
  },
  sectionHeader: {
    fontSize: 11,
    fontWeight: '900',
    color: COLORS.textSecondary,
    letterSpacing: 0.8,
    marginBottom: 8,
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
    marginBottom: SPACING.sm,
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
    backgroundColor: COLORS.background,
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.full,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  greenDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#10B981',
    marginRight: 4,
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
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginBottom: 6,
  },
  lastMessageText: {
    fontSize: 12,
    color: COLORS.textPrimary,
    lineHeight: 18,
    backgroundColor: COLORS.background,
    padding: 8,
    borderRadius: BORDERS.radius.sm,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  stagePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.surfaceDark,
    borderRadius: BORDERS.radius.sm,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: BORDERS.color,
  },
  stagePillText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  openBtn: {
    backgroundColor: COLORS.primary,
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.sm,
    paddingHorizontal: 12,
    paddingVertical: 6,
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
    borderRadius: BORDERS.radius.lg,
    padding: SPACING.md,
    ...SHADOWS.retro,
  },
  approvalQuickLeft: {
    flex: 1,
    marginRight: SPACING.md,
  },
  approvalQuickTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginBottom: 2,
  },
  approvalQuickDesc: {
    fontSize: 11,
    color: COLORS.textSecondary,
    lineHeight: 16,
  },
});
