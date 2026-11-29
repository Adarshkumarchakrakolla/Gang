import React from 'react';
import { Pressable, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, BORDERS, SHADOWS, TYPOGRAPHY, SPACING } from '../constants/theme';

interface InterestChipProps {
  label: string;
  iconName?: keyof typeof Ionicons.glyphMap;
  emoji?: string;
  selected: boolean;
  onToggle: () => void;
}

export const InterestChip: React.FC<InterestChipProps> = ({
  label,
  iconName,
  emoji,
  selected,
  onToggle,
}) => {
  return (
    <Pressable
      onPress={onToggle}
      style={({ pressed }) => [
        styles.chip,
        selected && styles.chipSelected,
        {
          transform: pressed ? [{ translateX: 1 }, { translateY: 1 }] : [],
          shadowOffset: pressed ? { width: 1, height: 1 } : { width: 2, height: 2 },
        },
      ]}
    >
      {emoji ? (
        <Text style={styles.emoji}>{emoji}</Text>
      ) : iconName ? (
        <Ionicons
          name={iconName}
          size={16}
          color={COLORS.textPrimary}
          style={styles.icon}
        />
      ) : null}

      <Text style={[styles.label, selected && styles.labelSelected]}>{label}</Text>

      {selected && (
        <Ionicons
          name="checkmark"
          size={16}
          color={COLORS.textPrimary}
          style={styles.checkIcon}
        />
      )}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.lg,
    paddingVertical: SPACING.xs + 3,
    paddingHorizontal: SPACING.md,
    marginRight: SPACING.sm,
    marginBottom: SPACING.sm,
    ...SHADOWS.small,
  },
  chipSelected: {
    backgroundColor: COLORS.primary, // #FFCC00
  },
  emoji: {
    fontSize: 16,
    marginRight: 6,
  },
  icon: {
    marginRight: 6,
  },
  label: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: TYPOGRAPHY.size.sm,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  labelSelected: {
    color: COLORS.textPrimary,
  },
  checkIcon: {
    marginLeft: 6,
    fontWeight: '900',
  },
});
