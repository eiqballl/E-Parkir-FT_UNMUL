import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import {
  FontFamily,
  Radius,
  Shadows,
  Spacing,
  TouchTarget,
} from '../constants/theme';
import { useApp } from '../context/AppContext';
import { getStatusVisual } from '../data/parkingData';
import { ParkingArea } from '../types/parking';
import { MotionPressable } from './MotionPressable';

interface ParkingAreaCardProps {
  area: ParkingArea;
  onPress: () => void;
  showVehicleSuffix?: boolean;
}

export function ParkingAreaCard({
  area,
  onPress,
  showVehicleSuffix = false,
}: ParkingAreaCardProps) {
  const { isDark, palette } = useApp();
  const glass = palette.rowGlass;
  const statusVisual = getStatusVisual(area.status, palette);
  const displayName = area.name.replace('Parkiran ', '');
  const titleText = showVehicleSuffix
    ? `${displayName} · ${area.vehicleLabel}`
    : displayName;
  const statusLabel =
    area.status === 'Hampir Penuh' ? 'Hampir penuh' : area.status;
  const isFull = area.status === 'Penuh';

  return (
    <MotionPressable
      scaleTo={0.98}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${titleText}, ${area.availableSlots} dari ${area.totalSlots} tempat kosong, ${area.status}. Ketuk untuk melihat peta`}
      accessibilityHint="Ketuk untuk membuka peta area di tab Peta"
      style={[
        styles.card,
        {
          backgroundColor: isDark ? palette.cardSurfaceTop : glass.bg,
          borderColor: isDark ? palette.cardBorder : glass.border,
          opacity: isFull ? 0.58 : 1,
        },
        Shadows.card,
      ]}
    >
      {/* Solid subtle gradient in dark mode; lightweight faux-glass sheen in light mode */}
      <LinearGradient
        pointerEvents="none"
        colors={
          isDark
            ? [palette.cardSurfaceTop, palette.cardSurfaceBottom]
            : [...glass.sheen]
        }
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: isDark ? 1 : 0.7 }}
        style={StyleSheet.absoluteFill}
      />
      <View
        pointerEvents="none"
        style={[
          styles.specularRim,
          {
            backgroundColor: isDark
              ? palette.cardSpecularRim
              : glass.specular,
          },
        ]}
      />

      <View
        style={[
          styles.iconBox,
          {
            backgroundColor: glass.iconBg,
            borderColor: glass.iconBorder,
          },
        ]}
      >
        <MaterialIcons
          name={area.vehicle === 'motor' ? 'two-wheeler' : 'directions-car'}
          size={20}
          color={palette.primary}
          importantForAccessibility="no"
        />
      </View>

      <View style={styles.middleCol}>
        <Text
          numberOfLines={1}
          style={[styles.title, { color: palette.onSurface }]}
        >
          {titleText}
        </Text>
        <Text
          numberOfLines={1}
          style={[styles.subtitle, { color: palette.onSurfaceVariant }]}
        >
          {area.availableSlots} kosong dari {area.totalSlots}
        </Text>
      </View>

      <View style={styles.rightCol}>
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
            size={12}
            color={statusVisual.text}
            importantForAccessibility="no"
          />
          <Text
            numberOfLines={1}
            style={[styles.statusText, { color: statusVisual.text }]}
          >
            {statusLabel}
          </Text>
        </View>

        <View
          style={[
            styles.linkPill,
            {
              backgroundColor: glass.pillBg,
              borderColor: glass.pillBorder,
            },
          ]}
        >
          <Text style={[styles.linkText, { color: glass.pillText }]}>
            Lihat peta
          </Text>
          <MaterialIcons
            name="chevron-right"
            size={14}
            color={glass.pillText}
            importantForAccessibility="no"
          />
        </View>
      </View>
    </MotionPressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    minHeight: TouchTarget.min + 24,
    borderRadius: Radius.xl,
    borderWidth: 1,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md + 2,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    overflow: 'hidden',
    position: 'relative',
  },
  specularRim: {
    position: 'absolute',
    top: 0,
    left: 16,
    right: 16,
    height: 1,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: Radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  middleCol: {
    flex: 1,
    minWidth: 0,
    gap: 3,
  },
  title: {
    fontSize: 15,
    fontFamily: FontFamily.bold,
  },
  subtitle: {
    fontSize: 12.5,
    fontFamily: FontFamily.medium,
    fontVariant: ['tabular-nums'],
  },
  rightCol: {
    alignItems: 'flex-end',
    justifyContent: 'center',
    gap: 6,
    flexShrink: 0,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  statusText: {
    fontSize: 11,
    fontFamily: FontFamily.bold,
  },
  linkPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  linkText: {
    fontSize: 11.5,
    fontFamily: FontFamily.bold,
  },
});
