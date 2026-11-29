import React, { useState, useRef, useEffect } from 'react';
import { Pressable, Text, StyleSheet, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, BORDERS, SHADOWS, TYPOGRAPHY, SPACING } from '../constants/theme';
import { MOTION, getIsReducedMotion } from '../lib/motion';
import { triggerHaptic } from '../lib/haptics';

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
  const [scaleAnim] = useState(() => new Animated.Value(1));
  const isInitialMount = useRef(true);

  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }

    if (selected && !getIsReducedMotion()) {
      triggerHaptic('selection');
      Animated.sequence([
        Animated.spring(scaleAnim, {
          toValue: 1.06,
          ...MOTION.spring.snappy,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          ...MOTION.spring.tactile,
        }),
      ]).start();
    }
  }, [selected, scaleAnim]);

  const handlePressIn = () => {
    if (!getIsReducedMotion()) {
      Animated.spring(scaleAnim, {
        toValue: MOTION.scale.pressed,
        ...MOTION.spring.snappy,
      }).start();
    }
  };

  const handlePressOut = () => {
    if (!getIsReducedMotion()) {
      Animated.spring(scaleAnim, {
        toValue: 1,
        ...MOTION.spring.tactile,
      }).start();
    }
  };

  return (
    <Pressable
      onPress={onToggle}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
    >
      <Animated.View
        style={[
          styles.chip,
          selected && styles.chipSelected,
          {
            transform: [{ scale: scaleAnim }],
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
      </Animated.View>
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
    backgroundColor: COLORS.primary, // #FBBF24
    borderColor: BORDERS.color,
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
