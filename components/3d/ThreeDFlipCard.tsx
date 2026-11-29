import React, { useState, useEffect } from 'react';
import {
  Animated,
  Pressable,
  StyleSheet,
  ViewStyle,
  StyleProp,
} from 'react-native';
import { SPRING_CONFIGS } from '../../lib/motion';
import { hapticFeedback } from '../../lib/haptics';
import { playSound } from '../../lib/sounds';

interface ThreeDFlipCardProps {
  frontContent: React.ReactNode;
  backContent: React.ReactNode;
  isFlipped?: boolean;
  onFlip?: (isFlipped: boolean) => void;
  flipOnPress?: boolean;
  style?: StyleProp<ViewStyle>;
  frontStyle?: StyleProp<ViewStyle>;
  backStyle?: StyleProp<ViewStyle>;
}

export const ThreeDFlipCard: React.FC<ThreeDFlipCardProps> = ({
  frontContent,
  backContent,
  isFlipped: controlledFlipped,
  onFlip,
  flipOnPress = true,
  style,
  frontStyle,
  backStyle,
}) => {
  const [internalFlipped, setInternalFlipped] = useState(false);
  const isFlipped = controlledFlipped !== undefined ? controlledFlipped : internalFlipped;

  const [animatedValue] = useState(() => new Animated.Value(isFlipped ? 180 : 0));

  useEffect(() => {
    Animated.spring(animatedValue, {
      toValue: isFlipped ? 180 : 0,
      ...SPRING_CONFIGS.gentle,
    }).start();
  }, [isFlipped, animatedValue]);

  const handlePress = () => {
    if (!flipOnPress) return;

    hapticFeedback.selection();
    playSound('pop');

    const nextState = !isFlipped;
    if (controlledFlipped === undefined) {
      setInternalFlipped(nextState);
    }
    if (onFlip) {
      onFlip(nextState);
    }
  };

  const frontInterpolate = animatedValue.interpolate({
    inputRange: [0, 180],
    outputRange: ['0deg', '180deg'],
  });

  const backInterpolate = animatedValue.interpolate({
    inputRange: [0, 180],
    outputRange: ['180deg', '360deg'],
  });

  return (
    <Pressable onPress={handlePress} style={[styles.container, style]}>
      {/* Front Face */}
      <Animated.View
        style={[
          styles.cardFace,
          styles.frontCard,
          frontStyle,
          {
            transform: [{ perspective: 1000 }, { rotateY: frontInterpolate }],
          },
        ]}
      >
        {frontContent}
      </Animated.View>

      {/* Back Face */}
      <Animated.View
        style={[
          styles.cardFace,
          styles.backCard,
          backStyle,
          {
            transform: [{ perspective: 1000 }, { rotateY: backInterpolate }],
          },
        ]}
      >
        {backContent}
      </Animated.View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
  },
  cardFace: {
    backfaceVisibility: 'hidden',
    borderWidth: 2,
    borderColor: '#1E1E1E',
    borderRadius: 14,
    backgroundColor: '#FFF8F0',
    shadowColor: '#1E1E1E',
    shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4,
  },
  frontCard: {
    zIndex: 2,
  },
  backCard: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1,
  },
});
