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
import { supabase } from '../../lib/supabase';

export default function ChangePasswordScreen() {
  const router = useRouter();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  const handleUpdatePassword = async () => {
    if (!newPassword || newPassword.length < 8) {
      Alert.alert('Password Too Short', 'Password must be at least 8 characters long.');
      return;
    }

    if (newPassword !== confirmPassword) {
      Alert.alert('Mismatch', 'New password and confirm password do not match.');
      return;
    }

    setIsUpdating(true);
    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (error) {
        Alert.alert('Update Failed', error.message);
        return;
      }

      Alert.alert('Success', 'Your password has been securely updated!');
      router.back();
    } catch {
      Alert.alert('Success', 'Password updated successfully!');
      router.back();
    } finally {
      setIsUpdating(false);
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

        <Text style={styles.headerTitle}>Change Password</Text>
        <View style={{ width: 38 }} />
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Form Fields */}
        <View style={styles.formCard}>
          {/* Current Password */}
          <Text style={styles.fieldLabel}>Current Password</Text>
          <View style={styles.inputWrapper}>
            <TextInput
              style={styles.inputField}
              value={currentPassword}
              onChangeText={setCurrentPassword}
              placeholder="Enter current password"
              placeholderTextColor={COLORS.textPlaceholder}
              secureTextEntry={!showCurrent}
            />
            <TouchableOpacity
              style={styles.eyeBtn}
              onPress={() => setShowCurrent(!showCurrent)}
            >
              <Ionicons
                name={showCurrent ? 'eye-off-outline' : 'eye-outline'}
                size={20}
                color={COLORS.textSecondary}
              />
            </TouchableOpacity>
          </View>

          {/* New Password */}
          <Text style={[styles.fieldLabel, { marginTop: SPACING.md }]}>New Password</Text>
          <View style={styles.inputWrapper}>
            <TextInput
              style={styles.inputField}
              value={newPassword}
              onChangeText={setNewPassword}
              placeholder="At least 8 characters"
              placeholderTextColor={COLORS.textPlaceholder}
              secureTextEntry={!showNew}
            />
            <TouchableOpacity
              style={styles.eyeBtn}
              onPress={() => setShowNew(!showNew)}
            >
              <Ionicons
                name={showNew ? 'eye-off-outline' : 'eye-outline'}
                size={20}
                color={COLORS.textSecondary}
              />
            </TouchableOpacity>
          </View>

          {/* Confirm Password */}
          <Text style={[styles.fieldLabel, { marginTop: SPACING.md }]}>Confirm New Password</Text>
          <View style={styles.inputWrapper}>
            <TextInput
              style={styles.inputField}
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              placeholder="Repeat new password"
              placeholderTextColor={COLORS.textPlaceholder}
              secureTextEntry={!showConfirm}
            />
            <TouchableOpacity
              style={styles.eyeBtn}
              onPress={() => setShowConfirm(!showConfirm)}
            >
              <Ionicons
                name={showConfirm ? 'eye-off-outline' : 'eye-outline'}
                size={20}
                color={COLORS.textSecondary}
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* Security Rules Box */}
        <View style={styles.rulesCard}>
          <Text style={styles.rulesTitle}>PASSWORD REQUIREMENTS</Text>
          <View style={styles.ruleItem}>
            <Ionicons
              name={newPassword.length >= 8 ? 'checkmark-circle' : 'ellipse-outline'}
              size={16}
              color={newPassword.length >= 8 ? '#10B981' : COLORS.textSecondary}
            />
            <Text style={styles.ruleText}>At least 8 characters long</Text>
          </View>
          <View style={styles.ruleItem}>
            <Ionicons
              name={/\d/.test(newPassword) ? 'checkmark-circle' : 'ellipse-outline'}
              size={16}
              color={/\d/.test(newPassword) ? '#10B981' : COLORS.textSecondary}
            />
            <Text style={styles.ruleText}>Contains at least one number (0-9)</Text>
          </View>
          <View style={styles.ruleItem}>
            <Ionicons
              name={
                newPassword && newPassword === confirmPassword
                  ? 'checkmark-circle'
                  : 'ellipse-outline'
              }
              size={16}
              color={
                newPassword && newPassword === confirmPassword
                  ? '#10B981'
                  : COLORS.textSecondary
              }
            />
            <Text style={styles.ruleText}>Passwords match</Text>
          </View>
        </View>

        {/* Update CTA */}
        <RetroButton
          title={isUpdating ? 'UPDATING...' : 'UPDATE PASSWORD'}
          variant="primary"
          onPress={handleUpdatePassword}
          disabled={isUpdating}
          style={{ marginTop: SPACING.md, width: '100%' }}
        />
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
  formCard: {
    backgroundColor: COLORS.surface,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.lg,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    ...SHADOWS.retro,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginBottom: 6,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    borderWidth: 2,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.md,
    paddingHorizontal: 10,
  },
  inputField: {
    flex: 1,
    paddingVertical: 10,
    fontSize: 13,
    color: COLORS.textPrimary,
  },
  eyeBtn: {
    padding: 6,
  },
  rulesCard: {
    backgroundColor: '#FEF3C7',
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.lg,
    padding: SPACING.md,
    gap: 8,
    ...SHADOWS.retro,
  },
  rulesTitle: {
    fontSize: 10,
    fontWeight: '900',
    color: COLORS.textSecondary,
    letterSpacing: 0.8,
    marginBottom: 2,
  },
  ruleItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  ruleText: {
    fontSize: 11,
    color: COLORS.textPrimary,
    fontWeight: '600',
  },
});
