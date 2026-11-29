import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, TYPOGRAPHY, SPACING } from '../constants/theme';

interface RetroLogoProps {
  size?: 'small' | 'medium' | 'large';
  showSubtitle?: boolean;
}

export const RetroLogo: React.FC<RetroLogoProps> = ({
  size = 'medium',
  showSubtitle = true,
}) => {
  const isLarge = size === 'large';
  const isSmall = size === 'small';

  const logoScale = isLarge ? 1.25 : isSmall ? 0.8 : 1.0;

  return (
    <View style={styles.container}>
      {/* Sunset & Palm Scene */}
      <View style={[styles.scene, { transform: [{ scale: logoScale }] }]}>
        {/* Left Bird */}
        <View style={styles.leftBird}>
          <Text style={styles.birdText}>~v~</Text>
        </View>

        {/* Sun Illustration */}
        <View style={styles.sun}>
          <View style={[styles.sunStripe, { backgroundColor: '#FF5500', height: 10 }]} />
          <View style={[styles.sunStripe, { backgroundColor: '#FF7700', height: 10 }]} />
          <View style={[styles.sunStripe, { backgroundColor: '#FF9900', height: 10 }]} />
          <View style={[styles.sunStripe, { backgroundColor: '#FFCC00', height: 10 }]} />
          {/* Island silhouette under sun */}
          <View style={styles.island} />
        </View>

        {/* Palm Tree on right of sun */}
        <View style={styles.palmTreeContainer}>
          <Ionicons name="leaf" size={26} color="#1E824C" style={styles.palmLeaf} />
          <Ionicons name="leaf" size={22} color="#27AE60" style={styles.palmLeaf2} />
          <View style={styles.palmTrunk} />
        </View>

        {/* Right Bird */}
        <View style={styles.rightBird}>
          <Text style={styles.birdText}>~v~</Text>
        </View>
      </View>

      {/* Main GANG Pixel Typography */}
      <View style={styles.textWrapper}>
        <Text
          style={[
            styles.brandShadow,
            { fontSize: isLarge ? 54 : isSmall ? 36 : 46 },
          ]}
        >
          GANG
        </Text>
        <Text
          style={[
            styles.brandText,
            { fontSize: isLarge ? 54 : isSmall ? 36 : 46 },
          ]}
        >
          GANG
        </Text>
      </View>

      {/* Subtitle */}
      {showSubtitle && (
        <View style={styles.subtitleContainer}>
          <View style={styles.dash} />
          <Text style={styles.subtitle}>Find Your Circle</Text>
          <View style={styles.dash} />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: SPACING.md,
  },
  scene: {
    width: 160,
    height: 72,
    alignItems: 'center',
    justifyContent: 'flex-end',
    position: 'relative',
    marginBottom: 4,
  },
  leftBird: {
    position: 'absolute',
    left: 8,
    top: 10,
  },
  rightBird: {
    position: 'absolute',
    right: 12,
    top: 18,
  },
  birdText: {
    fontSize: 12,
    fontWeight: '900',
    color: '#121212',
    letterSpacing: -1,
  },
  sun: {
    width: 90,
    height: 48,
    borderTopLeftRadius: 45,
    borderTopRightRadius: 45,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#121212',
    backgroundColor: '#FFCC00',
    position: 'relative',
  },
  sunStripe: {
    width: '100%',
    marginBottom: 2,
  },
  island: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    height: 10,
    backgroundColor: '#121212',
  },
  palmTreeContainer: {
    position: 'absolute',
    right: 28,
    bottom: 6,
    alignItems: 'center',
  },
  palmLeaf: {
    position: 'absolute',
    top: -18,
    right: -8,
    transform: [{ rotate: '25deg' }],
  },
  palmLeaf2: {
    position: 'absolute',
    top: -16,
    left: -10,
    transform: [{ rotate: '-35deg' }],
  },
  palmTrunk: {
    width: 5,
    height: 28,
    backgroundColor: '#121212',
    borderRadius: 2,
    transform: [{ rotate: '-8deg' }],
  },
  textWrapper: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandShadow: {
    fontFamily: TYPOGRAPHY.fontFamily.pixel,
    fontWeight: '900',
    letterSpacing: 4,
    color: '#FFCC00',
    position: 'absolute',
    top: 3,
    left: 3,
  },
  brandText: {
    fontFamily: TYPOGRAPHY.fontFamily.pixel,
    fontWeight: '900',
    letterSpacing: 4,
    color: COLORS.textPrimary,
  },
  subtitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  dash: {
    width: 22,
    height: 2.5,
    backgroundColor: COLORS.textPrimary,
  },
  subtitle: {
    fontFamily: TYPOGRAPHY.fontFamily.bold,
    fontSize: TYPOGRAPHY.size.md,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginHorizontal: SPACING.sm,
    letterSpacing: 0.5,
  },
});
