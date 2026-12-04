import { MaterialIcons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { FontFamily, Radius, Shadows, Spacing } from '../constants/theme';
import { useApp } from '../context/AppContext';
import { getStatusVisual } from '../data/parkingData';
import { ParkingArea } from '../types/parking';
import { MotionPressable } from './MotionPressable';

interface ParkingAreaCardProps {
  area: ParkingArea;
  onPress: () => void;
  compact?: boolean;
}

export function ParkingAreaCard({
  area,
  onPress,
  compact = true,
}: ParkingAreaCardProps) {
  const { palette } = useApp();
  const statusVisual = getStatusVisual(area.status, palette);
  const freeRatio =
    area.totalSlots > 0
      ? Math.max(0, Math.min(1, area.availableSlots / area.totalSlots))
      : 0;
  const occupiedRatioPct = Math.round((1 - freeRatio) * 100);
  const shortStatus =
    area.status === 'Hampir Penuh' && compact ? 'Hampir' : area.status;

  return (
    <MotionPressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${area.name} ${area.vehicleLabel}, ${area.availableSlots} dari ${area.totalSlots} slot kosong, status ${area.status}`}
      accessibilityHint="Ketuk untuk membuka peta blok slot parkir"
      style={[
        styles.card,
        compact ? styles.cardHalf : styles.cardFull,
        {
          backgroundColor: palette.surface,
          borderColor: palette.outlineVariant,
        },
        Shadows.card,
      ]}
    >
      <View style={styles.topRow}>
        <View
          style={[
            styles.iconBox,
            { backgroundColor: palette.primarySoft },
          ]}
        >
          <MaterialIcons
            name={area.vehicle === 'motor' ? 'two-wheeler' : 'directions-car'}
            size={18}
            color={palette.primary}
            importantForAccessibility="no"
          />
        </View>

        <View
          style={[
            styles.statusPill,
            {
              backgroundColor: statusVisual.bg,
              borderColor: statusVisual.border,
            },
          ]}
        >
          <MaterialIcons
            name={statusVisual.icon}
            size={11}
            color={statusVisual.text}
            importantForAccessibility="no"
          />
          <Text
            numberOfLines={1}
            style={[styles.statusText, { color: statusVisual.text }]}
          >
            {shortStatus}
          </Text>
        </View>
      </View>

      <View style={styles.titleBlock}>
        <Text
          numberOfLines={1}
          style={[styles.title, { color: palette.onSurface }]}
        >
          {area.name.replace('Parkiran ', '')}
        </Text>
        <Text
          numberOfLines={1}
          style={[styles.subtitle, { color: palette.onSurfaceVariant }]}
        >
          {area.vehicleLabel}
        </Text>
      </View>

      <View style={styles.bottomBlock}>
        <View style={styles.slotRow}>
          <Text style={[styles.slotNumber, { color: palette.onSurface }]}>
            {area.availableSlots}
          </Text>
          <Text style={[styles.slotTotal, { color: palette.onSurfaceVariant }]}>
            / {area.totalSlots}
          </Text>
        </View>

        <View
          style={[
            styles.progressTrack,
            { backgroundColor: palette.surfaceContainerHighest },
          ]}
        >
          <View
            style={[
              styles.progressFill,
              {
                width: `${occupiedRatioPct}%`,
                backgroundColor: statusVisual.accent,
              },
            ]}
          />
        </View>
      </View>
    </MotionPressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: Radius.xl,
    borderWidth: 1,
    padding: Spacing.md,
    gap: Spacing.sm + 4,
    overflow: 'hidden',
  },
  cardHalf: {
    width: '48.2%',
  },
  cardFull: {
    width: '100%',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 4,
  },
  iconBox: {
    width: 34,
    height: 34,
    borderRadius: 10,
    flexShrink: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 1,
    maxWidth: '68%',
    gap: 3,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  statusText: {
    fontSize: 10,
    fontFamily: FontFamily.bold,
    flexShrink: 1,
  },
  titleBlock: {
    gap: 2,
  },
  title: {
    fontSize: 15,
    fontFamily: FontFamily.bold,
    letterSpacing: -0.2,
  },
  subtitle: {
    fontSize: 12,
    fontFamily: FontFamily.medium,
  },
  bottomBlock: {
    gap: 8,
  },
  slotRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
  },
  slotNumber: {
    fontSize: 24,
    fontFamily: FontFamily.extraBold,
    fontVariant: ['tabular-nums'],
    letterSpacing: -0.5,
  },
  slotTotal: {
    fontSize: 12,
    fontFamily: FontFamily.semiBold,
    fontVariant: ['tabular-nums'],
  },
  progressTrack: {
    height: 5,
    borderRadius: Radius.full,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: Radius.full,
  },
});
