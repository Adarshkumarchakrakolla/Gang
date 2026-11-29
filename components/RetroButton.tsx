import React from 'react';
import {
  Text,
  StyleSheet,
  ActivityIndicator,
  Pressable,
  ViewStyle,
  TextStyle,
  StyleProp,
} from 'react-native';
import { COLORS, BORDERS, SHADOWS, TYPOGRAPHY, SPACING } from '../constants/theme';

interface RetroButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'surface' | 'danger';
  disabled?: boolean;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  icon?: React.ReactNode;
}

export const RetroButton: React.FC<RetroButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  style,
  textStyle,
  icon,
}) => {
  const getBackgroundColor = () => {
    if (disabled) return COLORS.surfaceSecondary;
    switch (variant) {
      case 'primary':
        return COLORS.primary; // #FFCC00
      case 'secondary':
        return COLORS.secondary; // #FF5500
      case 'surface':
        return COLORS.surface; // #FFFFFF
      case 'danger':
        return COLORS.error;
      default:
        return COLORS.primary;
    }
  };

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: getBackgroundColor(),
          transform: pressed && !disabled ? [{ translateX: 2 }, { translateY: 2 }] : [],
          shadowOffset: pressed && !disabled ? { width: 2, height: 2 } : { width: 4, height: 4 },
        },
        disabled && styles.disabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={COLORS.textPrimary} size="small" />
      ) : (
        <>
          {icon}
          <Text
            style={[
              styles.text,
              icon ? { marginLeft: SPACING.sm } : undefined,
              textStyle,
            ]}
          >
            {title}
          </Text>
        </>
      )}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  button: {
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.md,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.retro,
  },
  disabled: {
    opacity: 0.6,
    shadowOffset: { width: 0, height: 0 },
    elevation: 0,
  },
  text: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: TYPOGRAPHY.size.md,
    fontWeight: '800',
    color: COLORS.textPrimary,
    letterSpacing: 0.5,
    textAlign: 'center',
  },
});
