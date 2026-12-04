import { MaterialIcons } from '@expo/vector-icons';
import React from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { AppModal } from './AppModal';
import { useReducedMotion } from 'react-native-reanimated';
import {
  FontFamily,
  Radius,
  Spacing,
  TouchTarget,
} from '../constants/theme';
import { useApp } from '../context/AppContext';
import { VehicleFilter } from '../types/parking';
import { LiquidGlassSurface } from './LiquidGlassSurface';

interface DefaultVehicleModalProps {
  visible: boolean;
  currentValue: VehicleFilter;
  allowSkip?: boolean;
  onSelect: (vehicle: VehicleFilter) => void;
  onSkip: () => void;
  onClose?: () => void;
}

const VEHICLE_OPTIONS: {
  id: VehicleFilter;
  label: string;
  desc: string;
  icon: keyof typeof MaterialIcons.glyphMap;
}[] = [
  {
    id: 'motor',
    label: 'Motor',
    desc: 'Utamakan area parkir sepeda motor',
    icon: 'two-wheeler',
  },
  {
    id: 'mobil',
    label: 'Mobil',
    desc: 'Utamakan area parkir mobil',
    icon: 'directions-car',
  },
  {
    id: 'all',
    label: 'Lihat semua',
    desc: 'Tampilkan area motor dan mobil',
    icon: 'apps',
  },
];

export function DefaultVehicleModal({
  visible,
  currentValue,
  allowSkip = false,
  onSelect,
  onSkip,
  onClose,
}: DefaultVehicleModalProps) {
  const { palette } = useApp();
  const reducedMotion = useReducedMotion();

  return (
    <AppModal
      visible={visible}
      transparent
      animationType={reducedMotion ? 'none' : 'fade'}
      onRequestClose={allowSkip ? onSkip : onClose ?? onSkip}
    >
      <View style={styles.backdrop}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={allowSkip ? onSkip : onClose ?? onSkip}
          accessibilityRole="button"
          accessibilityLabel="Tutup pilihan kendaraan default"
        />

        <LiquidGlassSurface
          elevated
          showSpecularRim
          variant="card"
          borderRadius={Radius.xl}
          style={[styles.card, { borderColor: palette.glassBorder }]}
        >
          <View style={styles.header}>
            <Text style={[styles.title, { color: palette.onSurface }]}>
              Biasanya kamu parkir pakai apa?
            </Text>
            <Text style={[styles.subtitle, { color: palette.onSurfaceVariant }]}>
              Pilihan ini jadi filter awal di Beranda dan bisa diubah kapan saja.
            </Text>
          </View>

          <View style={styles.optionList}>
            {VEHICLE_OPTIONS.map((opt) => {
              const selected = currentValue === opt.id;
              return (
                <Pressable
                  key={opt.id}
                  onPress={() => onSelect(opt.id)}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: selected }}
                  accessibilityLabel={`${opt.label}. ${opt.desc}`}
                  style={({ pressed }) => [
                    styles.optionRow,
                    {
                      backgroundColor: selected
                        ? palette.primarySoft
                        : palette.surface,
                      borderColor: selected
                        ? palette.primary
                        : palette.outlineVariant,
                      opacity: pressed ? 0.85 : 1,
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.iconWrap,
                      {
                        backgroundColor: selected
                          ? palette.primary
                          : palette.surfaceContainerHighest,
                      },
                    ]}
                  >
                    <MaterialIcons
                      name={opt.icon}
                      size={20}
                      color={selected ? palette.onPrimary : palette.onSurfaceVariant}
                      importantForAccessibility="no"
                    />
                  </View>

                  <View style={styles.optionText}>
                    <Text
                      style={[
                        styles.optionLabel,
                        {
                          color: selected ? palette.primary : palette.onSurface,
                        },
                      ]}
                    >
                      {opt.label}
                    </Text>
                    <Text
                      style={[
                        styles.optionDesc,
                        { color: palette.onSurfaceVariant },
                      ]}
                    >
                      {opt.desc}
                    </Text>
                  </View>

                  {selected ? (
                    <MaterialIcons
                      name="check-circle"
                      size={20}
                      color={palette.primary}
                      importantForAccessibility="no"
                    />
                  ) : null}
                </Pressable>
              );
            })}
          </View>

          {allowSkip ? (
            <Pressable
              onPress={onSkip}
              accessibilityRole="button"
              accessibilityLabel="Lewati dan tampilkan semua kendaraan"
              style={({ pressed }) => [
                styles.skipBtn,
                { opacity: pressed ? 0.7 : 1 },
              ]}
            >
              <Text
                style={[styles.skipText, { color: palette.onSurfaceVariant }]}
              >
                Lewati
              </Text>
            </Pressable>
          ) : null}
        </LiquidGlassSurface>
      </View>
    </AppModal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    padding: Spacing.pageMargin,
    backgroundColor: 'rgba(15, 23, 42, 0.36)',
  },
  card: {
    padding: Spacing.lg,
    gap: Spacing.md,
    borderWidth: 1,
  },
  header: {
    gap: 4,
  },
  title: {
    fontSize: 18,
    fontFamily: FontFamily.extraBold,
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 13,
    fontFamily: FontFamily.regular,
    lineHeight: 18,
  },
  optionList: {
    gap: Spacing.sm,
  },
  optionRow: {
    minHeight: TouchTarget.min + 4,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.lg,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionText: {
    flex: 1,
    gap: 2,
  },
  optionLabel: {
    fontSize: 14,
    fontFamily: FontFamily.bold,
  },
  optionDesc: {
    fontSize: 12,
    fontFamily: FontFamily.regular,
  },
  skipBtn: {
    minHeight: TouchTarget.min - 4,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radius.md,
  },
  skipText: {
    fontSize: 13,
    fontFamily: FontFamily.semiBold,
  },
});
