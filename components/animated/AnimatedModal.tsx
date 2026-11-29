import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  StyleSheet,
  Animated,
  Pressable,
  StyleProp,
  ViewStyle,
} from 'react-native';
import { COLORS, BORDERS, SHADOWS, SPACING } from '../../constants/theme';
import { MOTION, getIsReducedMotion } from '../../lib/motion';
import { triggerHaptic } from '../../lib/haptics';

export interface AnimatedModalProps {
  visible: boolean;
  onClose: () => void;
  children: React.ReactNode;
  contentStyle?: StyleProp<ViewStyle>;
  dismissOnBackdropPress?: boolean;
}

export const AnimatedModal: React.FC<AnimatedModalProps> = ({
  visible,
  onClose,
  children,
  contentStyle,
  dismissOnBackdropPress = true,
}) => {
  const [backdropOpacity] = useState(() => new Animated.Value(0));
  const [cardScale] = useState(() => new Animated.Value(0.88));
  const [cardTranslateY] = useState(() => new Animated.Value(24));

  useEffect(() => {
    if (visible) {
      triggerHaptic('selection');
      if (getIsReducedMotion()) {
        backdropOpacity.setValue(1);
        cardScale.setValue(1);
        cardTranslateY.setValue(0);
        return;
      }

      Animated.parallel([
        Animated.timing(backdropOpacity, {
          toValue: 1,
          duration: MOTION.timing.fast,
          useNativeDriver: true,
        }),
        Animated.spring(cardScale, {
          toValue: 1,
          ...MOTION.spring.snappy,
        }),
        Animated.spring(cardTranslateY, {
          toValue: 0,
          ...MOTION.spring.snappy,
        }),
      ]).start();
    } else {
      backdropOpacity.setValue(0);
      cardScale.setValue(0.88);
      cardTranslateY.setValue(24);
    }
  }, [visible, backdropOpacity, cardScale, cardTranslateY]);

  const handleClose = () => {
    if (getIsReducedMotion()) {
      onClose();
      return;
    }

    Animated.parallel([
      Animated.timing(backdropOpacity, {
        toValue: 0,
        duration: MOTION.timing.fast,
        useNativeDriver: true,
      }),
      Animated.timing(cardScale, {
        toValue: 0.92,
        duration: MOTION.timing.fast,
        useNativeDriver: true,
      }),
      Animated.timing(cardTranslateY, {
        toValue: 16,
        duration: MOTION.timing.fast,
        useNativeDriver: true,
      }),
    ]).start(() => {
      onClose();
    });
  };

  return (
    <Modal
      transparent
      visible={visible}
      animationType="none"
      onRequestClose={handleClose}
    >
      <View style={styles.overlayContainer}>
        {/* Backdrop */}
        <Animated.View
          style={[
            styles.backdrop,
            { opacity: backdropOpacity },
          ]}
        >
          {dismissOnBackdropPress && (
            <Pressable style={StyleSheet.absoluteFill} onPress={handleClose} />
          )}
        </Animated.View>

        {/* Modal Card Content */}
        <Animated.View
          style={[
            styles.modalCard,
            contentStyle,
            {
              transform: [
                { scale: cardScale },
                { translateY: cardTranslateY },
              ],
            },
          ]}
        >
          {children}
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlayContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.lg,
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(30, 30, 30, 0.55)',
  },
  modalCard: {
    backgroundColor: COLORS.surface,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    borderRadius: BORDERS.radius.lg,
    padding: SPACING.xl,
    width: '100%',
    maxWidth: 340,
    ...SHADOWS.retro,
  },
});
