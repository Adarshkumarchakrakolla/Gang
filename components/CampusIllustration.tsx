import React from 'react';
import { View, StyleSheet } from 'react-native';
import { COLORS, BORDERS } from '../constants/theme';

export const CampusIllustration: React.FC = () => {
  return (
    <View style={styles.container}>
      {/* Surrounding Trees Left */}
      <View style={styles.treeGroupLeft}>
        <View style={[styles.treeTop, { width: 34, height: 34, backgroundColor: '#27AE60' }]} />
        <View style={[styles.treeTop, { width: 44, height: 44, backgroundColor: '#2ECC71', left: 14 }]} />
        <View style={styles.treeTrunk} />
      </View>

      {/* Main Building */}
      <View style={styles.buildingWrapper}>
        {/* Flag on top */}
        <View style={styles.flagPole}>
          <View style={styles.flag} />
        </View>

        {/* Central Dome / Pediment */}
        <View style={styles.pediment}>
          <View style={styles.pedimentClock} />
        </View>

        {/* Portico with Columns */}
        <View style={styles.portico}>
          <View style={styles.column} />
          <View style={styles.column} />
          <View style={styles.centralDoor} />
          <View style={styles.column} />
          <View style={styles.column} />
        </View>

        {/* Left Wing */}
        <View style={styles.leftWing}>
          <View style={styles.windowRow}>
            <View style={styles.window} />
            <View style={styles.window} />
          </View>
        </View>

        {/* Right Wing */}
        <View style={styles.rightWing}>
          <View style={styles.windowRow}>
            <View style={styles.window} />
            <View style={styles.window} />
          </View>
        </View>

        {/* Foundation & Steps */}
        <View style={styles.foundation} />
        <View style={styles.steps} />
      </View>

      {/* Surrounding Trees Right */}
      <View style={styles.treeGroupRight}>
        <View style={[styles.treeTop, { width: 44, height: 44, backgroundColor: '#2ECC71' }]} />
        <View style={[styles.treeTop, { width: 34, height: 34, backgroundColor: '#27AE60', left: 24 }]} />
        <View style={[styles.treeTrunk, { left: 18 }]} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    height: 90,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'flex-end',
    overflow: 'hidden',
    marginTop: 10,
  },
  buildingWrapper: {
    alignItems: 'center',
    justifyContent: 'flex-end',
    width: 220,
    height: 80,
  },
  flagPole: {
    width: 2.5,
    height: 14,
    backgroundColor: '#121212',
    position: 'absolute',
    top: 0,
    zIndex: 10,
  },
  flag: {
    width: 14,
    height: 9,
    backgroundColor: '#FF5500',
    borderWidth: 1.5,
    borderColor: '#121212',
    position: 'absolute',
    left: 2.5,
    top: 0,
  },
  pediment: {
    width: 70,
    height: 22,
    backgroundColor: '#FFE8C8',
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 5,
    position: 'absolute',
    top: 12,
  },
  pedimentClock: {
    width: 9,
    height: 9,
    borderRadius: 4.5,
    borderWidth: 1.5,
    borderColor: '#121212',
    backgroundColor: '#FFFFFF',
  },
  portico: {
    width: 70,
    height: 38,
    backgroundColor: '#FFF2DF',
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    alignItems: 'flex-end',
    position: 'absolute',
    bottom: 8,
    zIndex: 6,
  },
  column: {
    width: 5,
    height: 32,
    backgroundColor: '#EAD1B0',
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: '#121212',
  },
  centralDoor: {
    width: 14,
    height: 22,
    backgroundColor: '#121212',
    borderTopLeftRadius: 7,
    borderTopRightRadius: 7,
  },
  leftWing: {
    width: 65,
    height: 32,
    backgroundColor: '#FFE8C8',
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    position: 'absolute',
    bottom: 8,
    left: 10,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 3,
  },
  rightWing: {
    width: 65,
    height: 32,
    backgroundColor: '#FFE8C8',
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    position: 'absolute',
    bottom: 8,
    right: 10,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 3,
  },
  windowRow: {
    flexDirection: 'row',
    gap: 8,
  },
  window: {
    width: 10,
    height: 14,
    backgroundColor: '#4A90E2',
    borderWidth: 1.5,
    borderColor: '#121212',
  },
  foundation: {
    width: 215,
    height: 8,
    backgroundColor: '#D1C2A5',
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    zIndex: 7,
  },
  steps: {
    width: 90,
    height: 4,
    backgroundColor: COLORS.surfaceSecondary,
    borderWidth: 1.5,
    borderColor: '#121212',
    zIndex: 8,
    bottom: 0,
  },
  treeGroupLeft: {
    position: 'absolute',
    left: 10,
    bottom: 0,
    width: 60,
    height: 55,
    zIndex: 2,
  },
  treeGroupRight: {
    position: 'absolute',
    right: 10,
    bottom: 0,
    width: 60,
    height: 55,
    zIndex: 2,
  },
  treeTop: {
    borderRadius: 22,
    borderWidth: BORDERS.width,
    borderColor: BORDERS.color,
    position: 'absolute',
    bottom: 12,
  },
  treeTrunk: {
    width: 7,
    height: 18,
    backgroundColor: '#8B5A2B',
    borderWidth: 1.5,
    borderColor: '#121212',
    position: 'absolute',
    bottom: 0,
    left: 24,
  },
});
