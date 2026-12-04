import { MaterialIcons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GlossyHeader } from '../../components/GlossyHeader';
import { GlossySurface } from '../../components/GlossySurface';
import { GlassBackButton } from '../../components/GlassBackButton';
import { LotMap } from '../../components/LotMap';
import { MotionPressable } from '../../components/MotionPressable';
import { ShimmerBlock } from '../../components/ShimmerPlaceholder';
import { SlotGrid } from '../../components/SlotGrid';
import { StateBanner } from '../../components/StateBanner';
import {
  FontFamily,
  Radius,
  Shadows,
  Spacing,
} from '../../constants/theme';
import { useApp } from '../../context/AppContext';
import { getLotLayout, resolveLayoutSlots } from '../../data/lotLayouts';
import { getStatusVisual } from '../../data/parkingData';
import { eparkirApi } from '../../services/api';
import { BlockSlot, ParkingArea } from '../../types/parking';

export default function DetailAreaScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { areas, palette, setSelectedTrendAreaId } = useApp();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [slotSelection, setSlotSelection] = useState<{
    areaId: string;
    slot: BlockSlot;
  } | null>(null);
  const [detailArea, setDetailArea] = useState<ParkingArea | null>(null);
  const [fetchedForId, setFetchedForId] = useState<string | null>(null);
  const [onlyAvailableForId, setOnlyAvailableForId] = useState<string | null>(
    null
  );

  const fallbackArea = areas.find((a) => a.id === id) ?? areas[2] ?? areas[0];
  const selectedSlot =
    slotSelection?.areaId === fallbackArea.id ? slotSelection.slot : null;
  const onlyAvailable = onlyAvailableForId === fallbackArea.id;
  const setSelectedSlot = (slot: BlockSlot) =>
    setSlotSelection({ areaId: fallbackArea.id, slot });
  const area =
    detailArea && detailArea.id === fallbackArea.id ? detailArea : fallbackArea;
  const loadingDetail = fetchedForId !== fallbackArea.id;

  useEffect(() => {
    let active = true;
    eparkirApi
      .fetchAreaDetail(fallbackArea.id)
      .then((res) => {
        if (active) setDetailArea(res);
      })
      .catch(() => {
        // Fallback to context area when offline
      })
      .finally(() => {
        if (active) setFetchedForId(fallbackArea.id);
      });
    return () => {
      active = false;
    };
  }, [fallbackArea.id]);

  const statusVisual = getStatusVisual(area.status, palette);
  const allSlots = area.slots ?? [];
  const lotLayout = getLotLayout(area.id);
  const resolvedLotSlots = lotLayout
    ? resolveLayoutSlots(lotLayout, allSlots)
    : null;
  const totalSlotsCount = resolvedLotSlots
    ? resolvedLotSlots.length
    : area.totalSlots;
  const availableSlotsCount = resolvedLotSlots
    ? resolvedLotSlots.filter((item) => !item.slot.occupied).length
    : area.availableSlots;
  const occupiedCount = Math.max(0, totalSlotsCount - availableSlotsCount);
  const displayedSlots = onlyAvailable
    ? allSlots.filter((s) => !s.occupied)
    : allSlots;

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      style={[styles.container, { backgroundColor: palette.background }]}
      contentContainerStyle={[
        styles.content,
        { paddingBottom: Math.max(insets.bottom + 28, 40) },
      ]}
    >
      {/* Clean Top Bar (Reference 1 style) */}
      <GlossyHeader>
        <View style={styles.topNav}>
          <GlassBackButton fallbackHref="/" label="Kembali ke Beranda" />

          <View style={styles.topTitleWrap}>
            <Text
              numberOfLines={1}
              style={[styles.topTitle, { color: palette.onBackground }]}
            >
              {area.name}
            </Text>
            <Text
              numberOfLines={1}
              style={[styles.topSub, { color: palette.onSurfaceVariant }]}
            >
              {area.blockLabel}
            </Text>
          </View>

          <View
            style={[
              styles.statusBadge,
              {
                backgroundColor: statusVisual.bg,
                borderColor: statusVisual.border,
              },
            ]}
          >
            <MaterialIcons
              name={statusVisual.icon}
              size={14}
              color={statusVisual.text}
              importantForAccessibility="no"
            />
            <Text style={[styles.statusText, { color: statusVisual.text }]}>
              {area.status}
            </Text>
          </View>
        </View>
      </GlossyHeader>

      <View style={styles.main}>
        {/* Crisp Metric Trio Card */}
        <View
          style={[
            styles.metricCard,
            {
              backgroundColor: palette.surface,
              borderColor: palette.outlineVariant,
            },
            Shadows.card,
          ]}
        >
          <View style={styles.metricCol}>
            <Text
              style={[styles.metricValue, { color: palette.status.available.accent }]}
            >
              {availableSlotsCount}
            </Text>
            <Text
              style={[styles.metricLabel, { color: palette.onSurfaceVariant }]}
            >
              Kosong
            </Text>
          </View>
          <View
            style={[
              styles.metricCol,
              styles.metricMiddle,
              { borderColor: palette.outlineVariant },
            ]}
          >
            <Text style={[styles.metricValue, { color: palette.onSurface }]}>
              {occupiedCount}
            </Text>
            <Text
              style={[styles.metricLabel, { color: palette.onSurfaceVariant }]}
            >
              Terisi
            </Text>
          </View>
          <View style={styles.metricCol}>
            <Text style={[styles.metricValue, { color: palette.onSurface }]}>
              {totalSlotsCount}
            </Text>
            <Text
              style={[styles.metricLabel, { color: palette.onSurfaceVariant }]}
            >
              Total Slot
            </Text>
          </View>
        </View>

        {loadingDetail && (
          <View style={{ gap: 8 }}>
            <ShimmerBlock height={44} borderRadius={Radius.md} />
          </View>
        )}

        {/* Legend + Filter */}
        <View
          style={[
            styles.legendCard,
            {
              backgroundColor: palette.surface,
              borderColor: palette.outlineVariant,
            },
            Shadows.card,
          ]}
        >
          <View style={styles.legendLeft}>
            <View style={styles.legendItem}>
              <View
                style={[
                  styles.legendBox,
                  {
                    backgroundColor: palette.status.available.bg,
                    borderColor: palette.status.available.border,
                  },
                ]}
              >
                <MaterialIcons
                  name="check"
                  size={12}
                  color={palette.status.available.text}
                  importantForAccessibility="no"
                />
              </View>
              <Text style={[styles.legendText, { color: palette.onSurface }]}>
                Kosong
              </Text>
            </View>
            <View style={styles.legendItem}>
              <View
                style={[
                  styles.legendBox,
                  {
                    backgroundColor: lotLayout
                      ? palette.status.full.bg
                      : palette.surfaceContainerHighest,
                    borderColor: lotLayout
                      ? palette.status.full.border
                      : palette.outlineVariant,
                  },
                ]}
              >
                <MaterialIcons
                  name="close"
                  size={12}
                  color={
                    lotLayout
                      ? palette.status.full.text
                      : palette.onSurfaceVariant
                  }
                  importantForAccessibility="no"
                />
              </View>
              <Text
                style={[
                  styles.legendText,
                  {
                    color: lotLayout
                      ? palette.onSurface
                      : palette.onSurfaceVariant,
                  },
                ]}
              >
                Terisi
              </Text>
            </View>
          </View>

          <Pressable
            onPress={() =>
              setOnlyAvailableForId((prev) =>
                prev === fallbackArea.id ? null : fallbackArea.id
              )
            }
            accessibilityRole="switch"
            accessibilityState={{ checked: onlyAvailable }}
            accessibilityLabel="Tampilkan hanya slot kosong"
            style={[
              styles.onlyFreeBtn,
              {
                backgroundColor: onlyAvailable
                  ? palette.primary
                  : palette.surfaceContainerHighest,
              },
            ]}
          >
            <Text
              style={[
                styles.onlyFreeText,
                {
                  color: onlyAvailable ? '#FFFFFF' : palette.onSurfaceVariant,
                },
              ]}
            >
              {onlyAvailable ? 'Semua Slot' : 'Hanya Kosong'}
            </Text>
          </Pressable>
        </View>

        {/* Block Map */}
        <View
          style={[
            styles.blockCard,
            {
              backgroundColor: palette.surface,
              borderColor: palette.outlineVariant,
            },
            Shadows.card,
          ]}
        >
          <View style={styles.blockHeader}>
            <View>
              <Text style={[styles.blockTitle, { color: palette.onSurface }]}>
                Peta Blok Slot
              </Text>
              <Text
                style={[styles.blockSub, { color: palette.onSurfaceVariant }]}
              >
                Blok A–D
              </Text>
            </View>
            <Text style={[styles.selectedBadge, { color: palette.primary }]}>
              {selectedSlot
                ? `${selectedSlot.code} · ${
                    selectedSlot.occupied ? 'Terisi' : 'Kosong'
                  }`
                : 'Ketuk blok'}
            </Text>
          </View>

          <View
            style={[
              styles.entryBanner,
              { backgroundColor: palette.surfaceContainerLow },
            ]}
          >
            <MaterialIcons
              name="south"
              size={16}
              color={palette.onSurfaceVariant}
              importantForAccessibility="no"
            />
            <Text
              style={[styles.entryText, { color: palette.onSurfaceVariant }]}
            >
              {area.entryLabel}
            </Text>
          </View>

          {lotLayout ? (
            <LotMap
              layout={lotLayout}
              slots={allSlots}
              selectedCode={selectedSlot?.code ?? null}
              onlyAvailable={onlyAvailable}
              onSelectSlot={setSelectedSlot}
            />
          ) : displayedSlots.length === 0 ? (
            <StateBanner
              type="empty"
              title="Tidak ada slot kosong di zona ini"
              description="Seluruh slot pada blok ini sedang terisi."
              actionLabel="Tampilkan Semua Blok"
              onAction={() => setOnlyAvailableForId(null)}
            />
          ) : (
            <SlotGrid
              slots={displayedSlots}
              selectedCode={selectedSlot?.code ?? null}
              onSelectSlot={setSelectedSlot}
            />
          )}

          {selectedSlot ? (
            <View
              accessible
              accessibilityLiveRegion="polite"
              style={[
                styles.selectedInfoBox,
                {
                  backgroundColor: selectedSlot.occupied
                    ? palette.surfaceContainerHighest
                    : palette.status.available.bg,
                  borderColor: selectedSlot.occupied
                    ? palette.outlineVariant
                    : palette.status.available.border,
                },
              ]}
            >
              <MaterialIcons
                name={selectedSlot.occupied ? 'cancel' : 'check-circle'}
                size={18}
                color={
                  selectedSlot.occupied
                    ? palette.onSurfaceVariant
                    : palette.status.available.text
                }
                importantForAccessibility="no"
              />
              <Text
                style={[
                  styles.selectedInfoText,
                  {
                    color: selectedSlot.occupied
                      ? palette.onSurface
                      : palette.status.available.text,
                  },
                ]}
              >
                Blok {selectedSlot.code}:{' '}
                {selectedSlot.occupied
                  ? 'Saat ini terisi kendaraan.'
                  : 'Kosong dan siap ditempati.'}
              </Text>
            </View>
          ) : null}
        </View>

        <MotionPressable
          onPress={() => {
            setSelectedTrendAreaId(area.id);
            router.navigate('/tren');
          }}
          accessibilityRole="button"
          accessibilityLabel="Lihat tren keramaian area ini"
        >
          <GlossySurface radius={Radius.full} style={styles.ctaButton}>
            <MaterialIcons
              name="bar-chart"
              size={20}
              color="#FFFFFF"
              importantForAccessibility="no"
            />
            <Text style={styles.ctaText}>Lihat Tren Jam Sibuk</Text>
          </GlossySurface>
        </MotionPressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingBottom: 40 },
  topNav: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  topTitleWrap: {
    flex: 1,
    gap: 1,
  },
  topTitle: {
    fontSize: 18,
    fontFamily: FontFamily.bold,
    letterSpacing: -0.3,
  },
  topSub: {
    fontSize: 12,
    fontFamily: FontFamily.medium,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  statusText: {
    fontSize: 11,
    fontFamily: FontFamily.bold,
  },
  main: {
    paddingHorizontal: Spacing.pageMargin,
    paddingTop: Spacing.sm,
    gap: Spacing.md,
  },
  metricCard: {
    flexDirection: 'row',
    borderRadius: Radius.xl,
    borderWidth: 1,
    padding: Spacing.lg,
  },
  metricCol: { flex: 1, alignItems: 'center', gap: 2 },
  metricMiddle: { borderLeftWidth: 1, borderRightWidth: 1 },
  metricValue: {
    fontSize: 26,
    fontFamily: FontFamily.extraBold,
    fontVariant: ['tabular-nums'],
    letterSpacing: -0.5,
  },
  metricLabel: {
    fontSize: 12,
    fontFamily: FontFamily.semiBold,
  },
  legendCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: Radius.xl,
    borderWidth: 1,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm + 2,
    gap: Spacing.sm,
  },
  legendLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendBox: {
    width: 18,
    height: 18,
    borderRadius: 5,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  legendText: { fontSize: 12, fontFamily: FontFamily.semiBold },
  onlyFreeBtn: {
    minHeight: 36,
    paddingHorizontal: 12,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  onlyFreeText: { fontSize: 12, fontFamily: FontFamily.bold },
  blockCard: {
    borderRadius: Radius.xl,
    borderWidth: 1,
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  blockHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  blockTitle: { fontSize: 16, fontFamily: FontFamily.bold },
  blockSub: { fontSize: 12, fontFamily: FontFamily.medium, marginTop: 2 },
  selectedBadge: { fontSize: 12, fontFamily: FontFamily.bold },
  entryBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 7,
    borderRadius: Radius.sm,
  },
  entryText: { fontSize: 12, fontFamily: FontFamily.semiBold },
  selectedInfoBox: {
    borderRadius: Radius.md,
    borderWidth: 1,
    padding: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  selectedInfoText: { fontSize: 13, fontFamily: FontFamily.semiBold, flex: 1 },
  ctaButton: {
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  ctaText: { color: '#FFFFFF', fontSize: 15, fontFamily: FontFamily.bold },
});
