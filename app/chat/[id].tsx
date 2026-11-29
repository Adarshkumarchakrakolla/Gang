import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, BORDERS, SHADOWS, TYPOGRAPHY, SPACING } from '../../constants/theme';
import { RetroButton } from '../../components/RetroButton';
import { useChatStore } from '../../store/chatStore';
import { useGangStore } from '../../store/gangStore';

const QUICK_PROMPTS = [
  '👋 Hey everyone!',
  '☕ Up for cafeteria chai?',
  '🔥 Loved the questionnaire!',
  '💻 Anyone into hackathons?',
  '🎉 Looking forward to this!',
];

export default function AnonymousRoomScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const roomId = (Array.isArray(id) ? id[0] : id) || 'default';

  const { gangs } = useGangStore();
  const currentGang = gangs.find((g) => g.id === roomId) || {
    name: 'Midnight Coders',
    id: roomId,
  };

  const {
    messagesByRoom,
    participantsByRoom,
    initializeRoom,
    sendMessage,
    quickReply,
    subscribeToRoom,
  } = useChatStore();

  const [inputText, setInputText] = useState('');
  const [showInfoModal, setShowInfoModal] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const scrollViewRef = useRef<any>(null);

  const messages = messagesByRoom[roomId] || [];
  const participants = participantsByRoom[roomId] || [];

  useEffect(() => {
    initializeRoom(roomId);
    const unsubscribe = subscribeToRoom(roomId);
    return () => {
      unsubscribe();
    };
  }, [roomId, initializeRoom, subscribeToRoom]);

  useEffect(() => {
    // Auto scroll to bottom when new message arrives
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 150);
  }, [messages.length]);

  const handleSend = async () => {
    if (!inputText.trim()) return;
    const textToSend = inputText;
    setInputText('');

    try {
      await sendMessage(roomId, textToSend);
    } catch {
      Alert.alert('Message Error', 'Unable to send message. Please try again.');
    }
  };

  const handleQuickPrompt = async (prompt: string) => {
    try {
      await quickReply(roomId, prompt);
    } catch {
      // Handled
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* Custom Retro Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
            accessibilityLabel="Back to gang"
          >
            <Ionicons name="arrow-back" size={20} color={COLORS.textPrimary} />
          </TouchableOpacity>

          <View style={styles.headerTitleContainer}>
            <Text style={styles.gangTitle} numberOfLines={1}>
              {currentGang.name}
            </Text>
            <View style={styles.headerSubtitleRow}>
              <View style={styles.onlineDot} />
              <Text style={styles.headerSubtitle}>
                {participants.length} Active in Shared Room
              </Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.infoButton}
            onPress={() => setShowInfoModal(true)}
            accessibilityLabel="Chat rules info"
          >
            <Ionicons name="shield-checkmark-outline" size={20} color={COLORS.textPrimary} />
          </TouchableOpacity>
        </View>

        {/* Top Anonymity Notice Banner */}
        <View style={styles.noticeBanner}>
          <Ionicons name="lock-closed" size={14} color={COLORS.textPrimary} style={styles.noticeIcon} />
          <Text style={styles.noticeText}>
            <Text style={styles.noticeBold}>Strict Anonymity:</Text> All candidates & members in 1 room. Real identities reveal after mutual approval.
          </Text>
        </View>

        {/* Mutual Approval Flow Banner */}
        <View style={styles.actionBanner}>
          <View style={styles.actionBannerLeft}>
            <Text style={styles.actionBannerTitle}>Mutual Approval Ready</Text>
            <Text style={styles.actionBannerDesc}>Check votes & confirm your choice (≥70% needed)</Text>
          </View>
          <TouchableOpacity
            style={styles.actionBannerBtn}
            onPress={() => router.push(`/chat/mutual-approval?gangId=${roomId}` as any)}
          >
            <Text style={styles.actionBannerBtnText}>Vote →</Text>
          </TouchableOpacity>
        </View>

        {/* Message Feed */}
        <ScrollView
          ref={scrollViewRef}
          style={styles.chatScroll}
          contentContainerStyle={styles.chatScrollContent}
        >
          {/* Journey Progress Indicator */}
          <View style={styles.progressCard}>
            <Text style={styles.progressTitle}>GANG JOURNEY PROGRESS</Text>
            <View style={styles.stepRow}>
              <View style={[styles.stepDot, styles.stepDotActive]}>
                <Ionicons name="checkmark" size={12} color="#FFF" />
              </View>
              <Text style={[styles.stepLabel, styles.stepLabelActive]}>1. Vibe Chat</Text>
              <View style={styles.stepLine} />
              <View style={[styles.stepDot, styles.stepDotPending]}>
                <Text style={styles.stepNum}>2</Text>
              </View>
              <Text style={styles.stepLabel}>Mutual Approval</Text>
              <View style={styles.stepLine} />
              <View style={[styles.stepDot, styles.stepDotPending]}>
                <Text style={styles.stepNum}>3</Text>
              </View>
              <Text style={styles.stepLabel}>Reveal & Meet</Text>
            </View>
          </View>

          {messages.map((item) => {
            const isMe = item.isCurrentUser;
            return (
              <View
                key={item.id}
                style={[
                  styles.messageWrapper,
                  isMe ? styles.myMessageWrapper : styles.theirMessageWrapper,
                ]}
              >
                {!isMe && (
                  <View style={styles.avatarBubble}>
                    <Text style={styles.avatarEmoji}>{item.senderAvatarEmoji}</Text>
                  </View>
                )}

                <View
                  style={[
                    styles.messageBubble,
                    isMe ? styles.myBubble : styles.theirBubble,
                  ]}
                >
                  <View style={styles.senderHeader}>
                    <Text
                      style={[
                        styles.senderName,
                        isMe ? styles.mySenderName : styles.theirSenderName,
                      ]}
                    >
                      {item.senderAlias}
                    </Text>
                    <Text style={styles.messageTime}>{item.timestamp}</Text>
                  </View>

                  <Text
                    style={[
                      styles.messageText,
                      isMe ? styles.myMessageText : styles.theirMessageText,
                    ]}
                  >
                    {item.content}
                  </Text>
                </View>
              </View>
            );
          })}
        </ScrollView>

        {/* Quick Reactions Bar */}
        <View style={styles.quickPromptsContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.quickPromptsScroll}>
            {QUICK_PROMPTS.map((prompt, idx) => (
              <TouchableOpacity
                key={idx}
                style={styles.quickPromptChip}
                onPress={() => handleQuickPrompt(prompt)}
              >
                <Text style={styles.quickPromptText}>{prompt}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Input Row */}
        <View style={styles.inputContainer}>
          <TouchableOpacity
            style={styles.emojiToggleBtn}
            onPress={() => setShowEmojiPicker(!showEmojiPicker)}
            accessibilityLabel="Toggle emojis"
          >
            <Ionicons name="happy-outline" size={22} color={COLORS.textPrimary} />
          </TouchableOpacity>

          <TextInput
            style={styles.textInput}
            value={inputText}
            onChangeText={setInputText}
            placeholder="Say something anonymous..."
            placeholderTextColor={COLORS.textPlaceholder}
            multiline={false}
            returnKeyType="send"
            onSubmitEditing={handleSend}
          />

          <TouchableOpacity
            style={[
              styles.sendButton,
              !inputText.trim() && styles.sendButtonDisabled,
            ]}
            onPress={handleSend}
            disabled={!inputText.trim()}
            accessibilityLabel="Send message"
          >
            <Ionicons name="paper-plane" size={18} color="#FFF" />
          </TouchableOpacity>
        </View>

        {/* Anonymity Guidelines Modal */}
        <Modal
          visible={showInfoModal}
          transparent
          animationType="fade"
          onRequestClose={() => setShowInfoModal(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Ionicons name="shield-checkmark" size={24} color={COLORS.accent} />
                <Text style={styles.modalTitle}>Anonymity Rules</Text>
              </View>

              <Text style={styles.modalDesc}>
                In GANG, the entire confirmed group and candidates interact together in ONE shared anonymous room.
              </Text>

              <View style={styles.ruleItem}>
                <Text style={styles.ruleBullet}>1.</Text>
                <Text style={styles.ruleText}>Real names and photos remain encrypted and hidden.</Text>
              </View>

              <View style={styles.ruleItem}>
                <Text style={styles.ruleBullet}>2.</Text>
                <Text style={styles.ruleText}>Phone numbers & emails are automatically masked for your safety.</Text>
              </View>

              <View style={styles.ruleItem}>
                <Text style={styles.ruleBullet}>3.</Text>
                <Text style={styles.ruleText}>Identities unlock ONLY when you click &apos;Yes, Join&apos; AND 70% of gang members approve.</Text>
              </View>

              <RetroButton
                title="I UNDERSTAND"
                variant="primary"
                onPress={() => setShowInfoModal(false)}
                style={{ marginTop: SPACING.lg, width: '100%' }}
              />
            </View>
          </View>
        </Modal>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  keyboardContainer: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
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
  headerTitleContainer: {
    flex: 1,
    marginHorizontal: SPACING.sm,
  },
  gangTitle: {
    fontSize: TYPOGRAPHY.size.lg,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  headerSubtitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  onlineDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#10B981',
    marginRight: 6,
  },
  headerSubtitle: {
    fontSize: TYPOGRAPHY.size.xs,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  infoButton: {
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
  noticeBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    paddingVertical: 6,
    paddingHorizontal: SPACING.md,
    borderBottomWidth: 1.5,
    borderBottomColor: BORDERS.color,
  },
  noticeIcon: {
    marginRight: 6,
  },
  noticeText: {
    flex: 1,
    fontSize: 11,
    color: COLORS.textPrimary,
  },
  noticeBold: {
    fontWeight: '800',
  },
  actionBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.surface,
    paddingHorizontal: SPACING.md,
    paddingVertical: 8,
    borderBottomWidth: BORDERS.width,
    borderBottomColor: BORDERS.color,
  },
  actionBannerLeft: {
    flex: 1,
    marginRight: SPACING.sm,
  },
  actionBannerTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  actionBannerDesc: {
    fontSize: 10,
    color: COLORS.textSecondary,
  },
  actionBannerBtn: {
    backgroundColor: COLORS.primary,
    borderWidth: 2,
    borderColor: BORDERS.color,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: BORDERS.radius.sm,
    ...SHADOWS.retro,
  },
  actionBannerBtnText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  chatScroll: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  chatScrollContent: {
    padding: SPACING.md,
    paddingBottom: SPACING.xl,
  },
  progressCard: {
    backgroundColor: COLORS.surface,
    borderWidth: 2,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.md,
    padding: SPACING.sm,
    marginBottom: SPACING.md,
    ...SHADOWS.retro,
  },
  progressTitle: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.textSecondary,
    letterSpacing: 0.8,
    marginBottom: 6,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stepDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: BORDERS.color,
  },
  stepDotActive: {
    backgroundColor: '#10B981',
  },
  stepDotPending: {
    backgroundColor: COLORS.surfaceDark,
  },
  stepNum: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.textSecondary,
  },
  stepLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.textSecondary,
    marginLeft: 4,
    marginRight: 6,
  },
  stepLabelActive: {
    color: COLORS.textPrimary,
  },
  stepLine: {
    flex: 1,
    height: 2,
    backgroundColor: BORDERS.color,
    marginHorizontal: 4,
  },
  messageWrapper: {
    flexDirection: 'row',
    marginBottom: SPACING.sm,
    alignItems: 'flex-end',
  },
  myMessageWrapper: {
    justifyContent: 'flex-end',
  },
  theirMessageWrapper: {
    justifyContent: 'flex-start',
  },
  avatarBubble: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 6,
    marginBottom: 4,
  },
  avatarEmoji: {
    fontSize: 16,
  },
  messageBubble: {
    maxWidth: '78%',
    borderRadius: BORDERS.radius.md,
    borderWidth: 2,
    borderColor: BORDERS.color,
    paddingHorizontal: 12,
    paddingVertical: 8,
    ...SHADOWS.retro,
  },
  myBubble: {
    backgroundColor: COLORS.primary,
    borderBottomRightRadius: 2,
  },
  theirBubble: {
    backgroundColor: COLORS.surface,
    borderBottomLeftRadius: 2,
  },
  senderHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 3,
  },
  senderName: {
    fontSize: 11,
    fontWeight: '800',
    marginRight: SPACING.sm,
  },
  mySenderName: {
    color: COLORS.textPrimary,
  },
  theirSenderName: {
    color: COLORS.accent,
  },
  messageTime: {
    fontSize: 9,
    color: COLORS.textSecondary,
  },
  messageText: {
    fontSize: 13,
    lineHeight: 18,
  },
  myMessageText: {
    color: COLORS.textPrimary,
    fontWeight: '500',
  },
  theirMessageText: {
    color: COLORS.textPrimary,
  },
  quickPromptsContainer: {
    backgroundColor: COLORS.background,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    paddingVertical: 6,
  },
  quickPromptsScroll: {
    paddingHorizontal: SPACING.md,
    gap: 8,
  },
  quickPromptChip: {
    backgroundColor: COLORS.surface,
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.full,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  quickPromptText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: 8,
    backgroundColor: COLORS.surface,
    borderTopWidth: BORDERS.width,
    borderTopColor: BORDERS.color,
  },
  emojiToggleBtn: {
    padding: 6,
    marginRight: 6,
  },
  textInput: {
    flex: 1,
    height: 40,
    backgroundColor: COLORS.background,
    borderWidth: 2,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.md,
    paddingHorizontal: 12,
    fontSize: 13,
    color: COLORS.textPrimary,
    marginRight: 8,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: BORDERS.radius.md,
    backgroundColor: COLORS.secondary,
    borderWidth: 2,
    borderColor: BORDERS.color,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.retro,
  },
  sendButtonDisabled: {
    backgroundColor: COLORS.textSecondary,
    opacity: 0.5,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.lg,
  },
  modalContent: {
    backgroundColor: COLORS.surface,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.lg,
    padding: SPACING.lg,
    width: '100%',
    ...SHADOWS.retro,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
    gap: 8,
  },
  modalTitle: {
    fontSize: TYPOGRAPHY.size.xl,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  modalDesc: {
    fontSize: TYPOGRAPHY.size.sm,
    color: COLORS.textSecondary,
    lineHeight: 20,
    marginBottom: SPACING.md,
  },
  ruleItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: SPACING.sm,
  },
  ruleBullet: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.accent,
    marginRight: 8,
  },
  ruleText: {
    flex: 1,
    fontSize: 13,
    color: COLORS.textPrimary,
    lineHeight: 18,
  },
});
