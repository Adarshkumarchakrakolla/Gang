import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { COLORS, BORDERS, SHADOWS, TYPOGRAPHY, SPACING } from '../../constants/theme';
import { RetroButton } from '../../components/RetroButton';
import { useAuthStore } from '../../store/authStore';

const ALL_AVAILABLE_INTERESTS = [
  'Coding',
  'AI & ML',
  'Gaming',
  'Chai',
  'Music',
  'Movies',
  'Anime',
  'Fitness',
  'Design',
  'Badminton',
  'Cricket',
  'Startups',
  'Photography',
  'Reading',
  'Travel',
];

const AVATAR_OPTIONS = [
  'https://api.dicebear.com/7.x/bottts/png?seed=gang_1',
  'https://api.dicebear.com/7.x/bottts/png?seed=gang_2',
  'https://api.dicebear.com/7.x/bottts/png?seed=gang_3',
  'https://api.dicebear.com/7.x/bottts/png?seed=gang_4',
  'https://api.dicebear.com/7.x/bottts/png?seed=gang_5',
  'https://api.dicebear.com/7.x/bottts/png?seed=gang_6',
];

export default function EditProfileScreen() {
  const router = useRouter();
  const { profile, updateProfile } = useAuthStore();

  const [displayName, setDisplayName] = useState(profile?.display_name || 'Adarsh Varma');
  const [bio, setBio] = useState(
    profile?.bio || 'Love coding, campus chai, and late night discussions. 😄'
  );
  const [avatarUrl, setAvatarUrl] = useState(
    profile?.avatar_url || 'https://api.dicebear.com/7.x/bottts/png?seed=gang_1'
  );
  const [interests, setInterests] = useState<string[]>(
    profile?.interests?.length
      ? profile.interests
      : ['Coding', 'Gaming', 'Music', 'Chai']
  );

  const [avatarModalVisible, setAvatarModalVisible] = useState(false);
  const [interestModalVisible, setInterestModalVisible] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const vibeId = profile?.vibe_id || 'GANG#4827';

  const handleRemoveInterest = (tag: string) => {
    setInterests(interests.filter((i) => i !== tag));
  };

  const handleToggleAddInterest = (tag: string) => {
    if (interests.includes(tag)) {
      setInterests(interests.filter((i) => i !== tag));
    } else {
      if (interests.length >= 8) {
        Alert.alert('Limit Reached', 'You can select up to 8 interests.');
        return;
      }
      setInterests([...interests, tag]);
    }
  };

  const handleSave = async () => {
    if (!displayName.trim()) {
      Alert.alert('Validation Error', 'Display name cannot be empty.');
      return;
    }

    setIsSaving(true);
    try {
      await updateProfile({
        display_name: displayName.trim(),
        bio: bio.trim(),
        avatar_url: avatarUrl,
        interests,
      });

      Alert.alert('Profile Updated', 'Your profile changes have been saved!');
      router.back();
    } catch {
      Alert.alert('Error', 'Unable to save profile changes. Please try again.');
    } finally {
      setIsSaving(false);
    }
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

        <Text style={styles.headerTitle}>Edit Profile</Text>

        <TouchableOpacity
          style={styles.saveHeaderBtn}
          onPress={handleSave}
          disabled={isSaving}
        >
          <Text style={styles.saveHeaderBtnText}>{isSaving ? '...' : 'SAVE'}</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Avatar Section with Camera Overlay */}
        <View style={styles.avatarSection}>
          <View style={styles.avatarContainer}>
            <Image
              source={{ uri: avatarUrl }}
              style={styles.avatarImage}
              contentFit="cover"
            />
            <TouchableOpacity
              style={styles.cameraOverlay}
              onPress={() => setAvatarModalVisible(true)}
              accessibilityLabel="Change avatar"
            >
              <Ionicons name="camera" size={16} color="#FFF" />
            </TouchableOpacity>
          </View>
          <Text style={styles.changePhotoText}>Tap camera to change avatar</Text>
        </View>

        {/* Immutable Vibe ID Card */}
        <View style={styles.vibeCard}>
          <View style={styles.vibeLeft}>
            <Text style={styles.vibeLabel}>VIBE ID (IMMUTABLE)</Text>
            <Text style={styles.vibeValue}>{vibeId}</Text>
          </View>
          <Ionicons name="lock-closed" size={16} color={COLORS.textSecondary} />
        </View>

        {/* Display Name Input */}
        <View style={styles.fieldSection}>
          <Text style={styles.fieldLabel}>Display Name</Text>
          <TextInput
            style={styles.textInput}
            value={displayName}
            onChangeText={setDisplayName}
            placeholder="Your Name"
            placeholderTextColor={COLORS.textPlaceholder}
            maxLength={30}
          />
        </View>

        {/* About Me Bio Textarea */}
        <View style={styles.fieldSection}>
          <View style={styles.bioHeaderRow}>
            <Text style={styles.fieldLabel}>About Me</Text>
            <Text style={styles.charCounter}>{bio.length}/120</Text>
          </View>
          <TextInput
            style={[styles.textInput, styles.textArea]}
            value={bio}
            onChangeText={setBio}
            placeholder="Tell your future gang what you love..."
            placeholderTextColor={COLORS.textPlaceholder}
            multiline
            maxLength={120}
          />
        </View>

        {/* Interests Section */}
        <View style={styles.fieldSection}>
          <Text style={styles.fieldLabel}>My Interests ({interests.length}/8)</Text>
          <View style={styles.interestsWrap}>
            {interests.map((tag) => (
              <View key={tag} style={styles.interestTag}>
                <Text style={styles.interestTagText}>{tag}</Text>
                <TouchableOpacity
                  style={styles.tagDeleteBtn}
                  onPress={() => handleRemoveInterest(tag)}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <Ionicons name="close" size={12} color={COLORS.textPrimary} />
                </TouchableOpacity>
              </View>
            ))}

            {/* + Add Interest Dashed Button */}
            <TouchableOpacity
              style={styles.addInterestBtn}
              onPress={() => setInterestModalVisible(true)}
            >
              <Ionicons name="add" size={16} color={COLORS.textPrimary} />
              <Text style={styles.addInterestBtnText}>Add Interest</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Save Button */}
        <RetroButton
          title={isSaving ? 'SAVING...' : 'SAVE CHANGES'}
          variant="primary"
          onPress={handleSave}
          disabled={isSaving}
          style={{ marginTop: SPACING.lg, width: '100%' }}
        />
      </ScrollView>

      {/* Avatar Picker Modal */}
      <Modal
        visible={avatarModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setAvatarModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Choose Avatar</Text>
              <TouchableOpacity onPress={() => setAvatarModalVisible(false)}>
                <Ionicons name="close" size={22} color={COLORS.textPrimary} />
              </TouchableOpacity>
            </View>

            <View style={styles.avatarGrid}>
              {AVATAR_OPTIONS.map((url, idx) => (
                <TouchableOpacity
                  key={idx}
                  style={[
                    styles.avatarGridItem,
                    avatarUrl === url && styles.avatarGridItemActive,
                  ]}
                  onPress={() => {
                    setAvatarUrl(url);
                    setAvatarModalVisible(false);
                  }}
                >
                  <Image source={{ uri: url }} style={styles.gridAvatarImg} />
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>
      </Modal>

      {/* Interest Selector Modal */}
      <Modal
        visible={interestModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setInterestModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Interests</Text>
              <TouchableOpacity onPress={() => setInterestModalVisible(false)}>
                <Ionicons name="close" size={22} color={COLORS.textPrimary} />
              </TouchableOpacity>
            </View>

            <ScrollView style={{ maxHeight: 300 }}>
              <View style={styles.selectorTagsWrap}>
                {ALL_AVAILABLE_INTERESTS.map((tag) => {
                  const isSelected = interests.includes(tag);
                  return (
                    <TouchableOpacity
                      key={tag}
                      style={[
                        styles.selectorChip,
                        isSelected && styles.selectorChipSelected,
                      ]}
                      onPress={() => handleToggleAddInterest(tag)}
                    >
                      <Text
                        style={[
                          styles.selectorChipText,
                          isSelected && styles.selectorChipTextSelected,
                        ]}
                      >
                        {isSelected ? `✓ ${tag}` : `+ ${tag}`}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </ScrollView>

            <RetroButton
              title="DONE"
              variant="primary"
              onPress={() => setInterestModalVisible(false)}
              style={{ marginTop: SPACING.md, width: '100%' }}
            />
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
  saveHeaderBtn: {
    backgroundColor: COLORS.primary,
    borderWidth: 2,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.sm,
    paddingHorizontal: 12,
    paddingVertical: 6,
    ...SHADOWS.retro,
  },
  saveHeaderBtnText: {
    fontSize: 11,
    fontWeight: '900',
    color: COLORS.textPrimary,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: SPACING.md,
    paddingBottom: SPACING.xxl,
  },
  avatarSection: {
    alignItems: 'center',
    marginVertical: SPACING.md,
  },
  avatarContainer: {
    position: 'relative',
    width: 84,
    height: 84,
  },
  avatarImage: {
    width: 84,
    height: 84,
    borderRadius: 42,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    backgroundColor: COLORS.surface,
  },
  cameraOverlay: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: COLORS.textPrimary,
    borderWidth: 2,
    borderColor: '#FFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  changePhotoText: {
    fontSize: 11,
    color: COLORS.textSecondary,
    fontWeight: '600',
    marginTop: 6,
  },
  vibeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.surfaceDark,
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: SPACING.md,
  },
  vibeLeft: {
    flex: 1,
  },
  vibeLabel: {
    fontSize: 9,
    fontWeight: '900',
    color: COLORS.textSecondary,
    letterSpacing: 0.8,
  },
  vibeValue: {
    fontSize: 13,
    fontWeight: '900',
    color: COLORS.textPrimary,
    marginTop: 2,
  },
  fieldSection: {
    marginBottom: SPACING.md,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginBottom: 6,
  },
  textInput: {
    backgroundColor: COLORS.surface,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
    color: COLORS.textPrimary,
    ...SHADOWS.retro,
  },
  bioHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  charCounter: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  interestsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  interestTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.primary,
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.full,
    paddingHorizontal: 10,
    paddingVertical: 6,
    ...SHADOWS.retro,
  },
  interestTagText: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  tagDeleteBtn: {
    padding: 2,
  },
  addInterestBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.surface,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.full,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  addInterestBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textPrimary,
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
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  modalTitle: {
    fontSize: TYPOGRAPHY.size.lg,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  avatarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    justifyContent: 'center',
    paddingVertical: SPACING.sm,
  },
  avatarGridItem: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 2,
    borderColor: 'transparent',
    padding: 2,
  },
  avatarGridItemActive: {
    borderColor: COLORS.primary,
  },
  gridAvatarImg: {
    width: '100%',
    height: '100%',
    borderRadius: 30,
    backgroundColor: COLORS.background,
  },
  selectorTagsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    paddingVertical: SPACING.xs,
  },
  selectorChip: {
    backgroundColor: COLORS.background,
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.full,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  selectorChipSelected: {
    backgroundColor: COLORS.primary,
  },
  selectorChipText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  selectorChipTextSelected: {
    fontWeight: '900',
  },
});
