import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { CampusMap2D } from '../../components/CampusMap2D';
import { GlossyHeader } from '../../components/GlossyHeader';
import { GlossySurface } from '../../components/GlossySurface';
import { LiquidGlassSurface } from '../../components/LiquidGlassSurface';
import { MotionPressable } from '../../components/MotionPressable';
import {
  FontFamily,
  IconSize,
  Radius,
  Shadows,
  Spacing,
  TouchTarget,
} from '../../constants/theme';
import { useApp } from '../../context/AppContext';
import { getStatusVisual } from '../../data/parkingData';
import { ParkingArea } from '../../types/parking';

export default function PetaScreen() {
  const { areas, mapMode, setMapMode, palette } = useApp();
  const router = useRouter();
  const [selectedAreaId, setSelectedAreaId] = useState('gedung-c-motor');
  const [angle, setAngle] = useState(-16);
  const [scale, setScale] = useState(1);

  const selectedArea =
    areas.find((a) => a.id === selectedAreaId) ?? areas[2] ?? areas[0];
  const selectedVisual = getStatusVisual(selectedArea.status, palette);

  const masjayaAreas = areas.filter((a) => a.buildingId === 'masjaya');
  const gedungCAreas = areas.filter((a) => a.buildingId === 'gedung-c');
  const gedungDAreas = areas.filter((a) => a.buildingId === 'gedung-d');
  const buildingAreas = areas.filter(
    (a) => a.buildingId === selectedArea.buildingId
  );

  const render3DPad = (area: ParkingArea) => {
    const visual = getStatusVisual(area.status, palette);
    const isSelected = area.id === selectedArea.id;
    return (
      <Pressable
        key={area.id}
        onPress={() => setSelectedAreaId(area.id)}
        accessibilityRole="button"
        accessibilityState={{ selected: isSelected }}
        accessibilityLabel={`${area.name} ${area.vehicleLabel}, ${area.availableSlots} kosong, ${area.status}`}
        style={({ pressed }) => [
          styles.pad3D,
          {
            backgroundColor: visual.accent,
            borderColor: isSelected ? '#FFFFFF' : 'rgba(255,255,255,0.35)',
            borderWidth: isSelected ? 2 : 1,
            opacity: pressed ? 0.85 : 1,
          },
        ]}
      >
        <View style={styles.pad3DRow}>
          <MaterialIcons
            name={area.vehicle === 'motor' ? 'two-wheeler' : 'directions-car'}
            size={13}
            color="#FFFFFF"
            importantForAccessibility="no"
          />
          <Text style={styles.pad3DText}>
            {area.vehicleLabel}: {area.availableSlots}
          </Text>
        </View>
      </Pressable>
    );
  };

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      style={[styles.container, { backgroundColor: palette.background }]}
      contentContainerStyle={styles.content}
    >
      <GlossyHeader>
        <View style={styles.headerRow}>
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={[styles.headerLabel, { color: palette.onSurfaceVariant }]}>
              Fakultas Teknik Unmul
            </Text>
            <Text style={[styles.headerTitle, { color: palette.onBackground }]}>
              {mapMode === '2d' ? 'Peta Area Parkir' : 'Peta 3D Kampus'}
            </Text>
          </View>

          <LiquidGlassSurface
            elevated
            isInteractive
            showSpecularRim
            borderRadius={Radius.full}
            style={styles.toggleWrap}
          >
            {(['2d', '3d'] as const).map((item) => {
              const active = mapMode === item;
              return (
                <Pressable
                  key={item}
                  onPress={() => setMapMode(item)}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: active }}
                  accessibilityLabel={`Mode Peta ${item.toUpperCase()}`}
                  style={[
                    styles.toggleBtn,
                    active && { backgroundColor: palette.primary },
                  ]}
                >
                  <Text
                    style={[
                      styles.toggleText,
                      { color: active ? '#FFFFFF' : palette.onSurfaceVariant },
                    ]}
                  >
                    {item.toUpperCase()}
                  </Text>
                </Pressable>
              );
            })}
          </LiquidGlassSurface>
        </View>
      </GlossyHeader>

      <View style={styles.main}>
        <View
          style={[
            styles.mapCard,
            {
              backgroundColor: palette.surface,
              borderColor: palette.outlineVariant,
            },
            Shadows.card,
          ]}
        >
          {mapMode === '2d' ? (
            <CampusMap2D
              areas={areas}
              selectedAreaId={selectedArea.id}
              onSelectArea={setSelectedAreaId}
            />
          ) : (
            <>
              <View
                style={[
                  styles.stage3DWrap,
                  {
                    backgroundColor: palette.surfaceContainerLow,
                    borderColor: palette.outlineVariant,
                  },
                ]}
              >
                {/* Floating Liquid Glass 3D Controls Bar */}
                <LiquidGlassSurface
                  elevated
                  isInteractive
                  showSpecularRim
                  borderRadius={Radius.full}
                  style={styles.floating3DBar}
                >
                  <View style={styles.rowCenter}>
                    <Pressable
                      onPress={() => setScale((s) => (s === 1 ? 1.12 : 1))}
                      accessibilityRole="button"
                      accessibilityLabel={
                        scale === 1 ? 'Perbesar model 3D' : 'Perkecil model 3D'
                      }
                      style={[
                        styles.iconCircleBtn,
                        { backgroundColor: palette.primarySoft },
                      ]}
                    >
                      <MaterialIcons
                        name={scale === 1 ? 'zoom-in' : 'zoom-out'}
                        size={IconSize.md}
                        color={palette.primary}
                        importantForAccessibility="no"
                      />
                    </Pressable>
                    <Pressable
                      onPress={() => setAngle((a) => (a + 45) % 360)}
                      accessibilityRole="button"
                      accessibilityLabel="Putar model 3D 45 derajat"
                      style={[
                        styles.iconCircleBtn,
                        { backgroundColor: palette.primarySoft },
                      ]}
                    >
                      <MaterialIcons
                        name="360"
                        size={IconSize.md}
                        color={palette.primary}
                        importantForAccessibility="no"
                      />
                    </Pressable>
                    <Pressable
                      onPress={() => {
                        setAngle(-16);
                        setScale(1);
                      }}
                      accessibilityRole="button"
                      accessibilityLabel="Reset sudut model 3D"
                      style={[
                        styles.iconCircleBtn,
                        { backgroundColor: palette.primarySoft },
                      ]}
                    >
                      <MaterialIcons
                        name="restart-alt"
                        size={IconSize.md}
                        color={palette.primary}
                        importantForAccessibility="no"
                      />
                    </Pressable>
                  </View>

                  <Pressable
                    onPress={() => setMapMode('2d')}
                    accessibilityRole="button"
                    accessibilityLabel="Kembali ke mode Peta 2D"
                    style={[
                      styles.mode2DPill,
                      { backgroundColor: palette.primarySoft },
                    ]}
                  >
                    <Text style={[styles.fallbackLink, { color: palette.primary }]}>
                      Mode 2D
                    </Text>
                  </Pressable>
                </LiquidGlassSurface>

                <View
                  style={[
                    styles.stage3D,
                    {
                      transform: [
                        { perspective: 750 },
                        { rotateX: '32deg' },
                        { rotateZ: `${angle}deg` },
                        { scale },
                      ],
                    },
                  ]}
                >
                  <View style={styles.row3D}>
                    <View
                      style={[
                        styles.block3D,
                        { backgroundColor: '#1E293B' },
                      ]}
                    >
                      <Text style={styles.blockTitle}>Gedung C</Text>
                      <View style={styles.pad3DList}>
                        {gedungCAreas.map(render3DPad)}
                      </View>
                    </View>

                    <View
                      style={[
                        styles.block3D,
                        { backgroundColor: '#1E293B' },
                      ]}
                    >
                      <Text style={styles.blockTitle}>Gedung D</Text>
                      <View style={styles.pad3DList}>
                        {gedungDAreas.map(render3DPad)}
                      </View>
                    </View>
                  </View>

                  <View
                    style={[
                      styles.block3DFull,
                      { backgroundColor: '#1E293B' },
                    ]}
                  >
                    <Text style={styles.blockTitle}>Masjaya</Text>
                    <View style={styles.pad3DRowPair}>
                      {masjayaAreas.map(render3DPad)}
                    </View>
                  </View>
                </View>
              </View>
            </>
          )}
        </View>

        {/* Selected Area Sheet */}
        <View
          style={[
            styles.sheetCard,
            {
              backgroundColor: palette.surface,
              borderColor: palette.outlineVariant,
            },
            Shadows.card,
          ]}
        >
          <View style={styles.sheetTop}>
            <View style={{ flex: 1, gap: 2 }}>
              <Text
                numberOfLines={2}
                style={[styles.sheetTitle, { color: palette.onSurface }]}
              >
                {selectedArea.name} · {selectedArea.vehicleLabel}
              </Text>
              <Text
                style={[styles.sheetSlot, { color: palette.onSurfaceVariant }]}
              >
                {selectedArea.availableSlots} / {selectedArea.totalSlots} slot kosong
              </Text>
            </View>
            <View
              style={[
                styles.sheetBadge,
                {
                  backgroundColor: selectedVisual.bg,
                  borderColor: selectedVisual.border,
                },
              ]}
            >
              <MaterialIcons
                name={selectedVisual.icon}
                size={14}
                color={selectedVisual.text}
                importantForAccessibility="no"
              />
              <Text
                style={[styles.sheetBadgeText, { color: selectedVisual.text }]}
              >
                {selectedArea.status}
              </Text>
            </View>
          </View>

          {buildingAreas.length > 1 && (
            <View
              style={[
                styles.vehicleSwitch,
                {
                  backgroundColor: palette.surfaceContainerHighest,
                  borderColor: palette.outlineVariant,
                },
              ]}
            >
              {buildingAreas.map((b) => {
                const active = b.id === selectedArea.id;
                return (
                  <Pressable
                    key={b.id}
                    onPress={() => setSelectedAreaId(b.id)}
                    accessibilityRole="tab"
                    accessibilityState={{ selected: active }}
                    style={[
                      styles.vehicleBtn,
                      active && { backgroundColor: palette.surface },
                    ]}
                  >
                    <MaterialIcons
                      name={
                        b.vehicle === 'motor' ? 'two-wheeler' : 'directions-car'
                      }
                      size={16}
                      color={
                        active ? palette.primary : palette.onSurfaceVariant
                      }
                      importantForAccessibility="no"
                    />
                    <Text
                      style={[
                        styles.vehicleBtnText,
                        {
                          color: active
                            ? palette.onSurface
                            : palette.onSurfaceVariant,
                        },
                      ]}
                    >
                      {b.vehicleLabel} ({b.availableSlots})
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          )}

          <MotionPressable
            onPress={() =>
              router.push({
                pathname: '/area/[id]',
                params: { id: selectedArea.id },
              })
            }
            accessibilityRole="button"
            accessibilityLabel={`Lihat slot blok ${selectedArea.name} ${selectedArea.vehicleLabel}`}
          >
            <GlossySurface radius={Radius.full} style={styles.ctaButton}>
              <Text style={styles.ctaText}>Lihat Slot Blok</Text>
              <MaterialIcons
                name="arrow-forward"
                size={18}
                color="#FFFFFF"
                importantForAccessibility="no"
              />
            </GlossySurface>
          </MotionPressable>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingBottom: 98 },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  headerLabel: {
    fontSize: 13,
    fontFamily: FontFamily.medium,
  },
  headerTitle: {
    fontSize: 24,
    fontFamily: FontFamily.extraBold,
    letterSpacing: -0.5,
  },
  toggleWrap: {
    flexDirection: 'row',
    padding: 4,
    gap: 4,
  },
  toggleBtn: {
    minWidth: 48,
    minHeight: 36,
    paddingHorizontal: 14,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toggleText: { fontSize: 12, fontFamily: FontFamily.bold },
  main: {
    paddingHorizontal: Spacing.pageMargin,
    paddingTop: Spacing.sm,
    gap: Spacing.md,
  },
  mapCard: {
    borderRadius: Radius.xl,
    borderWidth: 1,
    padding: Spacing.md,
    gap: Spacing.md,
  },
  floating3DBar: {
    position: 'absolute',
    top: 10,
    left: 10,
    right: 10,
    zIndex: 5,
    paddingHorizontal: 8,
    paddingVertical: 6,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  mode2DPill: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: Radius.full,
  },
  rowCenter: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  iconCircleBtn: {
    width: TouchTarget.min - 8,
    height: TouchTarget.min - 8,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stage3DWrap: {
    minHeight: 300,
    borderRadius: Radius.lg,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.md,
    paddingTop: 64,
    position: 'relative',
  },
  stage3D: { width: '100%', maxWidth: 280, gap: Spacing.md },
  row3D: { flexDirection: 'row', gap: Spacing.sm },
  block3D: {
    flex: 1,
    borderRadius: Radius.md,
    padding: Spacing.sm + 2,
    gap: 6,
    elevation: 4,
  },
  block3DFull: {
    borderRadius: Radius.md,
    padding: Spacing.sm + 2,
    gap: 6,
    elevation: 4,
  },
  blockTitle: { color: '#FFFFFF', fontSize: 12, fontFamily: FontFamily.bold },
  pad3DList: { gap: 5 },
  pad3DRowPair: { flexDirection: 'row', gap: 6 },
  pad3D: {
    flex: 1,
    borderRadius: Radius.sm,
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  pad3DRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  pad3DText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontFamily: FontFamily.bold,
    fontVariant: ['tabular-nums'],
  },
  fallbackLink: { fontSize: 12, fontFamily: FontFamily.bold },
  sheetCard: {
    borderRadius: Radius.xl,
    borderWidth: 1,
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  sheetTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  sheetTitle: { fontSize: 16, fontFamily: FontFamily.bold },
  sheetSlot: {
    fontSize: 13,
    fontFamily: FontFamily.semiBold,
    fontVariant: ['tabular-nums'],
  },
  sheetBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  sheetBadgeText: { fontSize: 11, fontFamily: FontFamily.bold },
  vehicleSwitch: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: Radius.full,
    borderWidth: 1,
    gap: 4,
  },
  vehicleBtn: {
    flex: 1,
    minHeight: 38,
    borderRadius: Radius.full,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  vehicleBtnText: { fontSize: 12, fontFamily: FontFamily.bold },
  ctaButton: {
    minHeight: TouchTarget.min + 4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  ctaText: { color: '#FFFFFF', fontSize: 14, fontFamily: FontFamily.bold },
});
