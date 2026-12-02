import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GlossyHeader } from '../../components/GlossyHeader';
import { GlossySurface } from '../../components/GlossySurface';
import { MotionPressable } from '../../components/MotionPressable';
import { StateBanner } from '../../components/StateBanner';
import {
  FontFamily,
  Radius,
  Shadows,
  Spacing,
  TouchTarget,
} from '../../constants/theme';
import { useApp } from '../../context/AppContext';
import {
  AREA_TRENDS,
  DAYS_OF_WEEK,
  computeCrowdLevel,
  getCurrentWitaTimeContext,
} from '../../data/parkingData';
import { eparkirApi } from '../../services/api';
import { AreaTrendProfile, DayCode } from '../../types/parking';

export default function TrenScreen() {
  const {
    areas,
    palette,
    selectedTrendAreaId,
    setSelectedTrendAreaId,
  } = useApp();
  const insets = useSafeAreaInsets();
  const timeCtx = useMemo(() => getCurrentWitaTimeContext(), []);
  const [selectedDay, setSelectedDay] = useState<DayCode>(timeCtx.dayCode);
  const [selectedHourIndex, setSelectedHourIndex] = useState(timeCtx.hourIndex);
  const [pickerVisible, setPickerVisible] = useState(false);
  const [remoteTrend, setRemoteTrend] = useState<AreaTrendProfile | null>(null);
  const [fetchedForId, setFetchedForId] = useState<string | null>(null);
  const [usingFallback, setUsingFallback] = useState(false);

  const selectedArea =
    areas.find((a) => a.id === selectedTrendAreaId) ?? areas[2] ?? areas[0];
  const loadingTrend = fetchedForId !== selectedArea.id;

  useEffect(() => {
    let active = true;
    eparkirApi
      .fetchTrends(selectedArea.id)
      .then((data) => {
        if (active) {
          setRemoteTrend(data);
          setUsingFallback(false);
        }
      })
      .catch(() => {
        if (active) {
          setRemoteTrend(null);
          setUsingFallback(true);
        }
      })
      .finally(() => {
        if (active) setFetchedForId(selectedArea.id);
      });
    return () => {
      active = false;
    };
  }, [selectedArea.id]);

  const fallbackProfile =
    AREA_TRENDS[selectedArea.id] ?? AREA_TRENDS['gedung-c-motor'];
  const profile =
    remoteTrend && remoteTrend.areaId === selectedArea.id
      ? remoteTrend
      : fallbackProfile;
  const rawPoints =
    profile.days[selectedDay] ?? fallbackProfile.days[selectedDay];

  const isViewingToday = selectedDay === timeCtx.dayCode;
  const hourlyPoints = rawPoints.map((pt, idx) => ({
    ...pt,
    level: computeCrowdLevel(pt.pct),
    isCurrent: isViewingToday && idx === timeCtx.hourIndex,
  }));

  const activePoint =
    hourlyPoints[selectedHourIndex] ?? hourlyPoints[timeCtx.hourIndex] ?? hourlyPoints[0];
  const dayFullName =
    DAYS_OF_WEEK.find((d) => d.code === selectedDay)?.fullName ?? 'Hari Ini';

  const getCrowdTone = (level: 'Sepi' | 'Sedang' | 'Ramai') => {
    if (level === 'Ramai') return palette.status.full;
    if (level === 'Sedang') return palette.status.warning;
    return palette.status.available;
  };

  const activeTone = getCrowdTone(activePoint.level);

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      style={[styles.container, { backgroundColor: palette.background }]}
      contentContainerStyle={[
        styles.content,
        { paddingBottom: Math.max(insets.bottom + 104, 120) },
      ]}
    >
      <GlossyHeader>
        <Text style={[styles.headerLabel, { color: palette.onSurfaceVariant }]}>
          Prediksi Jam Sibuk
        </Text>
        <Text style={[styles.headerTitle, { color: palette.onBackground }]}>
          Tren Keramaian
        </Text>
      </GlossyHeader>

      <View style={styles.main}>
        {/* Area Picker Trigger */}
        <MotionPressable
          onPress={() => setPickerVisible(true)}
          accessibilityRole="button"
          accessibilityLabel={`Pilih area parkir, saat ini ${selectedArea.name} ${selectedArea.vehicleLabel}`}
          style={[
            styles.selectBtn,
            {
              backgroundColor: palette.surface,
              borderColor: palette.outlineVariant,
            },
            Shadows.card,
          ]}
        >
          <View style={styles.selectLeft}>
            <View
              style={[
                styles.selectIconBox,
                { backgroundColor: palette.primarySoft },
              ]}
            >
              <MaterialIcons
                name={selectedArea.vehicle === 'motor' ? 'two-wheeler' : 'directions-car'}
                size={18}
                color={palette.primary}
                importantForAccessibility="no"
              />
            </View>
            <Text style={[styles.selectText, { color: palette.onSurface }]}>
              {selectedArea.name} — {selectedArea.vehicleLabel}
            </Text>
          </View>
          <MaterialIcons
            name="expand-more"
            size={22}
            color={palette.onSurfaceVariant}
            importantForAccessibility="no"
          />
        </MotionPressable>

        {/* Day Selector (Sen–Min) */}
        <View
          style={[
            styles.dayStrip,
            {
              backgroundColor: palette.surface,
              borderColor: palette.outlineVariant,
            },
            Shadows.card,
          ]}
        >
          {DAYS_OF_WEEK.map((day) => {
            const active = selectedDay === day.code;
            const isToday = day.code === timeCtx.dayCode;
            return (
              <Pressable
                key={day.code}
                onPress={() => setSelectedDay(day.code)}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
                accessibilityLabel={`${day.fullName}${isToday ? ', hari ini' : ''}`}
                style={[
                  styles.dayBtn,
                  active && { backgroundColor: palette.primary },
                ]}
              >
                <Text
                  style={[
                    styles.dayText,
                    {
                      color: active ? '#FFFFFF' : palette.onSurfaceVariant,
                      fontFamily: active ? FontFamily.bold : FontFamily.semiBold,
                    },
                  ]}
                >
                  {day.code}
                </Text>
                {isToday ? (
                  <View
                    style={[
                      styles.todayDot,
                      {
                        backgroundColor: active ? '#FFFFFF' : palette.primary,
                      },
                    ]}
                  />
                ) : null}
              </Pressable>
            );
          })}
        </View>

        {loadingTrend && (
          <StateBanner type="loading" title="Memuat grafik keramaian..." />
        )}

        {usingFallback && !loadingTrend && (
          <StateBanner
            type="offline"
            title="Menampilkan data prediksi tersimpan"
            description="Terhubung ke server untuk melihat agregat tren terbaru."
          />
        )}

        {/* Reference 1 Capsule Bar Chart Card */}
        <View
          style={[
            styles.chartCard,
            {
              backgroundColor: palette.surface,
              borderColor: palette.outlineVariant,
            },
            Shadows.card,
          ]}
        >
          <View style={styles.chartHeader}>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={[styles.dayHint, { color: palette.onSurfaceVariant }]}>
                {isViewingToday
                  ? `Hari Ini · ${dayFullName}`
                  : `Hari ${dayFullName}`}
              </Text>
              <Text style={[styles.statusHeadline, { color: palette.onSurface }]}>
                {activePoint.isCurrent
                  ? `Sekarang: ${activePoint.level}`
                  : `Pukul ${activePoint.hour} · ${activePoint.level}`}
              </Text>
            </View>

            <View
              style={[
                styles.statusPill,
                {
                  backgroundColor: activeTone.bg,
                  borderColor: activeTone.border,
                },
              ]}
            >
              <Text style={[styles.statusPillText, { color: activeTone.text }]}>
                {activePoint.pct}% terisi
              </Text>
            </View>
          </View>

          <View style={styles.barsWrap}>
            {hourlyPoints.map((point, idx) => {
              const active = idx === selectedHourIndex;
              const tone = getCrowdTone(point.level);
              return (
                <Pressable
                  key={point.hour}
                  onPress={() => setSelectedHourIndex(idx)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  accessibilityLabel={`Pukul ${point.hour}, keterisian ${point.pct} persen, ${point.level}${point.isCurrent ? ', jam sekarang' : ''}`}
                  style={styles.barColumn}
                >
                  {active ? (
                    <View
                      style={[
                        styles.floatingTooltip,
                        { backgroundColor: palette.onBackground },
                      ]}
                    >
                      <Text
                        style={[
                          styles.tooltipText,
                          { color: palette.background },
                        ]}
                      >
                        {point.pct}%
                      </Text>
                    </View>
                  ) : null}

                  <View
                    style={[
                      styles.barTrack,
                      { backgroundColor: palette.surfaceContainerHighest },
                    ]}
                  >
                    {active ? (
                      <LinearGradient
                        colors={[...palette.glossyGradient]}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 0, y: 1 }}
                        style={[
                          styles.barCapsule,
                          { height: `${Math.max(point.pct, 12)}%` },
                        ]}
                      />
                    ) : (
                      <View
                        style={[
                          styles.barCapsule,
                          {
                            height: `${Math.max(point.pct, 12)}%`,
                            backgroundColor: tone.accent,
                            opacity: 0.42,
                          },
                        ]}
                      />
                    )}
                  </View>

                  <Text
                    style={[
                      styles.axisText,
                      {
                        color: active
                          ? palette.primary
                          : palette.onSurfaceVariant,
                        fontFamily:
                          active || point.isCurrent
                            ? FontFamily.bold
                            : FontFamily.medium,
                      },
                    ]}
                  >
                    {point.axisLabel}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.legendRow}>
            {(
              [
                { label: 'Sepi <40%', color: palette.status.available.accent },
                { label: 'Sedang 40–75%', color: palette.status.warning.accent },
                { label: 'Ramai >75%', color: palette.status.full.accent },
              ] as const
            ).map((item) => (
              <View key={item.label} style={styles.legendItem}>
                <View
                  style={[styles.legendDot, { backgroundColor: item.color }]}
                />
                <Text
                  style={[styles.legendText, { color: palette.onSurfaceVariant }]}
                >
                  {item.label}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* Reference 1 Dual Metric Cards Below Chart */}
        <View style={styles.summaryRow}>
          <GlossySurface radius={Radius.xl} style={styles.summaryGlossyCard}>
            <Text style={styles.summaryLightLabel}>Keterisian Jam Ini</Text>
            <Text style={styles.summaryLightValue}>{activePoint.pct}%</Text>
            <Text style={styles.summaryLightSub}>
              {activePoint.hour} WITA · {activePoint.level}
            </Text>
          </GlossySurface>

          <View
            style={[
              styles.summaryWhiteCard,
              {
                backgroundColor: palette.surface,
                borderColor: palette.outlineVariant,
              },
              Shadows.card,
            ]}
          >
            <View style={styles.summaryHeaderRow}>
              <MaterialIcons
                name="schedule"
                size={16}
                color={palette.primary}
                importantForAccessibility="no"
              />
              <Text
                style={[
                  styles.summaryDarkLabel,
                  { color: palette.onSurfaceVariant },
                ]}
              >
                Rekomendasi
              </Text>
            </View>
            <Text
              style={[styles.summaryDarkBody, { color: palette.onSurface }]}
            >
              {profile.quietestHint}
            </Text>
          </View>
        </View>
      </View>

      {/* Area Picker Modal */}
      <Modal
        visible={pickerVisible}
        transparent
        animationType="fade"
        accessibilityViewIsModal
        onRequestClose={() => setPickerVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => setPickerVisible(false)}
          />
          <View
            style={[
              styles.modalCard,
              {
                backgroundColor: palette.surface,
                borderColor: palette.outlineVariant,
              },
            ]}
          >
            <Text style={[styles.modalTitle, { color: palette.onSurface }]}>
              Pilih Area Parkir
            </Text>
            {areas.map((area) => {
              const selected = area.id === selectedArea.id;
              return (
                <Pressable
                  key={area.id}
                  onPress={() => {
                    setSelectedTrendAreaId(area.id);
                    setPickerVisible(false);
                  }}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  style={[
                    styles.modalOption,
                    selected && { backgroundColor: palette.primarySoft },
                  ]}
                >
                  <Text
                    style={[
                      styles.modalOptionText,
                      {
                        color: selected ? palette.primary : palette.onSurface,
                        fontFamily: selected
                          ? FontFamily.bold
                          : FontFamily.medium,
                      },
                    ]}
                  >
                    {area.name} — {area.vehicleLabel}
                  </Text>
                  {selected && (
                    <MaterialIcons
                      name="check"
                      size={18}
                      color={palette.primary}
                      importantForAccessibility="no"
                    />
                  )}
                </Pressable>
              );
            })}
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingBottom: 120 },
  headerLabel: { fontSize: 13, fontFamily: FontFamily.medium },
  headerTitle: {
    fontSize: 24,
    fontFamily: FontFamily.extraBold,
    letterSpacing: -0.5,
  },
  main: {
    paddingHorizontal: Spacing.pageMargin,
    paddingTop: Spacing.sm,
    gap: Spacing.md,
  },
  selectBtn: {
    minHeight: TouchTarget.min + 4,
    borderRadius: Radius.xl,
    borderWidth: 1,
    paddingHorizontal: Spacing.md + 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  selectLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  selectIconBox: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectText: { fontSize: 14, fontFamily: FontFamily.bold },
  dayStrip: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: Radius.full,
    borderWidth: 1,
    gap: 2,
  },
  dayBtn: {
    flex: 1,
    minHeight: 40,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  dayText: { fontSize: 12 },
  todayDot: { width: 4, height: 4, borderRadius: 2 },
  chartCard: {
    borderRadius: Radius.xl,
    borderWidth: 1,
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  chartHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  dayHint: { fontSize: 12, fontFamily: FontFamily.semiBold },
  statusHeadline: {
    fontSize: 18,
    fontFamily: FontFamily.extraBold,
    letterSpacing: -0.3,
  },
  statusPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  statusPillText: {
    fontSize: 11,
    fontFamily: FontFamily.bold,
    fontVariant: ['tabular-nums'],
  },
  barsWrap: {
    height: 188,
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: Spacing.sm,
    paddingTop: 26,
  },
  barColumn: {
    flex: 1,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 8,
  },
  floatingTooltip: {
    position: 'absolute',
    top: 0,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: Radius.full,
    zIndex: 2,
  },
  tooltipText: {
    fontSize: 10,
    fontFamily: FontFamily.bold,
    fontVariant: ['tabular-nums'],
  },
  barTrack: {
    width: 14,
    flex: 1,
    borderRadius: Radius.full,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  barCapsule: {
    width: '100%',
    borderRadius: Radius.full,
  },
  axisText: {
    fontSize: 11,
    fontVariant: ['tabular-nums'],
  },
  legendRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: Spacing.sm,
    paddingTop: 4,
  },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  legendDot: { width: 8, height: 8, borderRadius: 4 },
  legendText: { fontSize: 11, fontFamily: FontFamily.semiBold },
  summaryRow: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  summaryGlossyCard: {
    flex: 0.9,
    padding: Spacing.lg,
    justifyContent: 'space-between',
    gap: 6,
  },
  summaryLightLabel: {
    color: 'rgba(255,255,255,0.88)',
    fontSize: 12,
    fontFamily: FontFamily.semiBold,
  },
  summaryLightValue: {
    color: '#FFFFFF',
    fontSize: 30,
    fontFamily: FontFamily.extraBold,
    fontVariant: ['tabular-nums'],
    letterSpacing: -0.6,
  },
  summaryLightSub: {
    color: 'rgba(255,255,255,0.92)',
    fontSize: 11,
    fontFamily: FontFamily.bold,
  },
  summaryWhiteCard: {
    flex: 1.2,
    borderRadius: Radius.xl,
    borderWidth: 1,
    padding: Spacing.lg,
    gap: 6,
    justifyContent: 'center',
  },
  summaryHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  summaryDarkLabel: {
    fontSize: 12,
    fontFamily: FontFamily.bold,
  },
  summaryDarkBody: {
    fontSize: 12,
    fontFamily: FontFamily.medium,
    lineHeight: 18,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.48)',
    justifyContent: 'center',
    padding: Spacing.pageMargin,
  },
  modalCard: {
    borderRadius: Radius.xl,
    borderWidth: 1,
    padding: Spacing.lg,
    gap: Spacing.xs,
  },
  modalTitle: { fontSize: 16, fontFamily: FontFamily.bold, marginBottom: Spacing.sm },
  modalOption: {
    minHeight: TouchTarget.min,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modalOptionText: { fontSize: 14 },
});
