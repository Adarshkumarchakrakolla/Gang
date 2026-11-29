import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, BORDERS, SHADOWS, TYPOGRAPHY, SPACING } from '../../constants/theme';
import { RetroButton } from '../../components/RetroButton';

interface FAQItem {
  id: string;
  question: string;
  answer: string;
}

const FAQ_LIST: FAQItem[] = [
  {
    id: 'faq-1',
    question: 'Why only one gang at a time?',
    answer:
      'To prevent superficial swiping and foster authentic connections. When you commit to one circle, members actually show up and meet!',
  },
  {
    id: 'faq-2',
    question: 'How does the 70% mutual approval rule work?',
    answer:
      'At least 70% of participating gang members must vote YES, and you as the applicant must also select "Yes, Join". Both sides must mutually agree before identities are revealed.',
  },
  {
    id: 'faq-3',
    question: 'Why is only @rguktn.ac.in accepted?',
    answer:
      'GANG is exclusively for RGUKT IIIT Nuzvid students. Strict campus domain validation prevents external access and keeps all interactions safe.',
  },
  {
    id: 'faq-4',
    question: 'What happens after the 24-hour timer?',
    answer:
      'The temporary gang room automatically vanishes. Your membership slot is released so you can explore or create another circle!',
  },
];

export default function HelpSupportScreen() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedFaqId, setExpandedFaqId] = useState<string | null>('faq-1');

  const filteredFaqs = FAQ_LIST.filter(
    (item) =>
      item.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.answer.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSupportTicket = (type: string) => {
    Alert.alert(
      type,
      'Support request initiated! Our campus student team will review your query within 24 hours.',
      [{ text: 'Got It' }]
    );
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

        <Text style={styles.headerTitle}>Help & Support</Text>
        <View style={{ width: 38 }} />
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Support Hero Graphic */}
        <View style={styles.supportHero}>
          <View style={styles.headsetBubble}>
            <Ionicons name="headset" size={28} color={COLORS.textPrimary} />
          </View>
          <Text style={styles.heroTitle}>HOW CAN WE HELP?</Text>
          <Text style={styles.heroSubtitle}>
            Have questions about vibe checks, approvals, or campus meetups? We are here for you.
          </Text>
        </View>

        {/* Search Bar */}
        <View style={styles.searchBox}>
          <Ionicons name="search" size={18} color={COLORS.textSecondary} />
          <TextInput
            style={styles.searchInput}
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search FAQs & topics..."
            placeholderTextColor={COLORS.textPlaceholder}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={16} color={COLORS.textSecondary} />
            </TouchableOpacity>
          )}
        </View>

        {/* 4 Action Tiles Grid */}
        <View style={styles.actionGrid}>
          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => handleSupportTicket('Frequently Asked Questions')}
          >
            <View style={[styles.actionIconCircle, { backgroundColor: '#FEF3C7' }]}>
              <Ionicons name="help-circle-outline" size={20} color="#92400E" />
            </View>
            <Text style={styles.actionCardTitle}>FAQs</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => handleSupportTicket('Raise a Query')}
          >
            <View style={[styles.actionIconCircle, { backgroundColor: '#DBEAFE' }]}>
              <Ionicons name="chatbubble-ellipses-outline" size={20} color="#1E40AF" />
            </View>
            <Text style={styles.actionCardTitle}>Raise Query</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => handleSupportTicket('Report a Problem')}
          >
            <View style={[styles.actionIconCircle, { backgroundColor: '#FEE2E2' }]}>
              <Ionicons name="warning-outline" size={20} color="#991B1B" />
            </View>
            <Text style={styles.actionCardTitle}>Report Issue</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => handleSupportTicket('Send Feedback')}
          >
            <View style={[styles.actionIconCircle, { backgroundColor: '#D1FAE5' }]}>
              <Ionicons name="thumbs-up-outline" size={20} color="#065F46" />
            </View>
            <Text style={styles.actionCardTitle}>Feedback</Text>
          </TouchableOpacity>
        </View>

        {/* FAQs Section */}
        <Text style={styles.sectionHeader}>CAMPUS FAQS</Text>
        <View style={styles.faqList}>
          {filteredFaqs.map((faq) => {
            const isExpanded = expandedFaqId === faq.id;
            return (
              <View key={faq.id} style={styles.faqCard}>
                <TouchableOpacity
                  style={styles.faqQuestionRow}
                  onPress={() => setExpandedFaqId(isExpanded ? null : faq.id)}
                >
                  <Text style={styles.faqQuestionText}>{faq.question}</Text>
                  <Ionicons
                    name={isExpanded ? 'chevron-up' : 'chevron-down'}
                    size={18}
                    color={COLORS.textPrimary}
                  />
                </TouchableOpacity>

                {isExpanded && (
                  <View style={styles.faqAnswerContainer}>
                    <Text style={styles.faqAnswerText}>{faq.answer}</Text>
                  </View>
                )}
              </View>
            );
          })}
        </View>

        {/* Direct Email Banner */}
        <View style={styles.contactBanner}>
          <Ionicons name="mail" size={24} color={COLORS.textPrimary} />
          <View style={{ flex: 1, marginLeft: 10 }}>
            <Text style={styles.contactTitle}>Direct Support Email</Text>
            <Text style={styles.contactEmail}>support@gang.app</Text>
          </View>
          <RetroButton
            title="MAIL"
            variant="surface"
            onPress={() => Alert.alert('Email Support', 'Launching email to support@gang.app...')}
            style={{ paddingHorizontal: 12 }}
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
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: SPACING.md,
    paddingBottom: SPACING.xxl,
  },
  supportHero: {
    alignItems: 'center',
    paddingVertical: SPACING.md,
  },
  headsetBubble: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: COLORS.primary,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
    ...SHADOWS.retro,
  },
  heroTitle: {
    fontSize: TYPOGRAPHY.size.lg,
    fontWeight: '900',
    color: COLORS.textPrimary,
    letterSpacing: 0.5,
  },
  heroSubtitle: {
    fontSize: 11,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 16,
    paddingHorizontal: SPACING.lg,
    marginTop: 4,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderWidth: 2,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.md,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginVertical: SPACING.md,
    ...SHADOWS.retro,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: COLORS.textPrimary,
    marginHorizontal: 8,
  },
  actionGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: SPACING.lg,
  },
  actionCard: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderWidth: 2,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.md,
    padding: 10,
    alignItems: 'center',
    ...SHADOWS.retro,
  },
  actionIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },
  actionCardTitle: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.textPrimary,
    textAlign: 'center',
  },
  sectionHeader: {
    fontSize: 11,
    fontWeight: '900',
    color: COLORS.textSecondary,
    letterSpacing: 0.8,
    marginBottom: 8,
  },
  faqList: {
    gap: 8,
    marginBottom: SPACING.lg,
  },
  faqCard: {
    backgroundColor: COLORS.surface,
    borderWidth: 2,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.md,
    overflow: 'hidden',
    ...SHADOWS.retro,
  },
  faqQuestionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING.md,
  },
  faqQuestionText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginRight: 8,
  },
  faqAnswerContainer: {
    paddingHorizontal: SPACING.md,
    paddingBottom: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    paddingTop: 8,
  },
  faqAnswerText: {
    fontSize: 11,
    color: COLORS.textSecondary,
    lineHeight: 18,
  },
  contactBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.lg,
    padding: SPACING.md,
    ...SHADOWS.retro,
  },
  contactTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  contactEmail: {
    fontSize: 11,
    color: COLORS.textSecondary,
    fontWeight: '700',
  },
});
