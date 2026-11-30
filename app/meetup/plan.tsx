import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
  Linking,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, BORDERS, SHADOWS, TYPOGRAPHY, SPACING } from '../../constants/theme';
import { RetroButton } from '../../components/RetroButton';
import { useMeetupStore } from '../../store/meetupStore';
import { useGangStore } from '../../store/gangStore';

const CAMPUS_SPOTS = [
  'RGUKT Central Cafeteria (Beside SAC)',
  'Central Library Lawn',
  'SAC Open Amphitheatre',
  'Indoor Sports Complex',
  'Academic Block 1 Entrance',
];

export default function PlanMeetupScreen() {
  const router = useRouter();
  const { gangId } = useLocalSearchParams();
  const { activeGang, gangs } = useGangStore();
  const gId = (Array.isArray(gangId) ? gangId[0] : gangId) || activeGang?.id || '';

  const currentGang = gangs.find((g) => g.id === gId) || activeGang || {
    name: 'Campus Gang',
    id: gId,
  };

  const { getPlan, updatePlan, fetchPlan } = useMeetupStore();
  const plan = getPlan(gId);

  useEffect(() => {
    if (gId) {
      fetchPlan(gId);
    }
  }, [gId, fetchPlan]);

  const [editModalVisible, setEditModalVisible] = useState(false);
  const [spotPickerVisible, setSpotPickerVisible] = useState(false);
  const [editLocation, setEditLocation] = useState(plan.location);
  const [editTime, setEditTime] = useState(plan.time);
  const [editNotes, setEditNotes] = useState(plan.notes);

  const handleOpenEditModal = () => {
    setEditLocation(plan.location);
    setEditTime(plan.time);
    setEditNotes(plan.notes);
    setEditModalVisible(true);
  };

  const handleSavePlan = () => {
    updatePlan(gId, {
      location: editLocation,
      time: editTime,
      notes: editNotes,
    });
    setEditModalVisible(false);
    Alert.alert('Plan Updated', 'Your meetup details have been broadcasted to confirmed gang members!');
  };

  const handleSelectSpot = (spot: string) => {
    setEditLocation(spot);
    updatePlan(gId, { location: spot });
    setSpotPickerVisible(false);
  };

  const handleOpenWhatsApp = () => {
    if (plan.whatsappLink && plan.whatsappLink.startsWith('http')) {
      Linking.openURL(plan.whatsappLink).catch(() => {
        Alert.alert('Unable to Open', 'Could not open the WhatsApp link on this device.');
      });
    } else {
      Alert.alert(
        'WhatsApp Group',
        plan.whatsappLink
          ? `Link: ${plan.whatsappLink}`
          : 'No WhatsApp invite link has been configured yet. Update the meetup plan or contact group members.'
      );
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

        <View style={styles.headerTitleContainer}>
          <Text style={styles.headerTitle}>Plan Meet-up</Text>
          <Text style={styles.headerSubtitle} numberOfLines={1}>
            {currentGang.name} • RGUKT Campus
          </Text>
        </View>

        <View style={styles.vanishPill}>
          <Ionicons name="hourglass" size={12} color="#DC2626" />
          <Text style={styles.vanishPillText}>24h Active</Text>
        </View>
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* 3 Action Tiles */}
        <Text style={styles.sectionHeader}>COORDINATE ACTIONS</Text>

        <View style={styles.actionTilesRow}>
          {/* Tile 1: Share Contacts */}
          <TouchableOpacity
            style={styles.actionTile}
            onPress={() =>
              Alert.alert('WhatsApp Circle', `Group Link:\n${plan.whatsappLink}`)
            }
          >
            <View style={[styles.tileIconCircle, { backgroundColor: '#D1FAE5' }]}>
              <Ionicons name="logo-whatsapp" size={22} color="#065F46" />
            </View>
            <Text style={styles.tileTitle}>Share Contacts</Text>
            <Text style={styles.tileSub}>WhatsApp Opt-in</Text>
          </TouchableOpacity>

          {/* Tile 2: Plan Meet-up Time */}
          <TouchableOpacity
            style={styles.actionTile}
            onPress={handleOpenEditModal}
          >
            <View style={[styles.tileIconCircle, { backgroundColor: '#FEF3C7' }]}>
              <Ionicons name="calendar-outline" size={22} color="#92400E" />
            </View>
            <Text style={styles.tileTitle}>Plan Time</Text>
            <Text style={styles.tileSub}>5:30 PM Chai</Text>
          </TouchableOpacity>

          {/* Tile 3: Choose Spot */}
          <TouchableOpacity
            style={styles.actionTile}
            onPress={() => setSpotPickerVisible(true)}
          >
            <View style={[styles.tileIconCircle, { backgroundColor: '#EDE9FE' }]}>
              <Ionicons name="location-outline" size={22} color="#5B21B6" />
            </View>
            <Text style={styles.tileTitle}>Choose Spot</Text>
            <Text style={styles.tileSub}>Cafeteria</Text>
          </TouchableOpacity>
        </View>

        {/* Confirmed Meet-up Plan Card */}
        <View style={styles.planCard}>
          <View style={styles.planCardHeader}>
            <View style={styles.planCardTitleRow}>
              <Ionicons name="restaurant" size={18} color={COLORS.textPrimary} />
              <Text style={styles.planCardTitle}>CONFIRMED MEET-UP PLAN</Text>
            </View>
            <TouchableOpacity
              style={styles.editPencilBtn}
              onPress={handleOpenEditModal}
            >
              <Ionicons name="pencil" size={14} color={COLORS.textPrimary} />
            </TouchableOpacity>
          </View>

          <View style={styles.planDetailItem}>
            <Text style={styles.planDetailLabel}>WHERE</Text>
            <Text style={styles.planDetailValue}>{plan.location}</Text>
          </View>

          <View style={styles.planDetailItem}>
            <Text style={styles.planDetailLabel}>WHEN</Text>
            <Text style={styles.planDetailValue}>{plan.time} ({plan.date})</Text>
          </View>

          <View style={styles.planDetailItem}>
            <Text style={styles.planDetailLabel}>WHO</Text>
            <Text style={styles.planDetailValue}>All Confirmed Gang Members</Text>
          </View>

          <View style={styles.planDetailItem}>
            <Text style={styles.planDetailLabel}>PLAN NOTES</Text>
            <Text style={styles.planDetailNotes}>{plan.notes || 'No additional notes set.'}</Text>
          </View>
        </View>

        {/* WhatsApp Group Box */}
        <View style={styles.whatsappCard}>
          <View style={styles.whatsappLeft}>
            <Ionicons name="logo-whatsapp" size={28} color="#10B981" />
            <View style={{ marginLeft: 10, flex: 1 }}>
              <Text style={styles.whatsappTitle}>Gang WhatsApp Group</Text>
              <Text style={styles.whatsappSub}>Confirmed mutual circle</Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.whatsappJoinBtn}
            onPress={handleOpenWhatsApp}
          >
            <Text style={styles.whatsappJoinBtnText}>OPEN</Text>
          </TouchableOpacity>
        </View>

        {/* Navigation CTAs */}
        <RetroButton
          title="BACK TO DASHBOARD →"
          variant="primary"
          onPress={() => router.replace('/(tabs)')}
          style={{ marginTop: SPACING.md, width: '100%' }}
        />
      </ScrollView>

      {/* Edit Plan Modal */}
      <Modal
        visible={editModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setEditModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Edit Meet-up Plan</Text>
              <TouchableOpacity onPress={() => setEditModalVisible(false)}>
                <Ionicons name="close" size={22} color={COLORS.textPrimary} />
              </TouchableOpacity>
            </View>

            <Text style={styles.inputLabel}>Location</Text>
            <TextInput
              style={styles.modalInput}
              value={editLocation}
              onChangeText={setEditLocation}
              placeholder="e.g. RGUKT Cafeteria"
              placeholderTextColor={COLORS.textPlaceholder}
            />

            <Text style={styles.inputLabel}>Time</Text>
            <TextInput
              style={styles.modalInput}
              value={editTime}
              onChangeText={setEditTime}
              placeholder="e.g. 5:30 PM - 6:30 PM"
              placeholderTextColor={COLORS.textPlaceholder}
            />

            <Text style={styles.inputLabel}>Notes</Text>
            <TextInput
              style={[styles.modalInput, { height: 60 }]}
              value={editNotes}
              onChangeText={setEditNotes}
              placeholder="Chai, discussion topics..."
              placeholderTextColor={COLORS.textPlaceholder}
              multiline
            />

            <View style={styles.modalActionButtons}>
              <RetroButton
                title="SAVE PLAN"
                variant="primary"
                onPress={handleSavePlan}
                style={{ width: '100%' }}
              />
            </View>
          </View>
        </View>
      </Modal>

      {/* Spot Picker Modal */}
      <Modal
        visible={spotPickerVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setSpotPickerVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Campus Spot</Text>
              <TouchableOpacity onPress={() => setSpotPickerVisible(false)}>
                <Ionicons name="close" size={22} color={COLORS.textPrimary} />
              </TouchableOpacity>
            </View>

            <View style={styles.spotsList}>
              {CAMPUS_SPOTS.map((spot, idx) => (
                <TouchableOpacity
                  key={idx}
                  style={[
                    styles.spotItem,
                    plan.location === spot && styles.spotItemActive,
                  ]}
                  onPress={() => handleSelectSpot(spot)}
                >
                  <Ionicons
                    name="location-sharp"
                    size={16}
                    color={plan.location === spot ? COLORS.textPrimary : COLORS.textSecondary}
                  />
                  <Text
                    style={[
                      styles.spotItemText,
                      plan.location === spot && styles.spotItemTextActive,
                    ]}
                  >
                    {spot}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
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
  headerTitle: {
    fontSize: TYPOGRAPHY.size.lg,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  headerSubtitle: {
    fontSize: TYPOGRAPHY.size.xs,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  vanishPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FEE2E2',
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.full,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  vanishPillText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#DC2626',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: SPACING.md,
    paddingBottom: SPACING.xxl,
  },
  sectionHeader: {
    fontSize: 11,
    fontWeight: '900',
    color: COLORS.textSecondary,
    letterSpacing: 0.8,
    marginBottom: 8,
  },
  actionTilesRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: SPACING.lg,
  },
  actionTile: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderWidth: 2,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.md,
    padding: SPACING.sm,
    alignItems: 'center',
    ...SHADOWS.retro,
  },
  tileIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },
  tileTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.textPrimary,
    textAlign: 'center',
  },
  tileSub: {
    fontSize: 9,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  planCard: {
    backgroundColor: COLORS.surface,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.lg,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    ...SHADOWS.retro,
  },
  planCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    paddingBottom: 8,
  },
  planCardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  planCardTitle: {
    fontSize: 11,
    fontWeight: '900',
    color: COLORS.textPrimary,
    letterSpacing: 0.5,
  },
  editPencilBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.primary,
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    justifyContent: 'center',
    alignItems: 'center',
  },
  planDetailItem: {
    marginBottom: 10,
  },
  planDetailLabel: {
    fontSize: 9,
    fontWeight: '900',
    color: COLORS.textSecondary,
    letterSpacing: 0.8,
  },
  planDetailValue: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginTop: 2,
  },
  planDetailNotes: {
    fontSize: 12,
    color: COLORS.textPrimary,
    lineHeight: 18,
    backgroundColor: COLORS.background,
    padding: 8,
    borderRadius: BORDERS.radius.sm,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginTop: 4,
  },
  whatsappCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FEF3C7',
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.lg,
    padding: SPACING.md,
    marginBottom: SPACING.lg,
    ...SHADOWS.retro,
  },
  whatsappLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  whatsappTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  whatsappSub: {
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  whatsappJoinBtn: {
    backgroundColor: '#10B981',
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.sm,
    paddingHorizontal: 12,
    paddingVertical: 6,
    ...SHADOWS.retro,
  },
  whatsappJoinBtnText: {
    fontSize: 11,
    fontWeight: '900',
    color: '#FFF',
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
  inputLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.textSecondary,
    marginBottom: 4,
    marginTop: 8,
  },
  modalInput: {
    backgroundColor: COLORS.background,
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.md,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 13,
    color: COLORS.textPrimary,
  },
  modalActionButtons: {
    marginTop: SPACING.lg,
  },
  spotsList: {
    gap: 8,
  },
  spotItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.background,
    borderWidth: 1.5,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.md,
    padding: SPACING.sm,
  },
  spotItemActive: {
    backgroundColor: COLORS.primary,
  },
  spotItemText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textPrimary,
    flex: 1,
  },
  spotItemTextActive: {
    fontWeight: '900',
  },
});
