import { MaterialIcons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useMemo, useState } from 'react';
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GlossyHeader } from '../../components/GlossyHeader';
import { GlossySurface } from '../../components/GlossySurface';
import { MotionPressable } from '../../components/MotionPressable';
import { ParkingAreaCard } from '../../components/ParkingAreaCard';
import { StateBanner } from '../../components/StateBanner';
import {
  FontFamily,
  IconSize,
  Radius,
  Shadows,
  Spacing,
  TouchTarget,
} from '../../constants/theme';
import { useApp } from '../../context/AppContext';
import {
  AREA_TRENDS,
  computeCrowdLevel,
  getCurrentWitaTimeContext,
  getStatusVisual,
} from '../../data/parkingData';
import { VehicleFilter } from '../../types/parking';

export default function BerandaScreen() {
  const {
    user,
    areas,
    lastUpdated,
    syncStatus,
    palette,
    refreshAreas,
    setSelectedTrendAreaId,
  } = useApp();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [filter, setFilter] = useState<VehicleFilter>('all');
  const [refreshing, setRefreshing] = useState(false);

  useFocusEffect(
    useCallback(() => {
      refreshAreas();
      const timer = setInterval(() => {
        refreshAreas();
      }, 30000);
      return () => clearInterval(timer);
    }, [refreshAreas])
  );

  const motorCount = areas.filter((a) => a.vehicle === 'motor').length;
  const mobilCount = areas.filter((a) => a.vehicle === 'mobil').length;
  const visibleAreas = areas.filter(
    (area) => filter === 'all' || area.vehicle === filter
  );
  const totalAvailable = areas.reduce((sum, a) => sum + a.availableSlots, 0);
  const totalSlots = areas.reduce((sum, a) => sum + a.totalSlots, 0);
  const motorAvail = areas
    .filter((a) => a.vehicle === 'motor')
    .reduce((sum, a) => sum + a.availableSlots, 0);
  const mobilAvail = areas
    .filter((a) => a.vehicle === 'mobil')
    .reduce((sum, a) => sum + a.availableSlots, 0);

  // Best available recommendation matching active vehicle filter
  const recommendedArea = useMemo(() => {
    const pool = visibleAreas.length > 0 ? visibleAreas : areas;
    return [...pool].sort((a, b) => b.availableSlots - a.availableSlots)[0];
  }, [visibleAreas, areas]);

  // Live WITA crowd snapshot across campus
  const crowdSnapshot = useMemo(() => {
    const { dayCode, hourIndex } = getCurrentWitaTimeContext();
    const targetArea = recommendedArea ?? areas[0];
    const points =
      AREA_TRENDS[targetArea?.id ?? 'gedung-c-motor']?.days[dayCode] ?? [];
    const currentPt = points[hourIndex] ?? { hour: '10.00', pct: 45 };
    const quietestPt = [...points].sort((a, b) => a.pct - b.pct)[0];
    return {
      hour: currentPt.hour,
      pct: currentPt.pct,
      level: computeCrowdLevel(currentPt.pct),
      quietHour: quietestPt?.hour ?? '14.00',
    };
  }, [recommendedArea, areas]);

  const crowdTone =
    crowdSnapshot.level === 'Ramai'
      ? palette.status.full
      : crowdSnapshot.level === 'Sedang'
      ? palette.status.warning
      : palette.status.available;

  const recommendedStatus = recommendedArea
    ? getStatusVisual(recommendedArea.status, palette)
    : palette.status.available;

  const handleRefresh = async () => {
    setRefreshing(true);
    await refreshAreas();
    setRefreshing(false);
  };

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      style={[styles.container, { backgroundColor: palette.background }]}
      contentContainerStyle={[
        styles.content,
        { paddingBottom: Math.max(insets.bottom + 104, 120) },
      ]}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={handleRefresh}
          tintColor={palette.primary}
        />
      }
    >
      <GlossyHeader>
        <View style={styles.topBar}>
          <View style={styles.titleCol}>
            <Text style={[styles.greeting, { color: palette.onSurfaceVariant }]}>
              Halo, {user?.name ?? 'Mahasiswa'}
            </Text>
            <Text style={[styles.pageTitle, { color: palette.onBackground }]}>
              Parkir FT Unmul
            </Text>
          </View>

          <MotionPressable
            onPress={handleRefresh}
            accessibilityRole="button"
            accessibilityLabel="Muat ulang data slot"
            style={[
              styles.iconActionBtn,
              {
                backgroundColor: palette.surface,
                borderColor: palette.outlineVariant,
              },
              Shadows.card,
            ]}
          >
            <MaterialIcons
              name="refresh"
              size={IconSize.md}
              color={palette.primary}
              importantForAccessibility="no"
            />
          </MotionPressable>
        </View>
      </GlossyHeader>

      <View style={styles.main}>
        {/* Glossy Hero Card */}
        <GlossySurface radius={Radius.xl} style={styles.heroCard}>
          <View style={styles.heroTopRow}>
            <View style={{ gap: 2 }}>
              <Text style={styles.heroLabel}>Slot Kosong Kampus</Text>
              <View style={styles.heroNumbers}>
                <Text style={styles.heroMain}>{totalAvailable}</Text>
                <Text style={styles.heroSub}>/ {totalSlots}</Text>
              </View>
            </View>

            <View style={styles.heroRightCol}>
              <View style={styles.glassChip}>
                <View
                  style={[
                    styles.pulseDot,
                    {
                      backgroundColor:
                        syncStatus === 'cached' ? '#FDE68A' : '#86EFAC',
                    },
                  ]}
                />
                <Text style={styles.glassChipText}>
                  {syncStatus === 'cached' ? 'Offline' : 'Live'}
                </Text>
              </View>
              <Text style={styles.heroTime}>{lastUpdated}</Text>
            </View>
          </View>

          <View style={styles.heroFooter}>
            <View style={styles.heroStatPill}>
              <MaterialIcons
                name="two-wheeler"
                size={15}
                color="#FFFFFF"
                importantForAccessibility="no"
              />
              <Text style={styles.heroStatText}>{motorAvail} Motor</Text>
            </View>
            <View style={styles.heroStatPill}>
              <MaterialIcons
                name="directions-car"
                size={15}
                color="#FFFFFF"
                importantForAccessibility="no"
              />
              <Text style={styles.heroStatText}>{mobilAvail} Mobil</Text>
            </View>
          </View>
        </GlossySurface>

        {/* Smart Pulse & Recommendation Bento Row */}
        <View style={styles.widgetRow}>
          {recommendedArea ? (
            <MotionPressable
              onPress={() =>
                router.push({
                  pathname: '/area/[id]',
                  params: { id: recommendedArea.id },
                })
              }
              accessibilityRole="button"
              accessibilityLabel={`Rekomendasi parkir ${recommendedArea.name} ${recommendedArea.vehicleLabel}`}
              style={[
                styles.widgetCard,
                {
                  backgroundColor: palette.surface,
                  borderColor: palette.outlineVariant,
                },
                Shadows.card,
              ]}
            >
              <View style={styles.widgetTop}>
                <View
                  style={[
                    styles.widgetBadge,
                    { backgroundColor: recommendedStatus.bg },
                  ]}
                >
                  <MaterialIcons
                    name="bolt"
                    size={13}
                    color={recommendedStatus.text}
                    importantForAccessibility="no"
                  />
                  <Text
                    style={[
                      styles.widgetBadgeText,
                      { color: recommendedStatus.text },
                    ]}
                  >
                    Terluang
                  </Text>
                </View>
                <MaterialIcons
                  name="arrow-outward"
                  size={15}
                  color={palette.outline}
                  importantForAccessibility="no"
                />
              </View>

              <Text
                numberOfLines={1}
                style={[styles.widgetTitle, { color: palette.onSurface }]}
              >
                {recommendedArea.name.replace('Parkiran ', '')} ·{' '}
                {recommendedArea.vehicleLabel}
              </Text>
              <Text
                style={[styles.widgetValue, { color: recommendedStatus.accent }]}
              >
                {recommendedArea.availableSlots} slot kosong
              </Text>
            </MotionPressable>
          ) : null}

          <MotionPressable
            onPress={() => {
              if (recommendedArea) {
                setSelectedTrendAreaId(recommendedArea.id);
              }
              router.push('/tren');
            }}
            accessibilityRole="button"
            accessibilityLabel={`Situasi jam ${crowdSnapshot.hour} ${crowdSnapshot.level}, buka tren keramaian`}
            style={[
              styles.widgetCard,
              {
                backgroundColor: palette.surface,
                borderColor: palette.outlineVariant,
              },
              Shadows.card,
            ]}
          >
            <View style={styles.widgetTop}>
              <View
                style={[
                  styles.widgetBadge,
                  { backgroundColor: crowdTone.bg },
                ]}
              >
                <MaterialIcons
                  name="schedule"
                  size={13}
                  color={crowdTone.text}
                  importantForAccessibility="no"
                />
                <Text
                  style={[styles.widgetBadgeText, { color: crowdTone.text }]}
                >
                  {crowdSnapshot.level}
                </Text>
              </View>
              <MaterialIcons
                name="bar-chart"
                size={15}
                color={palette.outline}
                importantForAccessibility="no"
              />
            </View>

            <Text
              numberOfLines={1}
              style={[styles.widgetTitle, { color: palette.onSurface }]}
            >
              Jam {crowdSnapshot.hour} WITA
            </Text>
            <Text
              numberOfLines={1}
              style={[styles.widgetSub, { color: palette.onSurfaceVariant }]}
            >
              Sepi pukul {crowdSnapshot.quietHour}
            </Text>
          </MotionPressable>
        </View>

        {/* Quick 2D/3D Campus Map Shortcut */}
        <MotionPressable
          onPress={() => router.push('/peta')}
          accessibilityRole="button"
          accessibilityLabel="Buka Peta 2D dan 3D Kampus"
          style={[
            styles.mapBanner,
            {
              backgroundColor: palette.surface,
              borderColor: palette.outlineVariant,
            },
            Shadows.card,
          ]}
        >
          <View style={[styles.mapIconBox, { backgroundColor: palette.primarySoft }]}>
            <MaterialIcons
              name="view-in-ar"
              size={20}
              color={palette.primary}
              importantForAccessibility="no"
            />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.mapBannerTitle, { color: palette.onSurface }]}>
              Peta Kampus 2D &amp; 3D
            </Text>
            <Text
              style={[styles.mapBannerSub, { color: palette.onSurfaceVariant }]}
            >
              Lihat posisi Masjaya, Gedung C &amp; D
            </Text>
          </View>
          <MaterialIcons
            name="chevron-right"
            size={20}
            color={palette.outline}
            importantForAccessibility="no"
          />
        </MotionPressable>

        {syncStatus === 'loading' && (
          <StateBanner type="loading" title="Menyegarkan slot..." />
        )}

        {syncStatus === 'cached' && (
          <StateBanner
            type="offline"
            title={`Data offline (${lastUpdated})`}
            actionLabel="Coba Lagi"
            onAction={handleRefresh}
          />
        )}

        {/* Underline Filter Tabs */}
        <View style={styles.tabFilterRow}>
          {(
            [
              { id: 'all', label: `Semua (${areas.length})` },
              { id: 'motor', label: `Motor (${motorCount})` },
              { id: 'mobil', label: `Mobil (${mobilCount})` },
            ] as const
          ).map((tab) => {
            const active = filter === tab.id;
            return (
              <Pressable
                key={tab.id}
                onPress={() => setFilter(tab.id)}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
                style={styles.tabFilterBtn}
              >
                <Text
                  style={[
                    styles.tabFilterText,
                    {
                      color: active ? palette.onBackground : palette.onSurfaceVariant,
                      fontFamily: active ? FontFamily.bold : FontFamily.medium,
                    },
                  ]}
                >
                  {tab.label}
                </Text>
                <View
                  style={[
                    styles.tabDot,
                    {
                      backgroundColor: active ? palette.primary : 'transparent',
                    },
                  ]}
                />
              </Pressable>
            );
          })}
        </View>

        {visibleAreas.length === 0 ? (
          <StateBanner
            type="empty"
            title="Area kosong"
            actionLabel="Lihat Semua"
            onAction={() => setFilter('all')}
          />
        ) : (
          <View style={styles.bentoGrid}>
            {visibleAreas.map((area) => (
              <ParkingAreaCard
                key={area.id}
                area={area}
                compact
                onPress={() =>
                  router.push({ pathname: '/area/[id]', params: { id: area.id } })
                }
              />
            ))}
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingBottom: 120 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  titleCol: { flex: 1, gap: 2 },
  greeting: {
    fontSize: 13,
    fontFamily: FontFamily.medium,
  },
  pageTitle: {
    fontSize: 24,
    fontFamily: FontFamily.extraBold,
    letterSpacing: -0.5,
  },
  iconActionBtn: {
    width: TouchTarget.min - 2,
    height: TouchTarget.min - 2,
    borderRadius: 23,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  main: {
    paddingHorizontal: Spacing.pageMargin,
    paddingTop: Spacing.sm,
    gap: Spacing.md,
  },
  heroCard: {
    padding: Spacing.lg + 2,
    gap: Spacing.md,
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  heroLabel: {
    color: 'rgba(255, 255, 255, 0.88)',
    fontSize: 12,
    fontFamily: FontFamily.semiBold,
  },
  heroNumbers: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
  },
  heroMain: {
    color: '#FFFFFF',
    fontSize: 38,
    fontFamily: FontFamily.extraBold,
    fontVariant: ['tabular-nums'],
    letterSpacing: -1,
  },
  heroSub: {
    color: 'rgba(255, 255, 255, 0.86)',
    fontSize: 14,
    fontFamily: FontFamily.semiBold,
    fontVariant: ['tabular-nums'],
  },
  heroRightCol: {
    alignItems: 'flex-end',
    gap: 6,
  },
  glassChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radius.full,
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
  },
  pulseDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  glassChipText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontFamily: FontFamily.bold,
  },
  heroTime: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: 11,
    fontFamily: FontFamily.semiBold,
    fontVariant: ['tabular-nums'],
  },
  heroFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  heroStatPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: Radius.full,
    backgroundColor: 'rgba(15, 23, 42, 0.18)',
  },
  heroStatText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontFamily: FontFamily.bold,
    fontVariant: ['tabular-nums'],
  },
  widgetRow: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  widgetCard: {
    flex: 1,
    borderRadius: Radius.xl,
    borderWidth: 1,
    padding: Spacing.md + 2,
    gap: 6,
  },
  widgetTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  widgetBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radius.full,
  },
  widgetBadgeText: {
    fontSize: 10,
    fontFamily: FontFamily.bold,
  },
  widgetTitle: {
    fontSize: 14,
    fontFamily: FontFamily.bold,
    letterSpacing: -0.2,
  },
  widgetValue: {
    fontSize: 13,
    fontFamily: FontFamily.extraBold,
    fontVariant: ['tabular-nums'],
  },
  widgetSub: {
    fontSize: 12,
    fontFamily: FontFamily.semiBold,
    fontVariant: ['tabular-nums'],
  },
  mapBanner: {
    borderRadius: Radius.xl,
    borderWidth: 1,
    padding: Spacing.md + 2,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  mapIconBox: {
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mapBannerTitle: {
    fontSize: 14,
    fontFamily: FontFamily.bold,
  },
  mapBannerSub: {
    fontSize: 12,
    fontFamily: FontFamily.medium,
  },
  tabFilterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.lg,
    paddingHorizontal: 4,
    marginTop: 2,
  },
  tabFilterBtn: {
    minHeight: 38,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  tabFilterText: {
    fontSize: 14,
  },
  tabDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  bentoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: Spacing.md,
  },
});
