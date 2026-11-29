import React, { useState } from 'react';
import {
  Animated,
  Pressable,
  StyleSheet,
  Text,
  View,
  ViewStyle,
  TextStyle,
  StyleProp,
  ActivityIndicator,
} from 'react-native';
import { SPRING_CONFIGS } from '../../lib/motion';
import { hapticFeedback } from '../../lib/haptics';
import { playSound } from '../../lib/sounds';

interface ThreeDExtrusionButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'dark' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  extrusionDepth?: number;
  disabled?: boolean;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  enableSound?: boolean;
}

export const ThreeDExtrusionButton: React.FC<ThreeDExtrusionButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  extrusionDepth = 5,
  disabled = false,
  loading = false,
  style,
  textStyle,
  leftIcon,
  rightIcon,
  enableSound = true,
}) => {
  const [pressedAnim] = useState(() => new Animated.Value(0));

  const handlePressIn = () => {
    if (disabled || loading) return;

    hapticFeedback.medium();
    if (enableSound) {
      playSound('tap');
    }

    Animated.spring(pressedAnim, {
      toValue: 1,
      ...SPRING_CONFIGS.snappy,
    }).start();
  };

  const handlePressOut = () => {
    if (disabled || loading) return;

    Animated.spring(pressedAnim, {
      toValue: 0,
      ...SPRING_CONFIGS.bouncy,
    }).start();
  };

  const translateY = pressedAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, extrusionDepth],
  });

  const getVariantStyles = () => {
    switch (variant) {
      case 'primary':
        return {
          faceBg: '#FBBF24',
          baseBg: '#D97706',
          textColor: '#1E1E1E',
          borderColor: '#1E1E1E',
        };
      case 'secondary':
        return {
          faceBg: '#FFF8F0',
          baseBg: '#E2D9CC',
          textColor: '#1E1E1E',
          borderColor: '#1E1E1E',
        };
      case 'dark':
        return {
          faceBg: '#1E1E1E',
          baseBg: '#0F0F0F',
          textColor: '#FFF8F0',
          borderColor: '#000000',
        };
      case 'danger':
        return {
          faceBg: '#F87171',
          baseBg: '#DC2626',
          textColor: '#FFF8F0',
          borderColor: '#1E1E1E',
        };
      default:
        return {
          faceBg: '#FBBF24',
          baseBg: '#D97706',
          textColor: '#1E1E1E',
          borderColor: '#1E1E1E',
        };
    }
  };

  const getSizeStyles = () => {
    switch (size) {
      case 'sm':
        return {
          paddingVertical: 8,
          paddingHorizontal: 14,
          fontSize: 13,
        };
      case 'lg':
        return {
          paddingVertical: 16,
          paddingHorizontal: 24,
          fontSize: 17,
        };
      case 'md':
      default:
        return {
          paddingVertical: 12,
          paddingHorizontal: 20,
          fontSize: 15,
        };
    }
  };

  const colors = getVariantStyles();
  const sizeConfig = getSizeStyles();

  return (
    <View style={[styles.outerContainer, { paddingBottom: extrusionDepth }, style]}>
      {/* 3D Extruded Base Plate */}
      <View
        style={[
          styles.extrusionBase,
          {
            backgroundColor: colors.baseBg,
            borderColor: colors.borderColor,
            borderRadius: 12,
            bottom: 0,
            height: '100%',
          },
        ]}
      />

      {/* 3D Compressing Top Face */}
      <Pressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled || loading}
      >
        <Animated.View
          style={[
            styles.facePlate,
            {
              backgroundColor: disabled ? '#E5E5E5' : colors.faceBg,
              borderColor: colors.borderColor,
              paddingVertical: sizeConfig.paddingVertical,
              paddingHorizontal: sizeConfig.paddingHorizontal,
              transform: [{ translateY }],
            },
          ]}
        >
          {loading ? (
            <ActivityIndicator size="small" color={colors.textColor} />
          ) : (
            <View style={styles.contentRow}>
              {leftIcon && <View style={styles.iconLeft}>{leftIcon}</View>}
              <Text
                style={[
                  styles.buttonText,
                  {
                    color: disabled ? '#9CA3AF' : colors.textColor,
                    fontSize: sizeConfig.fontSize,
                  },
                  textStyle,
                ]}
              >
                {title}
              </Text>
              {rightIcon && <View style={styles.iconRight}>{rightIcon}</View>}
            </View>
          )}
        </Animated.View>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  outerContainer: {
    position: 'relative',
    marginVertical: 4,
  },
  extrusionBase: {
    position: 'absolute',
    left: 0,
    right: 0,
    borderWidth: 2,
    zIndex: 1,
  },
  facePlate: {
    borderWidth: 2,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    fontWeight: '800',
    letterSpacing: 0.5,
    textAlign: 'center',
  },
  iconLeft: {
    marginRight: 8,
  },
  iconRight: {
    marginLeft: 8,
  },
});
