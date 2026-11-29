import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, BORDERS, SHADOWS, TYPOGRAPHY, SPACING } from '../../constants/theme';
import { RetroLogo } from '../../components/RetroLogo';
import { RetroButton } from '../../components/RetroButton';
import { useAuthStore } from '../../store/authStore';
import { useGangStore } from '../../store/gangStore';

export default function VibeCheckQuestionnaireEditor() {
  const router = useRouter();
  const { user } = useAuthStore();
  const { creationDraft, updateQuestion, createGang, isLoading } = useGangStore();

  const [activeTab, setActiveTab] = useState<'editor' | 'preview'>('editor');
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editPrompt, setEditPrompt] = useState('');
  const [editOptions, setEditOptions] = useState<string[]>([]);

  const questions = creationDraft.questions;

  const openEditModal = (index: number) => {
    const q = questions[index];
    setEditingIndex(index);
    setEditPrompt(q.prompt);
    setEditOptions(q.options ? [...q.options] : []);
  };

  const saveEdit = () => {
    if (editingIndex === null) return;
    if (!editPrompt.trim()) {
      Alert.alert('Required', 'Question prompt cannot be empty.');
      return;
    }

    updateQuestion(editingIndex, {
      prompt: editPrompt.trim(),
      options: editOptions.length ? editOptions : undefined,
    });
    setEditingIndex(null);
  };

  const handleSaveAndContinue = async () => {
    const creatorId = user?.id || 'creator-user-id';
    const res = await createGang(creatorId);

    if (res.success) {
      router.push('/gang/success');
    } else {
      Alert.alert('Gang Creation Failed', res.error || 'Something went wrong.');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Header */}
        <View style={styles.topHeader}>
          <TouchableOpacity
            onPress={() => router.back()}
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
          <Text style={styles.clipIcon}>📋</Text>
          <Text style={styles.title}>Vibe Check Questionnaire</Text>
        </View>
        <Text style={styles.subtitle}>
          Customize the 10 questions applicants will answer to check their vibe match with your gang.
        </Text>

        {/* Summary Distribution Badge Bar */}
        <View style={styles.summaryBar}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryEmoji}>🎯</Text>
            <Text style={styles.summaryTitle}>10 Questions</Text>
            <Text style={styles.summarySub}>(Fixed)</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryItem}>
            <Text style={styles.summaryEmoji}>🗹</Text>
            <Text style={styles.summaryTitle}>4 MCQs</Text>
            <Text style={styles.summarySub}>(1–4)</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryItem}>
            <Text style={styles.summaryEmoji}>💬</Text>
            <Text style={styles.summaryTitle}>3 Short</Text>
            <Text style={styles.summarySub}>(5–7)</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryItem}>
            <Text style={styles.summaryEmoji}>📝</Text>
            <Text style={styles.summaryTitle}>3 Long</Text>
            <Text style={styles.summarySub}>(8–10)</Text>
          </View>
        </View>

        {/* Mode Toggle Tabs */}
        <View style={styles.tabsRow}>
          <TouchableOpacity
            style={[styles.tabButton, activeTab === 'editor' && styles.tabButtonActive]}
            onPress={() => setActiveTab('editor')}
          >
            <Text
              style={[styles.tabButtonText, activeTab === 'editor' && styles.tabButtonTextActive]}
            >
              Questionnaire
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tabButton, activeTab === 'preview' && styles.tabButtonActive]}
            onPress={() => setActiveTab('preview')}
          >
            <Ionicons
              name="eye-outline"
              size={16}
              color={COLORS.textPrimary}
              style={{ marginRight: 4 }}
            />
            <Text
              style={[styles.tabButtonText, activeTab === 'preview' && styles.tabButtonTextActive]}
            >
              Preview (Applicant View)
            </Text>
          </TouchableOpacity>
        </View>

        {/* List of 10 Questions */}
        <View style={styles.questionsList}>
          {questions.map((q, idx) => {
            const isMcq = q.question_type === 'MCQ';
            const isShort = q.question_type === 'SHORT';

            return (
              <View key={q.id} style={styles.questionCard}>
                <View style={styles.cardTopRow}>
                  {/* Badge: Q1 MCQ / Q5 Short / Q8 Long */}
                  <View
                    style={[
                      styles.qBadge,
                      isMcq
                        ? styles.qBadgePurple
                        : isShort
                        ? styles.qBadgeYellow
                        : styles.qBadgeGreen,
                    ]}
                  >
                    <Text style={styles.qBadgeNumber}>Q{idx + 1}</Text>
                    <Text style={styles.qBadgeType}>{q.question_type}</Text>
                  </View>

                  {/* Question Prompt */}
                  <Text style={styles.qPromptText}>{q.prompt}</Text>

                  {/* Edit Pencil Button */}
                  {activeTab === 'editor' && (
                    <TouchableOpacity
                      style={styles.editBtn}
                      onPress={() => openEditModal(idx)}
                    >
                      <Ionicons name="pencil" size={14} color={COLORS.textPrimary} />
                      <Text style={styles.editBtnText}>Edit</Text>
                    </TouchableOpacity>
                  )}
                </View>

                {/* Sub-view: MCQ Options or Answer Placeholder */}
                {isMcq && q.options && (
                  <View style={styles.optionsGrid}>
                    {q.options.map((opt, optIdx) => (
                      <View key={optIdx} style={styles.radioOption}>
                        <View style={styles.radioCircle} />
                        <Text style={styles.radioOptionText}>{opt}</Text>
                      </View>
                    ))}
                  </View>
                )}

                {isShort && (
                  <View style={styles.answerBoxPlaceholder}>
                    <Text style={styles.placeholderText}>Short answer (2 – 3 lines)</Text>
                  </View>
                )}

                {!isMcq && !isShort && (
                  <View style={[styles.answerBoxPlaceholder, { height: 50 }]}>
                    <Text style={styles.placeholderText}>Long answer (4 – 6 lines)</Text>
                  </View>
                )}
              </View>
            );
          })}
        </View>

        {/* Bottom Actions */}
        <View style={styles.actionsRow}>
          <TouchableOpacity
            style={styles.previewBtn}
            onPress={() => setActiveTab(activeTab === 'editor' ? 'preview' : 'editor')}
          >
            <Ionicons name="eye-outline" size={16} color={COLORS.textPrimary} style={{ marginRight: 4 }} />
            <Text style={styles.previewBtnText}>
              {activeTab === 'editor' ? 'Preview Questionnaire' : 'Back to Editor'}
            </Text>
          </TouchableOpacity>

          <RetroButton
            title="Save & Continue →"
            onPress={handleSaveAndContinue}
            loading={isLoading}
            style={styles.saveBtn}
          />
        </View>
      </ScrollView>

      {/* Edit Question Modal */}
      <Modal
        visible={editingIndex !== null}
        animationType="slide"
        transparent
        onRequestClose={() => setEditingIndex(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>
              Edit Question Q{editingIndex !== null ? editingIndex + 1 : ''}
            </Text>

            <Text style={styles.modalLabel}>Question Prompt:</Text>
            <TextInput
              style={styles.modalInput}
              value={editPrompt}
              onChangeText={setEditPrompt}
              multiline
            />

            {/* If MCQ, allow editing options */}
            {editingIndex !== null && questions[editingIndex]?.question_type === 'MCQ' && (
              <View style={styles.modalOptionsSection}>
                <Text style={styles.modalLabel}>Multiple Choice Options (4):</Text>
                {editOptions.map((opt, oIdx) => (
                  <TextInput
                    key={oIdx}
                    style={styles.modalOptionInput}
                    value={opt}
                    onChangeText={(val) => {
                      const updated = [...editOptions];
                      updated[oIdx] = val;
                      setEditOptions(updated);
                    }}
                    placeholder={`Option ${oIdx + 1}`}
                  />
                ))}
              </View>
            )}

            <View style={styles.modalButtonsRow}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => setEditingIndex(null)}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <RetroButton
                title="Save Changes"
                onPress={saveEdit}
                style={{ flex: 1, marginLeft: 8 }}
              />
            </View>
          </View>
        </View>
      </Modal>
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
  clipIcon: {
    fontSize: 20,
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
    lineHeight: 18,
  },
  summaryBar: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.md,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.xs,
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
    ...SHADOWS.small,
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
  },
  summaryEmoji: {
    fontSize: 14,
    marginBottom: 2,
  },
  summaryTitle: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  summarySub: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 9,
    color: COLORS.textSecondary,
  },
  summaryDivider: {
    width: 1,
    height: 24,
    backgroundColor: '#E5E7EB',
  },
  tabsRow: {
    flexDirection: 'row',
    backgroundColor: '#E5E7EB',
    borderRadius: BORDERS.radius.pill,
    padding: 3,
    marginBottom: SPACING.md,
  },
  tabButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 7,
    borderRadius: BORDERS.radius.pill,
  },
  tabButtonActive: {
    backgroundColor: COLORS.surface,
    borderWidth: 1.5,
    borderColor: BORDERS.color,
  },
  tabButtonText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  tabButtonTextActive: {
    color: COLORS.textPrimary,
    fontWeight: '800',
  },
  questionsList: {
    marginBottom: SPACING.md,
  },
  questionCard: {
    backgroundColor: COLORS.surface,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.md,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    ...SHADOWS.small,
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  qBadge: {
    width: 44,
    height: 38,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.sm,
  },
  qBadgePurple: {
    backgroundColor: '#F3E8FF',
  },
  qBadgeYellow: {
    backgroundColor: '#FEF9C3',
  },
  qBadgeGreen: {
    backgroundColor: '#DCFCE7',
  },
  qBadgeNumber: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 11,
    fontWeight: '900',
    color: COLORS.textPrimary,
  },
  qBadgeType: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 8,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  qPromptText: {
    flex: 1,
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: TYPOGRAPHY.size.xs + 2,
    fontWeight: '800',
    color: COLORS.textPrimary,
    lineHeight: 18,
  },
  editBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF2C6',
    borderWidth: 1,
    borderColor: BORDERS.color,
    borderRadius: 6,
    paddingVertical: 3,
    paddingHorizontal: 6,
    marginLeft: 6,
  },
  editBtnText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 10,
    color: COLORS.textPrimary,
    marginLeft: 2,
  },
  optionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: SPACING.sm,
    gap: 8,
    paddingLeft: 52,
  },
  radioOption: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '46%',
  },
  radioCircle: {
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    marginRight: 6,
  },
  radioOptionText: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 11,
    color: COLORS.textPrimary,
  },
  answerBoxPlaceholder: {
    marginTop: SPACING.sm,
    marginLeft: 52,
    height: 32,
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 6,
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  placeholderText: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 10,
    color: COLORS.textMuted,
    fontStyle: 'italic',
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: SPACING.md,
    gap: 10,
  },
  previewBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.surface,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.md,
    paddingVertical: SPACING.md - 2,
    ...SHADOWS.small,
  },
  previewBtnText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  saveBtn: {
    flex: 1,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.lg,
  },
  modalCard: {
    width: '100%',
    backgroundColor: COLORS.background,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.lg,
    padding: SPACING.lg,
    ...SHADOWS.retro,
  },
  modalTitle: {
    fontFamily: TYPOGRAPHY.fontFamily.pixel,
    fontSize: TYPOGRAPHY.size.md + 2,
    fontWeight: '900',
    color: COLORS.textPrimary,
    marginBottom: SPACING.md,
  },
  modalLabel: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  modalInput: {
    backgroundColor: COLORS.surface,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.md,
    padding: SPACING.sm,
    fontSize: TYPOGRAPHY.size.sm,
    minHeight: 50,
    marginBottom: SPACING.md,
  },
  modalOptionsSection: {
    marginBottom: SPACING.md,
  },
  modalOptionInput: {
    backgroundColor: COLORS.surface,
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    borderRadius: 8,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
    fontSize: 11,
    marginBottom: 6,
  },
  modalButtonsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SPACING.xs,
  },
  modalCancelBtn: {
    paddingVertical: 10,
    paddingHorizontal: SPACING.md,
  },
  modalCancelText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 12,
    color: COLORS.textSecondary,
  },
});
