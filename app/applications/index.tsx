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
import { useAuthStore } from '../../store/authStore';
import { useApplicationStore } from '../../store/applicationStore';

export default function MyApplicationsScreen() {
  const router = useRouter();
  const { user } = useAuthStore();
  const { myApplications, fetchMyApplications } = useApplicationStore();
  const [activeTab, setActiveTab] = useState<'pending' | 'history'>('pending');

  useEffect(() => {
    if (user?.id) {
      fetchMyApplications(user.id);
    }
  }, [user, fetchMyApplications]);

  const pendingApps = myApplications.filter(
    (a) => a.status === 'PENDING' || a.status === 'SHORTLISTED'
  );
  const historyApps = myApplications.filter(
    (a) => a.status === 'ACCEPTED' || a.status === 'REJECTED' || a.status === 'EXPIRED_FULL'
  );

  const displayedList = activeTab === 'pending' ? pendingApps : historyApps;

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
          <TouchableOpacity
            style={styles.creatorLinkBtn}
            onPress={() => router.push('/applications/dashboard')}
          >
            <Ionicons name="shield-outline" size={20} color={COLORS.textPrimary} />
          </TouchableOpacity>
        </View>

        {/* Title */}
        <Text style={styles.title}>My Applications</Text>

        {/* Tabs: Pending (n) vs History (n) */}
        <View style={styles.tabsContainer}>
          <TouchableOpacity
            style={[styles.tabPill, activeTab === 'pending' && styles.tabPillActive]}
            onPress={() => setActiveTab('pending')}
            activeOpacity={0.8}
          >
            <Ionicons
              name="paper-plane"
              size={16}
              color={COLORS.textPrimary}
              style={{ marginRight: 6 }}
            />
            <Text style={styles.tabText}>Pending ({pendingApps.length})</Text>
          </TouchableOpacity>

          <View style={styles.tabDivider} />

          <TouchableOpacity
            style={[styles.tabPill, activeTab === 'history' && styles.tabPillActive]}
            onPress={() => setActiveTab('history')}
            activeOpacity={0.8}
          >
            <Ionicons
              name="checkmark-circle-outline"
              size={16}
              color={COLORS.textPrimary}
              style={{ marginRight: 6 }}
            />
            <Text style={styles.tabText}>History ({historyApps.length})</Text>
          </TouchableOpacity>
        </View>

        {/* Empty State (Screen 16) */}
        {displayedList.length === 0 ? (
          <View style={styles.emptyContainer}>
            {/* Magnifying Glass & Checklist Artwork */}
            <View style={styles.emptyArtWrapper}>
              <View style={styles.artSunsetBack}>
                <View style={styles.artSun} />
                <View style={styles.artSilhouettes}>
                  <Text style={{ fontSize: 26 }}>🧑‍🎓 🧑‍🎓 🧑‍🎓</Text>
                </View>
              </View>

              <View style={styles.artChecklistCard}>
                <View style={styles.cardCheckRow}>
                  <Ionicons name="checkbox" size={14} color="#10B981" />
                  <View style={styles.artLine} />
                </View>
                <View style={styles.cardCheckRow}>
                  <Ionicons name="checkbox" size={14} color="#10B981" />
                  <View style={styles.artLine} />
                </View>
                <View style={styles.cardCheckRow}>
                  <Ionicons name="checkbox" size={14} color="#10B981" />
                  <View style={styles.artLine} />
                </View>
              </View>

              {/* Magnifying glass */}
              <View style={styles.magnifyingGlass}>
                <Text style={styles.magQuestion}>?</Text>
              </View>
            </View>

            {/* Headline & Subtitle */}
            <Text style={styles.emptyHeadline}>No Pending Applications!</Text>
            <Text style={styles.emptySubtext}>
              You don&apos;t have any active gang applications right now.
            </Text>

            {/* Tips Card */}
            <View style={styles.tipsCard}>
              <View style={styles.tipsHeaderRow}>
                <Text style={styles.tipsIcon}>💡</Text>
                <Text style={styles.tipsTitle}>What can you do next?</Text>
              </View>
              <View style={styles.tipsList}>
                <Text style={styles.tipItem}>• Discover and apply to a gang that fits you.</Text>
                <Text style={styles.tipItem}>• Update your preferences for better matches.</Text>
                <Text style={styles.tipItem}>• Or create your own gang and build a circle!</Text>
              </View>
            </View>

            {/* CTA Buttons */}
            <RetroButton
              title="🧭 Discover Gangs"
              onPress={() => router.push('/(tabs)/discover')}
              style={styles.ctaPrimary}
            />

            <RetroButton
              title="➕ Create a Gang"
              onPress={() => router.push('/gang/create')}
              variant="surface"
              style={styles.ctaSecondary}
            />
          </View>
        ) : (
          /* Active Application List */
          <View style={styles.applicationsList}>
            {displayedList.map((app) => (
              <View key={app.id} style={styles.appCard}>
                <View style={styles.appCardHeader}>
                  <Text style={styles.appGangName}>{app.gang?.name || 'Campus Gang'}</Text>
                  <View
                    style={[
                      styles.statusBadge,
                      app.status === 'SHORTLISTED'
                        ? styles.statusBadgeShortlisted
                        : styles.statusBadgePending,
                    ]}
                  >
                    <Text style={styles.statusBadgeText}>{app.status}</Text>
                  </View>
                </View>
                <Text style={styles.appMeta}>
                  Alias: {app.anonymous_alias} • Match: {app.ai_compatibility_score !== null && app.ai_compatibility_score !== undefined ? `${app.ai_compatibility_score}%` : 'In Review'}
                </Text>
                <Text style={styles.appSummary}>
                  {app.ai_summary || 'Your Vibe Check is currently being reviewed by the gang.'}
                </Text>
                <RetroButton
                  title={
                    app.status === 'SHORTLISTED'
                      ? '💬 Enter Anonymous Room →'
                      : 'View Status Details'
                  }
                  onPress={() => {
                    if (app.status === 'SHORTLISTED') {
                      router.push({
                        pathname: '/chat/[id]',
                        params: { id: app.gang_id },
                      });
                    } else {
                      router.push({
                        pathname: '/vibe-check/submitted',
                        params: { gangName: app.gang?.name },
                      });
                    }
                  }}
                  variant={app.status === 'SHORTLISTED' ? 'primary' : 'surface'}
                  style={{ marginTop: SPACING.sm }}
                />
              </View>
            ))}
          </View>
        )}

        {/* Decorative Bush Foliage along bottom */}
        <View style={styles.bushDecoration}>
          <View style={[styles.bushCircle, { width: 44, height: 44, left: 10 }]} />
          <View style={[styles.bushCircle, { width: 60, height: 60, left: 38 }]} />
          <View style={[styles.bushCircle, { width: 50, height: 50, left: 82 }]} />
          <View style={[styles.bushCircle, { width: 52, height: 52, right: 64 }]} />
          <View style={[styles.bushCircle, { width: 60, height: 60, right: 26 }]} />
          <View style={[styles.bushCircle, { width: 40, height: 40, right: 6 }]} />
        </View>
      </ScrollView>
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
  creatorLinkBtn: {
    padding: SPACING.xs,
  },
  title: {
    fontFamily: TYPOGRAPHY.fontFamily.pixel,
    fontSize: TYPOGRAPHY.size.xxl,
    fontWeight: '900',
    color: COLORS.textPrimary,
    textAlign: 'center',
    letterSpacing: 1,
    marginTop: SPACING.xs,
    marginBottom: SPACING.md,
  },
  tabsContainer: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.pill,
    padding: 3,
    alignItems: 'center',
    marginBottom: SPACING.lg,
    ...SHADOWS.small,
  },
  tabPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: BORDERS.radius.pill,
  },
  tabPillActive: {
    backgroundColor: COLORS.primary,
  },
  tabText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  tabDivider: {
    width: 1.5,
    height: 18,
    backgroundColor: '#D1D5DB',
  },
  emptyContainer: {
    alignItems: 'center',
  },
  emptyArtWrapper: {
    width: 220,
    height: 150,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    marginVertical: SPACING.sm,
  },
  artSunsetBack: {
    width: 170,
    height: 90,
    backgroundColor: '#FED7AA',
    borderTopLeftRadius: 85,
    borderTopRightRadius: 85,
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'flex-end',
    position: 'absolute',
    top: 15,
  },
  artSun: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#F97316',
    position: 'absolute',
    top: 10,
  },
  artSilhouettes: {
    marginBottom: -4,
  },
  artChecklistCard: {
    width: 90,
    height: 105,
    backgroundColor: COLORS.surface,
    borderWidth: 2,
    borderColor: BORDERS.color,
    borderRadius: 8,
    position: 'absolute',
    left: 20,
    top: 25,
    padding: 8,
    justifyContent: 'space-evenly',
    ...SHADOWS.small,
  },
  cardCheckRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  artLine: {
    flex: 1,
    height: 3,
    backgroundColor: '#1E1E1E',
    borderRadius: 2,
  },
  magnifyingGlass: {
    position: 'absolute',
    right: 30,
    bottom: 25,
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FFF2C6',
    borderWidth: 2.5,
    borderColor: BORDERS.color,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.small,
  },
  magQuestion: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 24,
    fontWeight: '900',
    color: COLORS.textPrimary,
  },
  emptyHeadline: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: TYPOGRAPHY.size.lg,
    fontWeight: '900',
    color: COLORS.textPrimary,
    marginTop: SPACING.xs,
    marginBottom: 4,
  },
  emptySubtext: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: TYPOGRAPHY.size.xs + 1,
    color: COLORS.textSecondary,
    textAlign: 'center',
    paddingHorizontal: SPACING.md,
    marginBottom: SPACING.md,
  },
  tipsCard: {
    backgroundColor: '#FFFBEA',
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.lg,
    padding: SPACING.md,
    width: '100%',
    marginBottom: SPACING.lg,
    ...SHADOWS.small,
  },
  tipsHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  tipsIcon: {
    fontSize: 16,
    marginRight: 6,
  },
  tipsTitle: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  tipsList: {
    gap: 4,
  },
  tipItem: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 11,
    color: COLORS.textPrimary,
    lineHeight: 16,
  },
  ctaPrimary: {
    width: '100%',
    marginBottom: SPACING.sm,
  },
  ctaSecondary: {
    width: '100%',
    marginBottom: SPACING.xl,
  },
  applicationsList: {
    gap: 12,
  },
  appCard: {
    backgroundColor: COLORS.surface,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.lg,
    padding: SPACING.md,
    ...SHADOWS.retro,
  },
  appCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  appGangName: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: TYPOGRAPHY.size.md,
    fontWeight: '900',
    color: COLORS.textPrimary,
  },
  statusBadge: {
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    borderRadius: 6,
    paddingVertical: 2,
    paddingHorizontal: 8,
  },
  statusBadgePending: {
    backgroundColor: '#FEF3C7',
  },
  statusBadgeShortlisted: {
    backgroundColor: '#D1FAE5',
  },
  statusBadgeText: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 10,
    fontWeight: '900',
    color: COLORS.textPrimary,
  },
  appMeta: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: 11,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  appSummary: {
    fontFamily: TYPOGRAPHY.fontFamily.regular,
    fontSize: 11,
    color: COLORS.textPrimary,
    lineHeight: 16,
  },
  bushDecoration: {
    width: '100%',
    height: 44,
    position: 'relative',
    marginTop: SPACING.md,
  },
  bushCircle: {
    borderRadius: 30,
    backgroundColor: '#27AE60',
    borderWidth: 2,
    borderColor: '#121212',
    position: 'absolute',
    bottom: 0,
  },
});
