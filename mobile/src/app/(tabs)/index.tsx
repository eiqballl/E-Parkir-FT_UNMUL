import { MaterialIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';
import { DefaultVehicleModal } from '../../components/DefaultVehicleModal';
import { GlossyHeader } from '../../components/GlossyHeader';
import { HowToUseGuide } from '../../components/HowToUseGuide';
import { LiquidGlassSurface } from '../../components/LiquidGlassSurface';
import { MotionPressable } from '../../components/MotionPressable';
import { ParkingAreaCard } from '../../components/ParkingAreaCard';
import { AreaListSkeleton } from '../../components/ShimmerPlaceholder';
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
import { ParkingArea, VehicleFilter } from '../../types/parking';

const GUIDE_DISMISSED_KEY = 'eparkir.guideDismissed';
const MIN_REFRESH_SKELETON_MS = 1000;

/**
 * Parameter pegas pil aktif filter kendaraan (~250-280 ms tanpa pantulan).
 * - Naikkan `damping` (mis. 28 -> 34) agar gerak lebih redam/kalem.
 * - Naikkan `stiffness` (mis. 280 -> 340) agar perpindahan lebih cepat; turunkan untuk lebih lambat.
 * - `overshootClamping: true` memastikan pil berhenti tepat di tujuan tanpa melewati target.
 */
const SEGMENT_SPRING = {
  damping: 28,
  stiffness: 280,
  mass: 1,
  overshootClamping: true,
} as const;

const FILTER_OPTIONS: readonly {
  id: VehicleFilter;
  label: string;
  icon: keyof typeof MaterialIcons.glyphMap;
}[] = [
  { id: 'motor', label: 'Motor', icon: 'two-wheeler' },
  { id: 'mobil', label: 'Mobil', icon: 'directions-car' },
  { id: 'all', label: 'Semua', icon: 'apps' },
];

function compareByAvailability(a: ParkingArea, b: ParkingArea): number {
  if (b.availableSlots !== a.availableSlots) {
    return b.availableSlots - a.availableSlots;
  }
  const ratioA = a.totalSlots > 0 ? a.availableSlots / a.totalSlots : 0;
  const ratioB = b.totalSlots > 0 ? b.availableSlots / b.totalSlots : 0;
  return ratioB - ratioA;
}

export default function BerandaScreen() {
  const {
    user,
    isHydrating,
    areas,
    lastUpdated,
    syncStatus,
    isDark,
    palette,
    defaultVehicle,
    hasChosenDefaultVehicle,
    setDefaultVehicle,
    refreshAreas,
    setSelectedMapAreaId,
    setSelectedTrendAreaId,
  } = useApp();
  const router = useRouter();
  const reducedMotion = Boolean(useReducedMotion());
  const [refreshing, setRefreshing] = useState(false);
  const [guideDismissed, setGuideDismissed] = useState<boolean | null>(null);
  const [filterBarWidth, setFilterBarWidth] = useState(0);
  const spinDeg = useSharedValue(0);
  const listOpacity = useSharedValue(1);
  const pillX = useSharedValue(0);
  const showFirstTimeModal =
    !isHydrating && Boolean(user) && !hasChosenDefaultVehicle;
  const showGuide = guideDismissed === false && !showFirstTimeModal;

  const activeFilterIndex = Math.max(
    0,
    FILTER_OPTIONS.findIndex((opt) => opt.id === defaultVehicle)
  );
  const segmentWidth =
    filterBarWidth > Spacing.xs * 2
      ? (filterBarWidth - Spacing.xs * 2) / FILTER_OPTIONS.length
      : 0;

  useEffect(() => {
    if (segmentWidth <= 0) return;
    const targetX = activeFilterIndex * segmentWidth;
    if (reducedMotion) {
      pillX.value = targetX;
      return;
    }
    pillX.value = withSpring(targetX, SEGMENT_SPRING);
  }, [activeFilterIndex, segmentWidth, reducedMotion, pillX]);

  const activePillAnimStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: pillX.value }],
  }));

  useFocusEffect(
    useCallback(() => {
      let active = true;
      AsyncStorage.getItem(GUIDE_DISMISSED_KEY)
        .then((val) => {
          if (active) setGuideDismissed(val === '1');
        })
        .catch(() => {
          if (active) setGuideDismissed(false);
        });
      refreshAreas();
      const timer = setInterval(() => {
        refreshAreas();
      }, 30000);
      return () => {
        active = false;
        clearInterval(timer);
      };
    }, [refreshAreas])
  );

  const handleDismissGuide = () => {
    setGuideDismissed(true);
    AsyncStorage.setItem(GUIDE_DISMISSED_KEY, '1').catch(() => {});
  };

  const filteredAreas = useMemo(
    () =>
      areas.filter(
        (area) => defaultVehicle === 'all' || area.vehicle === defaultVehicle
      ),
    [areas, defaultVehicle]
  );

  // Urutan daftar: slot kosong terbanyak di atas, area Penuh paling bawah
  const sortedAreas = useMemo(() => {
    return [...filteredAreas].sort((a, b) => {
      const aFull = a.status === 'Penuh' || a.availableSlots <= 0;
      const bFull = b.status === 'Penuh' || b.availableSlots <= 0;
      if (aFull !== bFull) return aFull ? 1 : -1;
      return compareByAvailability(a, b);
    });
  }, [filteredAreas]);

  // Area saran: slot kosong terbanyak (seri -> persentase kosong lebih besar), bukan Penuh
  const recommendedArea = useMemo(() => {
    const candidates = filteredAreas.filter(
      (area) => area.status !== 'Penuh' && area.availableSlots > 0
    );
    if (candidates.length === 0) return null;
    return [...candidates].sort(compareByAvailability)[0];
  }, [filteredAreas]);

  const recommendedStatus = recommendedArea
    ? getStatusVisual(recommendedArea.status, palette)
    : getStatusVisual('Tersedia', palette);

  const trendTargetArea = recommendedArea ?? filteredAreas[0] ?? areas[0];
  const trendHintText = useMemo(() => {
    if (!trendTargetArea) return 'Lihat jam ramai dan sepi';
    const { dayCode, hourIndex } = getCurrentWitaTimeContext();
    const points = AREA_TRENDS[trendTargetArea.id]?.days[dayCode];
    if (!points || points.length === 0) return 'Lihat jam ramai dan sepi';

    const currentPt = points[hourIndex];
    if (!currentPt) return 'Lihat jam ramai dan sepi';

    const areaShortName = trendTargetArea.name.replace('Parkiran ', '');
    const currentLevel = computeCrowdLevel(currentPt.pct);
    if (currentLevel === 'Sepi') {
      return `${areaShortName} sedang sepi sekarang`;
    }

    const nextQuietPt = points
      .slice(hourIndex + 1)
      .find((pt) => computeCrowdLevel(pt.pct) === 'Sepi');
    if (nextQuietPt) {
      return `${areaShortName} biasanya sepi lagi sekitar ${nextQuietPt.hour}`;
    }

    return 'Lihat jam ramai dan sepi';
  }, [trendTargetArea]);

  const witaLabel = useMemo(() => {
    if (lastUpdated && lastUpdated.trim().length > 0) {
      return lastUpdated.includes('WITA') ? lastUpdated : `${lastUpdated} WITA`;
    }
    const { dayCode, hourIndex } = getCurrentWitaTimeContext();
    const fallbackHour =
      AREA_TRENDS['gedung-c-motor']?.days[dayCode]?.[hourIndex]?.hour ??
      '10.00';
    return `${fallbackHour} WITA`;
  }, [lastUpdated]);

  const showSkeleton =
    refreshing || (syncStatus === 'loading' && areas.length === 0);
  const skeletonCount =
    sortedAreas.length > 0
      ? Math.min(6, Math.max(1, sortedAreas.length))
      : 3;
  const wasSkeletonRef = useRef(showSkeleton);

  useEffect(() => {
    if (wasSkeletonRef.current && !showSkeleton) {
      if (reducedMotion) {
        listOpacity.value = 1;
      } else {
        listOpacity.value = 0;
        listOpacity.value = withTiming(1, {
          duration: 200,
          easing: Easing.out(Easing.cubic),
        });
      }
    }
    wasSkeletonRef.current = showSkeleton;
  }, [showSkeleton, reducedMotion, listOpacity]);

  const listFadeStyle = useAnimatedStyle(() => ({
    opacity: listOpacity.value,
  }));

  const handleRefresh = async () => {
    if (refreshing) return;
    const startedAt = Date.now();
    setRefreshing(true);
    if (!reducedMotion) {
      spinDeg.set(0);
      spinDeg.set(
        withRepeat(
          withTiming(360, { duration: 750, easing: Easing.linear }),
          -1,
          false
        )
      );
    }
    try {
      await refreshAreas();
      const remaining = Math.max(
        0,
        MIN_REFRESH_SKELETON_MS - (Date.now() - startedAt)
      );
      if (remaining > 0) {
        await new Promise((resolve) => setTimeout(resolve, remaining));
      }
    } finally {
      spinDeg.set(0);
      setRefreshing(false);
    }
  };

  const refreshIconStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${spinDeg.value}deg` }],
  }));

  const openAreaInMap = (areaId: string) => {
    setSelectedMapAreaId(areaId);
    router.navigate('/peta');
  };

  const openAreaInTrends = (areaId: string) => {
    setSelectedTrendAreaId(areaId);
    router.navigate('/tren');
  };

  const displayUserName =
    user?.name && user.name.trim().length > 0 ? user.name.trim() : 'Mahasiswa';

  const sectionTitle =
    defaultVehicle === 'motor'
      ? 'Semua area motor'
      : defaultVehicle === 'mobil'
        ? 'Semua area mobil'
        : 'Semua area';

  const recommendationSubtitle =
    defaultVehicle === 'motor'
      ? 'Parkir motor terbaik sekarang'
      : defaultVehicle === 'mobil'
        ? 'Parkir mobil terbaik sekarang'
        : 'Parkir terbaik sekarang';

  const emptyFullMessage =
    defaultVehicle === 'motor'
      ? 'Semua area motor sedang penuh'
      : defaultVehicle === 'mobil'
        ? 'Semua area mobil sedang penuh'
        : 'Semua area parkir sedang penuh';

  const promoIconName: keyof typeof MaterialIcons.glyphMap =
    recommendedArea?.vehicle === 'motor'
      ? 'two-wheeler'
      : recommendedArea?.vehicle === 'mobil'
        ? 'directions-car'
        : defaultVehicle === 'motor'
          ? 'two-wheeler'
          : defaultVehicle === 'mobil'
            ? 'directions-car'
            : 'local-parking';

  return (
    <View style={[styles.container, { backgroundColor: palette.background }]}>
      {/* Fixed ambient orange radial orbs behind scrollable glass surfaces */}
      <Svg
        pointerEvents="none"
        width="100%"
        height="100%"
        viewBox="0 0 400 800"
        preserveAspectRatio="xMidYMid slice"
        style={StyleSheet.absoluteFill}
      >
        <Defs>
          <RadialGradient id="homeOrb1" cx="50%" cy="50%" r="50%">
            <Stop
              offset="0%"
              stopColor={palette.ambientOrbs.colors[0]}
              stopOpacity={palette.ambientOrbs.opacities[0]}
            />
            <Stop
              offset="100%"
              stopColor={palette.ambientOrbs.colors[0]}
              stopOpacity="0"
            />
          </RadialGradient>
          <RadialGradient id="homeOrb2" cx="50%" cy="50%" r="50%">
            <Stop
              offset="0%"
              stopColor={palette.ambientOrbs.colors[1]}
              stopOpacity={palette.ambientOrbs.opacities[1]}
            />
            <Stop
              offset="100%"
              stopColor={palette.ambientOrbs.colors[1]}
              stopOpacity="0"
            />
          </RadialGradient>
          <RadialGradient id="homeOrb3" cx="50%" cy="50%" r="50%">
            <Stop
              offset="0%"
              stopColor={palette.ambientOrbs.colors[2]}
              stopOpacity={palette.ambientOrbs.opacities[2]}
            />
            <Stop
              offset="100%"
              stopColor={palette.ambientOrbs.colors[2]}
              stopOpacity="0"
            />
          </RadialGradient>
        </Defs>
        <Circle cx="330" cy="145" r="150" fill="url(#homeOrb1)" />
        <Circle cx="65" cy="410" r="165" fill="url(#homeOrb2)" />
        <Circle cx="315" cy="655" r="155" fill="url(#homeOrb3)" />
      </Svg>

      <ScrollView
        showsVerticalScrollIndicator={false}
        style={styles.scrollView}
        contentContainerStyle={styles.content}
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
              Halo, {displayUserName}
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
              { overflow: 'hidden' },
              Shadows.card,
            ]}
          >
            <LiquidGlassSurface
              isInteractive
              showSpecularRim
              borderRadius={22}
              style={StyleSheet.absoluteFill}
            />
            <Animated.View style={refreshIconStyle}>
              <MaterialIcons
                name="refresh"
                size={IconSize.md}
                color={palette.primary}
                importantForAccessibility="no"
              />
            </Animated.View>
          </MotionPressable>
        </View>
      </GlossyHeader>

      <View style={styles.main}>
        {/* 2. Liquid Glass Segmented Filter: Motor | Mobil | Semua */}
        <LiquidGlassSurface
          isInteractive
          showSpecularRim
          intensity="regular"
          borderRadius={Radius.full}
          style={styles.filterBar}
        >
          <View
            style={styles.filterInner}
            onLayout={(e) => {
              const w = Math.round(e.nativeEvent.layout.width);
              if (w > 0 && w !== filterBarWidth) setFilterBarWidth(w);
            }}
          >
            {segmentWidth > 0 ? (
              <Animated.View
                pointerEvents="none"
                style={[
                  styles.slidingPillWrap,
                  { width: segmentWidth },
                  activePillAnimStyle,
                ]}
              >
                <LiquidGlassSurface
                  tint="orange"
                  showSpecularRim
                  borderRadius={Radius.full}
                  style={StyleSheet.absoluteFill}
                >
                  <LinearGradient
                    colors={[...palette.filterActiveGlass.gradient]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={StyleSheet.absoluteFill}
                  />
                </LiquidGlassSurface>
              </Animated.View>
            ) : null}

            {FILTER_OPTIONS.map((option) => {
              const active = defaultVehicle === option.id;
              return (
                <Pressable
                  key={option.id}
                  onPress={() => setDefaultVehicle(option.id)}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: active }}
                  accessibilityLabel={`Filter ${option.label}`}
                  style={styles.filterOption}
                >
                  <MaterialIcons
                    name={option.icon}
                    size={16}
                    color={
                      active ? palette.promoCard.text : palette.onSurfaceVariant
                    }
                    importantForAccessibility="no"
                  />
                  <Text
                    style={[
                      styles.filterText,
                      {
                        color: active
                          ? palette.promoCard.text
                          : palette.onSurfaceVariant,
                      },
                    ]}
                  >
                    {option.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </LiquidGlassSurface>

        {/* 3. Panduan "Cara pakai" untuk pengguna baru */}
        {showGuide ? <HowToUseGuide onDismiss={handleDismissGuide} /> : null}

        {/* 4. Kartu "Saran untuk kamu" */}
        <LinearGradient
          colors={[...palette.promoCard.gradient]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[
            styles.promoCard,
            isDark ? Shadows.glossyDark : Shadows.glossy,
          ]}
        >
          {/* Thin top-edge glass highlight (56px, 14% opacity) */}
          <LinearGradient
            pointerEvents="none"
            colors={[...palette.promoCard.topHighlight]}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 0.5, y: 1 }}
            style={styles.promoTopHighlight}
          />

          <View style={styles.promoTopRow}>
            <View
              style={[
                styles.promoChip,
                {
                  backgroundColor: palette.promoCard.chipBg,
                  borderColor: palette.promoCard.chipBorder,
                },
              ]}
            >
              <Text
                style={[styles.promoChipText, { color: palette.promoCard.chipText }]}
              >
                Saran untuk kamu
              </Text>
            </View>

            <View
              style={[
                styles.promoIconCircle,
                {
                  backgroundColor: palette.promoCard.iconBg,
                  borderColor: palette.promoCard.iconBorder,
                },
              ]}
            >
              <MaterialIcons
                name={promoIconName}
                size={18}
                color={palette.promoCard.text}
                importantForAccessibility="no"
              />
            </View>
          </View>

          {recommendedArea ? (
            <>
              <View style={styles.promoBody}>
                <Text
                  style={[
                    styles.promoSubtitle,
                    { color: palette.promoCard.subtleText },
                  ]}
                >
                  {recommendationSubtitle}
                </Text>
                <Text
                  numberOfLines={1}
                  style={[styles.promoAreaName, { color: palette.promoCard.text }]}
                >
                  {recommendedArea.name.replace('Parkiran ', '')}
                  {defaultVehicle === 'all'
                    ? ` · ${recommendedArea.vehicleLabel}`
                    : ''}
                </Text>
                <View style={styles.promoSlotRow}>
                  <Text
                    style={[
                      styles.promoSlotText,
                      { color: palette.promoCard.text },
                    ]}
                  >
                    {recommendedArea.availableSlots} tempat kosong dari{' '}
                    {recommendedArea.totalSlots}
                  </Text>
                  <View
                    style={[
                      styles.promoStatusPill,
                      {
                        backgroundColor: palette.promoCard.statusGlassBg,
                        borderColor: palette.promoCard.statusGlassBorder,
                      },
                    ]}
                  >
                    <MaterialIcons
                      name={recommendedStatus.icon}
                      size={12}
                      color={palette.promoCard.text}
                      importantForAccessibility="no"
                    />
                    <Text
                      style={[
                        styles.promoStatusText,
                        { color: palette.promoCard.text },
                      ]}
                    >
                      {recommendedArea.status === 'Hampir Penuh'
                        ? 'Hampir penuh'
                        : recommendedArea.status}
                    </Text>
                  </View>
                </View>
              </View>

              <MotionPressable
                scaleTo={0.97}
                onPress={() => openAreaInMap(recommendedArea.id)}
                accessibilityRole="button"
                accessibilityLabel={`Lihat peta ${recommendedArea.name} ${recommendedArea.vehicleLabel}, ${recommendedArea.availableSlots} dari ${recommendedArea.totalSlots} tempat kosong`}
                style={[
                  styles.promoCtaBtn,
                  {
                    backgroundColor: palette.promoCard.ctaBg,
                    borderColor: palette.promoCard.ctaBorder,
                  },
                ]}
              >
                <View
                  pointerEvents="none"
                  style={[
                    styles.promoCtaHighlight,
                    { backgroundColor: palette.promoCard.ctaHighlight },
                  ]}
                />
                <Text
                  style={[
                    styles.promoCtaText,
                    { color: palette.promoCard.ctaText },
                  ]}
                >
                  Lihat peta
                </Text>
                <MaterialIcons
                  name="chevron-right"
                  size={18}
                  color={palette.promoCard.ctaText}
                  importantForAccessibility="no"
                />
              </MotionPressable>
            </>
          ) : (
            <View style={styles.promoFullWrap}>
              <Text
                style={[styles.promoFullTitle, { color: palette.promoCard.text }]}
              >
                {emptyFullMessage}
              </Text>
              <Text
                style={[
                  styles.promoSubtitle,
                  { color: palette.promoCard.subtleText },
                ]}
              >
                Coba ganti filter kendaraan atau muat ulang beberapa saat lagi.
              </Text>
            </View>
          )}
        </LinearGradient>

        {/* Tautan cepat ke layar Jam sibuk (tab tren) */}
        {trendTargetArea ? (
          <MotionPressable
            scaleTo={0.985}
            onPress={() => openAreaInTrends(trendTargetArea.id)}
            accessibilityRole="button"
            accessibilityLabel={`Lihat jam sibuk ${trendTargetArea.name}`}
            style={[
              styles.trendLinkCard,
              {
                backgroundColor: isDark
                  ? palette.cardSurfaceTop
                  : palette.rowGlass.bg,
                borderColor: isDark
                  ? palette.cardBorder
                  : palette.rowGlass.border,
              },
              Shadows.card,
            ]}
          >
            {isDark ? (
              <>
                <LinearGradient
                  pointerEvents="none"
                  colors={[palette.cardSurfaceTop, palette.cardSurfaceBottom]}
                  start={{ x: 0.5, y: 0 }}
                  end={{ x: 0.5, y: 1 }}
                  style={StyleSheet.absoluteFill}
                />
                <View
                  pointerEvents="none"
                  style={[
                    styles.trendLinkSpecular,
                    { backgroundColor: palette.cardSpecularRim },
                  ]}
                />
              </>
            ) : null}
            <View
              style={[
                styles.trendLinkIconCircle,
                {
                  backgroundColor: palette.rowGlass.iconBg,
                  borderColor: palette.rowGlass.iconBorder,
                },
              ]}
            >
              <MaterialIcons
                name="schedule"
                size={18}
                color={palette.trendLink.titleColor}
                importantForAccessibility="no"
              />
            </View>

            <View style={styles.trendLinkTextCol}>
              <Text
                numberOfLines={1}
                style={[
                  styles.trendLinkTitle,
                  { color: palette.trendLink.titleColor },
                ]}
              >
                Lihat jam sibuk
              </Text>
              <Text
                numberOfLines={1}
                ellipsizeMode="tail"
                style={[
                  styles.trendLinkSubtitle,
                  { color: palette.trendLink.subtitleColor },
                ]}
              >
                {trendHintText}
              </Text>
            </View>

            <MaterialIcons
              name="chevron-right"
              size={20}
              color={palette.trendLink.subtitleColor}
              importantForAccessibility="no"
            />
          </MotionPressable>
        ) : null}

        {syncStatus === 'cached' && (
          <StateBanner
            type="offline"
            title={`Data terakhir (${witaLabel})`}
            actionLabel="Coba lagi"
            onAction={handleRefresh}
          />
        )}

        {/* 5. Judul seksi daftar area */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: palette.onBackground }]}>
            {sectionTitle}
          </Text>
          <Text
            style={[styles.sectionUpdated, { color: palette.onSurfaceVariant }]}
          >
            Diperbarui {witaLabel}
          </Text>
        </View>

        {/* 6. Daftar area */}
        {showSkeleton ? (
          <AreaListSkeleton count={skeletonCount} />
        ) : sortedAreas.length === 0 ? (
          <StateBanner
            type="empty"
            title="Tidak ada area untuk filter ini"
            actionLabel="Lihat Semua"
            onAction={() => setDefaultVehicle('all')}
          />
        ) : (
          <Animated.View style={[styles.areaList, listFadeStyle]}>
            {sortedAreas.map((area) => (
              <ParkingAreaCard
                key={area.id}
                area={area}
                showVehicleSuffix={defaultVehicle === 'all'}
                onPress={() => openAreaInMap(area.id)}
              />
            ))}
          </Animated.View>
        )}
      </View>

      <DefaultVehicleModal
        visible={showFirstTimeModal}
        currentValue={defaultVehicle}
        allowSkip
        onSelect={(vehicle) => {
          setDefaultVehicle(vehicle);
        }}
        onSkip={() => {
          setDefaultVehicle('all');
        }}
        onClose={() => {}}
      />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, position: 'relative' },
  scrollView: { flex: 1, backgroundColor: 'transparent' },
  content: { paddingBottom: 108 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  titleCol: {
    flex: 1,
    gap: 2,
  },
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
    width: 44,
    height: 44,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  main: {
    paddingHorizontal: Spacing.pageMargin,
    paddingTop: Spacing.sm,
    gap: Spacing.lg,
  },
  filterBar: {
    width: '100%',
    overflow: 'hidden',
  },
  filterInner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.xs,
    position: 'relative',
  },
  slidingPillWrap: {
    position: 'absolute',
    top: Spacing.xs,
    bottom: Spacing.xs,
    left: Spacing.xs,
    borderRadius: Radius.full,
    overflow: 'hidden',
  },
  filterOption: {
    flex: 1,
    minHeight: TouchTarget.min - 4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: Spacing.sm,
    zIndex: 1,
  },
  filterText: {
    fontSize: 13,
    fontFamily: FontFamily.bold,
  },
  promoCard: {
    borderRadius: Radius.xl,
    padding: Spacing.lg + 2,
    gap: Spacing.md,
    overflow: 'hidden',
    position: 'relative',
  },
  promoTopHighlight: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 56,
  },
  promoTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  promoChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 5,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  promoChipText: {
    fontSize: 11.5,
    fontFamily: FontFamily.bold,
  },
  promoIconCircle: {
    width: 34,
    height: 34,
    borderRadius: Radius.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  promoBody: {
    gap: 4,
  },
  promoSubtitle: {
    fontSize: 12.5,
    fontFamily: FontFamily.medium,
  },
  promoAreaName: {
    fontSize: 24,
    fontFamily: FontFamily.extraBold,
    letterSpacing: -0.5,
  },
  promoSlotRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginTop: 2,
  },
  promoSlotText: {
    fontSize: 13,
    fontFamily: FontFamily.semiBold,
    fontVariant: ['tabular-nums'],
  },
  promoStatusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  promoStatusText: {
    fontSize: 11,
    fontFamily: FontFamily.bold,
  },
  promoCtaBtn: {
    minHeight: TouchTarget.min,
    borderRadius: Radius.full,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    marginTop: Spacing.xs,
    overflow: 'hidden',
    position: 'relative',
  },
  promoCtaHighlight: {
    position: 'absolute',
    top: 0,
    left: 18,
    right: 18,
    height: 1,
  },
  promoCtaText: {
    fontSize: 14,
    fontFamily: FontFamily.bold,
  },
  promoFullWrap: {
    gap: 4,
    paddingVertical: Spacing.sm,
  },
  promoFullTitle: {
    fontSize: 18,
    fontFamily: FontFamily.bold,
  },
  trendLinkCard: {
    width: '100%',
    minHeight: 60,
    borderRadius: Radius.lg,
    borderWidth: 1,
    paddingHorizontal: Spacing.md + 2,
    paddingVertical: Spacing.sm + 3,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    overflow: 'hidden',
    position: 'relative',
  },
  trendLinkSpecular: {
    position: 'absolute',
    top: 0,
    left: 16,
    right: 16,
    height: 1,
  },
  trendLinkIconCircle: {
    width: 32,
    height: 32,
    borderRadius: Radius.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  trendLinkTextCol: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  trendLinkTitle: {
    fontSize: 14,
    lineHeight: 18,
    fontFamily: FontFamily.bold,
  },
  trendLinkSubtitle: {
    fontSize: 12,
    lineHeight: 17,
    paddingVertical: 1,
    fontFamily: FontFamily.medium,
    fontVariant: ['tabular-nums'],
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: FontFamily.bold,
  },
  sectionUpdated: {
    fontSize: 12,
    fontFamily: FontFamily.medium,
    fontVariant: ['tabular-nums'],
  },
  areaList: {
    gap: Spacing.md,
  },
});
