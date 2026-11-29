import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, BORDERS, TYPOGRAPHY, SPACING } from '../constants/theme';

interface StepProgressBarProps {
  currentStep: number; // 1, 2, or 3
}

export const StepProgressBar: React.FC<StepProgressBarProps> = ({ currentStep }) => {
  const steps = [
    { num: 1, label: 'Verify\nEmail' },
    { num: 2, label: 'OTP\nVerify' },
    { num: 3, label: 'Create\nProfile' },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.lineContainer}>
        <View style={styles.backgroundLine} />
      </View>

      <View style={styles.stepsRow}>
        {steps.map((s) => {
          const isDone = s.num < currentStep;
          const isActive = s.num === currentStep;

          return (
            <View key={s.num} style={styles.stepItem}>
              <View
                style={[
                  styles.circle,
                  isDone && styles.circleDone,
                  isActive && styles.circleActive,
                ]}
              >
                {isDone ? (
                  <Ionicons name="checkmark" size={18} color={COLORS.textPrimary} />
                ) : (
                  <Text style={styles.stepNum}>{s.num}</Text>
                )}
              </View>
              <Text
                style={[
                  styles.label,
                  (isActive || isDone) && styles.labelActive,
                ]}
              >
                {s.label}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: SPACING.md,
    width: '100%',
    paddingHorizontal: SPACING.lg,
  },
  lineContainer: {
    position: 'absolute',
    top: 18,
    left: 60,
    right: 60,
    zIndex: 1,
  },
  backgroundLine: {
    height: 2.5,
    backgroundColor: COLORS.textPrimary,
  },
  stepsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    zIndex: 2,
  },
  stepItem: {
    alignItems: 'center',
    width: 70,
  },
  circle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.xs,
  },
  circleDone: {
    backgroundColor: COLORS.primary, // #FFCC00
  },
  circleActive: {
    backgroundColor: COLORS.primary,
  },
  stepNum: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontWeight: '800',
    fontSize: TYPOGRAPHY.size.md,
    color: COLORS.textPrimary,
  },
  label: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: TYPOGRAPHY.size.xs,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 14,
  },
  labelActive: {
    color: COLORS.textPrimary,
    fontWeight: '700',
  },
});
