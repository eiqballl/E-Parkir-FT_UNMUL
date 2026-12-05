import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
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

const MAP_MODES = ['2d', '3d'] as const;

const MODE_SEGMENT_SPRING = {
  damping: 28,
  stiffness: 280,
  mass: 1,
  overshootClamping: true,
} as const;

const AREA_DISPLAY_ORDER = [
  'masjaya-motor',
  'masjaya-mobil',
  'gedung-c-motor',
  'gedung-c-mobil',
  'gedung-d-motor',
  'gedung-d-mobil',
] as const;

export default function PetaScreen() {
  const {
    areas,
    mapMode,
    setMapMode,
    palette,
    defaultVehicle,
    selectedMapAreaId: selectedAreaId,
    setSelectedMapAreaId: setSelectedAreaId,
  } = useApp();
  const router = useRouter();
  const reducedMotion = Boolean(useReducedMotion());
  const [angle, setAngle] = useState(-16);
  const [scale, setScale] = useState(1);
  const [toggleWidth, setToggleWidth] = useState(0);
  const modePillX = useSharedValue(0);

  const activeModeIndex = mapMode === '3d' ? 1 : 0;
  const modeSegmentWidth =
    toggleWidth > 8 ? (toggleWidth - 8) / MAP_MODES.length : 0;

  useEffect(() => {
    if (modeSegmentWidth <= 0) return;
    const targetX = activeModeIndex * modeSegmentWidth;
    if (reducedMotion) {
      modePillX.value = targetX;
      return;
    }
    modePillX.value = withSpring(targetX, MODE_SEGMENT_SPRING);
  }, [activeModeIndex, modeSegmentWidth, reducedMotion, modePillX]);

  const modePillAnimStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: modePillX.value }],
  }));

  const orderedAreas = useMemo(() => {
    const orderMap = new Map<string, number>(
      AREA_DISPLAY_ORDER.map((id, idx) => [id, idx])
    );
    return [...areas].sort((a, b) => {
      const idxA = orderMap.get(a.id) ?? Number.MAX_SAFE_INTEGER;
      const idxB = orderMap.get(b.id) ?? Number.MAX_SAFE_INTEGER;
      return idxA - idxB;
    });
  }, [areas]);

  const filteredAreas = useMemo(() => {
    const matching = orderedAreas.filter(
      (area) => defaultVehicle === 'all' || area.vehicle === defaultVehicle
    );
    return matching.length > 0 ? matching : orderedAreas;
  }, [orderedAreas, defaultVehicle]);

  useEffect(() => {
    if (
      filteredAreas.length > 0 &&
      !filteredAreas.some((a) => a.id === selectedAreaId)
    ) {
      setSelectedAreaId(filteredAreas[0].id);
    }
  }, [filteredAreas, selectedAreaId]);

  const foundIndex = filteredAreas.findIndex((a) => a.id === selectedAreaId);
  const currentIndex = foundIndex >= 0 ? foundIndex : 0;
  const selectedArea = filteredAreas[currentIndex] ?? filteredAreas[0];
  const prevArea =
    filteredAreas[
      (currentIndex - 1 + filteredAreas.length) % filteredAreas.length
    ];
  const nextArea = filteredAreas[(currentIndex + 1) % filteredAreas.length];
  const selectedVisual = getStatusVisual(selectedArea.status, palette);

  const cardOpacity = useSharedValue(1);
  useEffect(() => {
    if (reducedMotion) {
      cardOpacity.value = 1;
      return;
    }
    cardOpacity.value = 0.65;
    cardOpacity.value = withTiming(1, {
      duration: 180,
      easing: Easing.out(Easing.cubic),
    });
  }, [selectedArea.id, reducedMotion, cardOpacity]);

  const cardContentAnimStyle = useAnimatedStyle(() => ({
    opacity: cardOpacity.value,
  }));

  const hasTotalSlots =
    typeof selectedArea.totalSlots === 'number' && selectedArea.totalSlots > 0;
  const slotAccessibilityLabel = hasTotalSlots
    ? `${selectedArea.availableSlots} dari ${selectedArea.totalSlots} slot kosong, status ${selectedArea.status}`
    : `${selectedArea.availableSlots} slot kosong, status ${selectedArea.status}`;

  const masjayaAreas = filteredAreas.filter((a) => a.buildingId === 'masjaya');
  const gedungCAreas = filteredAreas.filter((a) => a.buildingId === 'gedung-c');
  const gedungDAreas = filteredAreas.filter((a) => a.buildingId === 'gedung-d');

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
            <View
              style={styles.toggleInner}
              onLayout={(e) => {
                const w = Math.round(e.nativeEvent.layout.width);
                if (w > 0 && w !== toggleWidth) setToggleWidth(w);
              }}
            >
              {modeSegmentWidth > 0 ? (
                <Animated.View
                  pointerEvents="none"
                  style={[
                    styles.toggleSlidingPill,
                    {
                      width: modeSegmentWidth,
                      backgroundColor: palette.primary,
                    },
                    modePillAnimStyle,
                  ]}
                />
              ) : null}

              {MAP_MODES.map((item) => {
                const active = mapMode === item;
                return (
                  <Pressable
                    key={item}
                    onPress={() => setMapMode(item)}
                    accessibilityRole="tab"
                    accessibilityState={{ selected: active }}
                    accessibilityLabel={`Mode Peta ${item.toUpperCase()}`}
                    style={styles.toggleBtn}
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
            </View>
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
              areas={filteredAreas}
              selectedAreaId={selectedArea.id}
              onSelectArea={setSelectedAreaId}
              vehicleFilter={defaultVehicle}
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
        <LiquidGlassSurface
          elevated
          variant="card"
          showSpecularRim
          borderRadius={Radius.xl}
          style={[
            styles.sheetCard,
            {
              borderColor: palette.glassBorder,
              borderWidth: 1,
            },
          ]}
        >
          <View style={styles.sheetHeaderRow}>
            <Pressable
              onPress={() => setSelectedAreaId(prevArea.id)}
              accessibilityRole="button"
              accessibilityLabel={`Area sebelumnya: ${prevArea.name}, ${prevArea.vehicleLabel}`}
              style={({ pressed }) => [
                styles.navCircleBtn,
                {
                  backgroundColor: palette.surfaceContainerLow,
                  borderColor: palette.outlineVariant,
                  opacity: pressed ? 0.75 : 1,
                },
              ]}
            >
              <MaterialIcons
                name="chevron-left"
                size={IconSize.lg}
                color={palette.onSurface}
                importantForAccessibility="no"
              />
            </Pressable>

            <Animated.View style={[styles.sheetTitleWrap, cardContentAnimStyle]}>
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.8}
                style={[styles.sheetTitle, { color: palette.onSurface }]}
              >
                {selectedArea.name}
              </Text>
            </Animated.View>

            <Pressable
              onPress={() => setSelectedAreaId(nextArea.id)}
              accessibilityRole="button"
              accessibilityLabel={`Area berikutnya: ${nextArea.name}, ${nextArea.vehicleLabel}`}
              style={({ pressed }) => [
                styles.navCircleBtn,
                {
                  backgroundColor: palette.surfaceContainerLow,
                  borderColor: palette.outlineVariant,
                  opacity: pressed ? 0.75 : 1,
                },
              ]}
            >
              <MaterialIcons
                name="chevron-right"
                size={IconSize.lg}
                color={palette.onSurface}
                importantForAccessibility="no"
              />
            </Pressable>
          </View>

          <Animated.View
            accessible
            accessibilityLabel={slotAccessibilityLabel}
            style={[styles.slotSummaryGroup, cardContentAnimStyle]}
          >
            <View style={styles.slotCountRow}>
              <Text
                style={[styles.slotAvailableNum, { color: selectedVisual.text }]}
              >
                {selectedArea.availableSlots}
              </Text>
              {hasTotalSlots ? (
                <Text
                  style={[
                    styles.slotTotalNum,
                    { color: palette.onSurfaceVariant },
                  ]}
                >
                  {' '}
                  / {selectedArea.totalSlots}
                </Text>
              ) : null}
            </View>
            <Text
              style={[styles.slotSubLabel, { color: palette.onSurfaceVariant }]}
            >
              slot kosong
            </Text>
          </Animated.View>

          <Animated.View style={[styles.chipsRow, cardContentAnimStyle]}>
            <View
              style={[
                styles.infoChip,
                {
                  backgroundColor: palette.primarySoft,
                  borderColor: palette.outlineVariant,
                },
              ]}
            >
              <MaterialIcons
                name={
                  selectedArea.vehicle === 'motor'
                    ? 'two-wheeler'
                    : 'directions-car'
                }
                size={14}
                color={palette.primary}
                importantForAccessibility="no"
              />
              <Text style={[styles.infoChipText, { color: palette.primary }]}>
                {selectedArea.vehicleLabel}
              </Text>
            </View>

            <View
              style={[
                styles.infoChip,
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
                style={[styles.infoChipText, { color: selectedVisual.text }]}
              >
                {selectedArea.status}
              </Text>
            </View>
          </Animated.View>

          <View
            style={styles.dotsRow}
            accessibilityLabel={`Area ${currentIndex + 1} dari ${filteredAreas.length}`}
          >
            {filteredAreas.map((area) => {
              const isActive = area.id === selectedArea.id;
              return (
                <Pressable
                  key={area.id}
                  onPress={() => setSelectedAreaId(area.id)}
                  hitSlop={8}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isActive }}
                  accessibilityLabel={`Pilih ${area.name}, ${area.vehicleLabel}`}
                  style={[
                    styles.dot,
                    {
                      backgroundColor: isActive
                        ? palette.primary
                        : palette.outlineVariant,
                      width: isActive ? 18 : 7,
                    },
                  ]}
                />
              );
            })}
          </View>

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
              <Text style={[styles.ctaText, { color: palette.onCta }]}>
                Lihat Slot Blok
              </Text>
              <MaterialIcons
                name="arrow-forward"
                size={18}
                color={palette.onCta}
                importantForAccessibility="no"
              />
            </GlossySurface>
          </MotionPressable>
        </LiquidGlassSurface>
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
    overflow: 'hidden',
  },
  toggleInner: {
    flexDirection: 'row',
    padding: 4,
    position: 'relative',
  },
  toggleSlidingPill: {
    position: 'absolute',
    top: 4,
    bottom: 4,
    left: 4,
    borderRadius: Radius.full,
  },
  toggleBtn: {
    minWidth: 50,
    minHeight: 36,
    paddingHorizontal: 14,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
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
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  sheetHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: TouchTarget.min - 4,
    gap: Spacing.sm,
  },
  navCircleBtn: {
    minWidth: 44,
    minHeight: 44,
    borderRadius: Radius.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetTitleWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetTitle: {
    fontSize: 16,
    fontFamily: FontFamily.semiBold,
    textAlign: 'center',
  },
  slotSummaryGroup: {
    alignItems: 'center',
    gap: 2,
  },
  slotCountRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'center',
  },
  slotAvailableNum: {
    fontSize: 32,
    lineHeight: 36,
    fontFamily: FontFamily.extraBold,
    fontVariant: ['tabular-nums'],
  },
  slotTotalNum: {
    fontSize: 15,
    fontFamily: FontFamily.medium,
    fontVariant: ['tabular-nums'],
  },
  slotSubLabel: {
    fontSize: 12,
    fontFamily: FontFamily.medium,
  },
  chipsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
  },
  infoChip: {
    height: 30,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingHorizontal: Spacing.md,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  infoChipText: {
    fontSize: 12,
    fontFamily: FontFamily.bold,
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  dot: {
    height: 7,
    borderRadius: Radius.full,
  },
  ctaButton: {
    minHeight: TouchTarget.min + 4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  ctaText: { fontSize: 14, fontFamily: FontFamily.bold },
});
