import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  Alert,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, BORDERS, SHADOWS, TYPOGRAPHY, SPACING } from '../../constants/theme';
import { RetroButton } from '../../components/RetroButton';
import { useMeetupStore, RevealedMember } from '../../store/meetupStore';
import { useGangStore } from '../../store/gangStore';

export default function RevealedIdentitiesScreen() {
  const router = useRouter();
  const { gangId } = useLocalSearchParams();
  const gId = (Array.isArray(gangId) ? gangId[0] : gangId) || '';

  const { gangs, fetchGangDetails } = useGangStore();
  const [fetchedGang, setFetchedGang] = useState<any>(null);
  const currentGang = gangs.find((g) => g.id === gId) || fetchedGang || null;

  const { fetchRevealedMembers, getMembers } = useMeetupStore();
  const members = getMembers(gId);

  const [selectedMember, setSelectedMember] = useState<RevealedMember | null>(null);
  const [secondsRemaining, setSecondsRemaining] = useState(86400);

  useEffect(() => {
    if (gId) {
      fetchRevealedMembers(gId);
      if (!gangs.some((g) => g.id === gId)) {
        fetchGangDetails(gId).then((g) => {
          if (g) setFetchedGang(g);
        });
      }
    }
  }, [gId, gangs, fetchRevealedMembers, fetchGangDetails]);

  // Real 24-hour countdown timer based on gang.expires_at
  useEffect(() => {
    if (!currentGang?.expires_at) return;

    const calculateRemaining = () => {
      const expiryMs = new Date(currentGang.expires_at).getTime();
      const diffSecs = Math.max(0, Math.floor((expiryMs - Date.now()) / 1000));
      setSecondsRemaining(diffSecs);
    };

    calculateRemaining();
    const timer = setInterval(calculateRemaining, 1000);
    return () => clearInterval(timer);
  }, [currentGang?.expires_at]);

  const formatTime = (totalSeconds: number) => {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes
      .toString()
      .padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  const handleCopyContact = (member: RevealedMember) => {
    Alert.alert(
      'Contact Details',
      `WhatsApp: ${member.whatsapp}\nEmail: ${member.email}\nBranch: ${member.branch}`,
      [{ text: 'OK' }]
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      {/* Header */}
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
            {currentGang?.name || 'Gang Circle'}
          </Text>
          <Text style={styles.headerSubtitle}>Revealed Identities ({members.length} Members)</Text>
        </View>

        <View style={styles.verifiedTag}>
          <Ionicons name="shield-checkmark" size={14} color="#065F46" />
          <Text style={styles.verifiedTagText}>RGUKTN</Text>
        </View>
      </View>

      {/* Vanishing 24-Hour Timer Bar */}
      <View style={styles.countdownBanner}>
        <View style={styles.countdownRow}>
          <Ionicons name="hourglass-outline" size={16} color={COLORS.textPrimary} />
          <Text style={styles.countdownLabel}>TEMPORARY GANG VANISHES IN:</Text>
          <Text style={styles.countdownTime}>{formatTime(secondsRemaining)}</Text>
        </View>
        <Text style={styles.countdownSub}>
          Backend Configured: 24h window to exchange contacts and meetup on campus!
        </Text>
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Members Grid Header */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>CONFIRMED GANG MEMBERS ({members.length})</Text>
          <Text style={styles.tapTip}>Tap member for full bio</Text>
        </View>

        {/* 2-Column Member Cards Grid */}
        <View style={styles.membersGrid}>
          {members.map((member) => (
            <TouchableOpacity
              key={member.id}
              style={[
                styles.memberCard,
                member.isCreator && styles.creatorCard,
              ]}
              onPress={() => setSelectedMember(member)}
              activeOpacity={0.85}
            >
              {/* Creator Crown Badge */}
              {member.isCreator && (
                <View style={styles.creatorBadge}>
                  <Text style={styles.creatorBadgeText}>👑 CREATOR</Text>
                </View>
              )}

              {/* Avatar Bubble */}
              <View style={styles.memberAvatarCircle}>
                <Text style={styles.memberAvatarEmoji}>{member.avatarEmoji}</Text>
              </View>

              {/* Real Name */}
              <Text style={styles.memberName} numberOfLines={1}>
                {member.name}
              </Text>

              {/* Branch & Year */}
              <Text style={styles.memberBranch} numberOfLines={1}>
                {member.branch} • {member.year}
              </Text>

              {/* Vibe ID */}
              <View style={styles.vibeIdPill}>
                <Text style={styles.vibeIdText}>{member.vibeId}</Text>
              </View>

              {/* Interests preview */}
              <View style={styles.interestsRow}>
                {member.interests.slice(0, 2).map((interest, idx) => (
                  <View key={idx} style={styles.interestMiniChip}>
                    <Text style={styles.interestMiniText}>{interest}</Text>
                  </View>
                ))}
              </View>

              {/* WhatsApp / Contact status */}
              <View style={styles.contactStatusRow}>
                <Ionicons name="logo-whatsapp" size={12} color="#10B981" />
                <Text style={styles.contactStatusText}>Shared</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* Action Card to Plan Meetup */}
        <View style={styles.meetupPromptCard}>
          <Text style={styles.promptEmoji}>☕ 🤝 💬</Text>
          <Text style={styles.promptTitle}>Plan Campus Meetup</Text>
          <Text style={styles.promptSubtitle}>
            Now that you know everyone, choose a spot at RGUKT Cafeteria or SAC ground and exchange WhatsApp numbers!
          </Text>

          <RetroButton
            title="EXCHANGE CONTACTS & MEET →"
            variant="primary"
            onPress={() => router.push(`/meetup?gangId=${gId}` as any)}
            style={{ marginTop: SPACING.md, width: '100%' }}
          />
        </View>
      </ScrollView>

      {/* Member Details Modal */}
      <Modal
        visible={selectedMember !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedMember(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {selectedMember && (
              <>
                <View style={styles.modalTopRow}>
                  <View style={styles.modalAvatarCircle}>
                    <Text style={{ fontSize: 32 }}>{selectedMember.avatarEmoji}</Text>
                  </View>
                  <View style={{ flex: 1, marginLeft: 12 }}>
                    <Text style={styles.modalName}>{selectedMember.name}</Text>
                    <Text style={styles.modalBranch}>
                      {selectedMember.branch} • {selectedMember.year}
                    </Text>
                    <Text style={styles.modalEmail}>{selectedMember.email}</Text>
                  </View>
                  <TouchableOpacity
                    onPress={() => setSelectedMember(null)}
                    style={styles.modalCloseBtn}
                  >
                    <Ionicons name="close" size={20} color={COLORS.textPrimary} />
                  </TouchableOpacity>
                </View>

                <View style={styles.modalDivider} />

                <Text style={styles.modalSectionLabel}>VERIFIED STUDENT DETAILS</Text>
                <View style={styles.modalDetailRow}>
                  <Text style={styles.modalDetailKey}>VIBE ID:</Text>
                  <Text style={styles.modalDetailVal}>{selectedMember.vibeId}</Text>
                </View>
                <View style={styles.modalDetailRow}>
                  <Text style={styles.modalDetailKey}>CAMPUS:</Text>
                  <Text style={styles.modalDetailVal}>RGUKT IIIT Nuzvid</Text>
                </View>
                <View style={styles.modalDetailRow}>
                  <Text style={styles.modalDetailKey}>WHATSAPP:</Text>
                  <Text style={styles.modalDetailVal}>{selectedMember.whatsapp}</Text>
                </View>

                <Text style={[styles.modalSectionLabel, { marginTop: 12 }]}>INTERESTS</Text>
                <View style={styles.modalInterestsRow}>
                  {selectedMember.interests.map((tag, idx) => (
                    <View key={idx} style={styles.modalTag}>
                      <Text style={styles.modalTagText}>{tag}</Text>
                    </View>
                  ))}
                </View>

                <View style={styles.modalActionRow}>
                  <RetroButton
                    title="COPY CONTACT"
                    variant="surface"
                    onPress={() => handleCopyContact(selectedMember)}
                    style={{ flex: 1, marginRight: 8 }}
                  />
                  <RetroButton
                    title="DONE"
                    variant="primary"
                    onPress={() => setSelectedMember(null)}
                    style={{ flex: 1 }}
                  />
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>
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
  headerSubtitle: {
    fontSize: TYPOGRAPHY.size.xs,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  verifiedTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#D1FAE5',
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.full,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  verifiedTagText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#065F46',
  },
  countdownBanner: {
    backgroundColor: '#FEF3C7',
    borderBottomWidth: BORDERS.width,
    borderBottomColor: BORDERS.color,
    paddingHorizontal: SPACING.md,
    paddingVertical: 8,
  },
  countdownRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  countdownLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  countdownTime: {
    fontSize: 14,
    fontWeight: '900',
    color: '#DC2626',
    letterSpacing: 0.5,
  },
  countdownSub: {
    fontSize: 10,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: SPACING.md,
    paddingBottom: SPACING.xxl,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '900',
    color: COLORS.textSecondary,
    letterSpacing: 0.8,
  },
  tapTip: {
    fontSize: 10,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  membersGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    justifyContent: 'space-between',
    marginBottom: SPACING.lg,
  },
  memberCard: {
    width: '48%',
    backgroundColor: COLORS.surface,
    borderWidth: 2,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.md,
    padding: SPACING.sm,
    alignItems: 'center',
    position: 'relative',
    ...SHADOWS.retro,
  },
  creatorCard: {
    backgroundColor: '#FFFDF0',
    borderColor: '#D97706',
  },
  creatorBadge: {
    position: 'absolute',
    top: -8,
    backgroundColor: COLORS.primary,
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.full,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  creatorBadgeText: {
    fontSize: 8,
    fontWeight: '900',
    color: COLORS.textPrimary,
  },
  memberAvatarCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: BORDERS.color,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 6,
    marginBottom: 6,
  },
  memberAvatarEmoji: {
    fontSize: 24,
  },
  memberName: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.textPrimary,
    textAlign: 'center',
  },
  memberBranch: {
    fontSize: 10,
    color: COLORS.textSecondary,
    fontWeight: '600',
    marginTop: 2,
    marginBottom: 4,
  },
  vibeIdPill: {
    backgroundColor: COLORS.surfaceDark,
    borderRadius: BORDERS.radius.full,
    paddingHorizontal: 6,
    paddingVertical: 2,
    marginBottom: 6,
  },
  vibeIdText: {
    fontSize: 9,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  interestsRow: {
    flexDirection: 'row',
    gap: 4,
    marginBottom: 6,
  },
  interestMiniChip: {
    backgroundColor: '#FEF3C7',
    borderRadius: BORDERS.radius.sm,
    paddingHorizontal: 4,
    paddingVertical: 2,
    borderWidth: 1,
    borderColor: BORDERS.color,
  },
  interestMiniText: {
    fontSize: 8,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  contactStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  contactStatusText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#065F46',
  },
  meetupPromptCard: {
    backgroundColor: COLORS.surface,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.lg,
    padding: SPACING.md,
    alignItems: 'center',
    ...SHADOWS.retro,
  },
  promptEmoji: {
    fontSize: 32,
    marginBottom: 6,
  },
  promptTitle: {
    fontSize: TYPOGRAPHY.size.md,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  promptSubtitle: {
    fontSize: 11,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 16,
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
  modalTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  modalAvatarCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 2,
    borderColor: BORDERS.color,
    backgroundColor: '#FEF3C7',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalName: {
    fontSize: TYPOGRAPHY.size.lg,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  modalBranch: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  modalEmail: {
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  modalCloseBtn: {
    padding: 4,
  },
  modalDivider: {
    height: 1.5,
    backgroundColor: BORDERS.color,
    marginVertical: SPACING.md,
  },
  modalSectionLabel: {
    fontSize: 10,
    fontWeight: '900',
    color: COLORS.textSecondary,
    letterSpacing: 0.8,
    marginBottom: 6,
  },
  modalDetailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 3,
  },
  modalDetailKey: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  modalDetailVal: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  modalInterestsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 4,
    marginBottom: SPACING.md,
  },
  modalTag: {
    backgroundColor: '#FEF3C7',
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.full,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  modalTagText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  modalActionRow: {
    flexDirection: 'row',
    marginTop: SPACING.sm,
  },
});
