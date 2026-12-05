import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import { AppState, DimensionValue, Platform, StyleSheet, View, ViewStyle } from 'react-native';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import Svg, {
  Circle,
  Defs,
  G,
  Line,
  Path,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg';
import { useApp } from '../context/AppContext';

// ============================================================================
// KONSTANTA ANIMASI LATAR LOGIN (ubah nilai di sini untuk menyetel gerakan)
// ============================================================================
const ORB_COUNT = 3; // Jumlah bola cahaya oranye (maksimal 4 agar ringan)
const ORB_PEAK_OPACITY_LIGHT = 0.29; // Batas atas kecerahan bola mode terang (turun ~30% dari 0.42)
const ORB_PEAK_OPACITY_DARK = 0.18; // Batas atas kecerahan bola mode gelap (turun ~30% dari 0.26)
const ORB_SIZE = [210, 260, 190] as const; // Diameter bola cahaya (px) — makin besar makin lebar pendarannya
const ORB_POSITIONS = [
  { top: '55%' as DimensionValue, left: '16%' as DimensionValue },
  { top: '60%' as DimensionValue, left: '86%' as DimensionValue },
  { top: '82%' as DimensionValue, left: '24%' as DimensionValue },
] as const; // Posisi awal tiap bola di bawah header & tidak saling menumpuk (%)
const ORB_DISTANCE_X = [20, -22, 20] as const; // Jarak gerak horizontal bola (px) — makin besar makin jauh melayang
const ORB_DISTANCE_Y = [-18, 20, 18] as const; // Jarak gerak vertikal bola (px) — makin besar makin jauh melayang
const ORB_RETURN_RATIO = 0.65; // Rasio gerak balik bola terhadap jarak awal (0-1)
const ORB_BREATH_SCALE = [1.04, 1.05, 1.04] as const; // Skala puncak "napas" bola (maks 1.05 agar halus)
const ORB_MIN_FADE_OPACITY = [0.84, 0.82, 0.85] as const; // Opasitas terendah saat napas (0-1) — makin kecil makin redup
const ORB_DURATION_X = [9800, 13400, 15200] as const; // Siklus gerak horizontal bola (ms) — makin besar makin pelan
const ORB_DURATION_Y = [11800, 10200, 12600] as const; // Siklus gerak vertikal bola (ms) — makin besar makin pelan
const ORB_DURATION_BREATH = [10500, 12400, 13800] as const; // Siklus napas & fade bola (ms) — makin besar makin pelan
const ORB_DELAY = [0, 800, 1600] as const; // Jeda awal tiap bola agar fase berbeda (ms)
const ORB_EDGE_STOP_RATIO = 0.9; // Opasitas di 55% radius bola (0-1) — makin kecil makin lembut tepinya

const WAVE_HEADER_HEIGHT = 330; // Tinggi total header oranye atas (px)
const WAVE_HEADER_STRIP_HEIGHT = 120; // Tinggi kanvas kurva gelombang depan header (px)
const WAVE_BOTTOM_STRIP_HEIGHT = 134; // Tinggi kanvas gelombang bawah (px)
const WAVE_MID_AMPLITUDE = 14; // Amplitudo lengkung batas atas lapisan oranye gelap — amplitudo = simpangan naik/turun nyata dalam px
const WAVE_MID_WAVELENGTH = 0.9; // Panjang gelombang lapisan oranye gelap terhadap lebar layar (rasio)
const WAVE_MID_DURATION = 15000; // Siklus geser gelombang tengah ke kiri (ms) — makin besar makin pelan
const WAVE_MID_TOP = 216; // Posisi vertikal rata-rata batas atas gelombang tengah dari atas header (px)
const WAVE_MID_OPACITY = 1; // Pengali opasitas gelombang tengah terhadap token tema (0-1) — makin besar makin pekat
const WAVE_MID_BOB_AMPLITUDE = 4; // Amplitudo goyangan naik-turun gelombang tengah (px) — makin besar makin naik-turun
const WAVE_MID_BOB_DURATION = 5800; // Siklus naik-turun gelombang tengah (ms) — makin besar makin pelan
const WAVE_MID_SAFE_MARGIN = 16; // Jarak aman atas kanvas agar puncak kurva tidak terpotong (px)
const WAVE_MID_BASE_Y =
  WAVE_MID_AMPLITUDE + WAVE_MID_BOB_AMPLITUDE + WAVE_MID_SAFE_MARGIN; // Posisi dasar kurva di dalam kanvas
const WAVE_MID_CANVAS_HEIGHT =
  WAVE_HEADER_HEIGHT - WAVE_MID_TOP + WAVE_MID_BASE_Y + 8; // Tinggi kanvas gelombang tengah (px)
const WAVE_FRONT_DURATION = 9500; // Siklus geser gelombang depan header ke kanan (ms) — makin besar makin pelan
const WAVE_FRONT_BOB_AMPLITUDE = 5; // Amplitudo naik-turun gelombang depan header (px) — makin besar makin naik-turun
const WAVE_FRONT_BOB_DURATION = 6900; // Siklus naik-turun gelombang depan header (ms) — makin besar makin pelan
const WAVE_BOTTOM_DURATION = 18000; // Siklus geser gelombang bawah ke kiri (ms) — makin besar makin pelan
const WAVE_FRONT_AMPLITUDE = 12; // Amplitudo lengkung gelombang depan header — amplitudo = simpangan naik/turun nyata dalam px
const WAVE_BOTTOM_AMPLITUDE = 12; // Amplitudo lengkung gelombang bawah — amplitudo = simpangan naik/turun nyata dalam px
const WAVE_UNIT_PERIOD = 400; // panjang satu gelombang di koordinat viewBox (unit)

// ============================================================================
// KONSTANTA MOTIF SLOT PARKIR HEADER (ubah nilai di sini untuk menyetel motif)
// ============================================================================
const SHOW_SLOT_PATTERN = true; // Aktifkan/nonaktifkan motif slot parkir di latar header
const SLOT_PATTERN_SCALE = 0.85; // Skala keseluruhan motif slot parkir
const SLOT_PATTERN_ROTATION = -5; // Kemiringan motif (derajat)
const SLOT_PATTERN_OPACITY = 0.8; // Opasitas keseluruhan motif (0-1)
const SLOT_CAR_BAY_WIDTH = 30; // Lebar tiap bay mobil (unit SVG)
const SLOT_CAR_BAY_HEIGHT = 40; // Tinggi bay mobil (unit SVG)
const SLOT_MOTOR_BAY_WIDTH = 16; // Lebar tiap bay motor (unit SVG)
const SLOT_MOTOR_BAY_HEIGHT = 30; // Tinggi bay motor (unit SVG)
const SLOT_LINE_OPACITY_CAR = 0.30; // Opasitas garis bay mobil (0-1)
const SLOT_LINE_OPACITY_MOTOR = 0.20; // Opasitas garis bay motor (0-1, lebih redup dari mobil)
const SLOT_VEHICLE_MAX_OPACITY = 0.55; // Opasitas puncak kendaraan saat muncul (0-1)
const SLOT_FADE_DURATION = 9000; // Siklus muncul-hilang kendaraan (ms) — makin besar makin pelan
const SLOT_FADE_GROUPS = 3; // Jumlah grup fase kendaraan (1 shared value per grup)
const SLOT_DRIFT_CAR_DURATION = 24000; // Durasi geser 1 bay mobil (ms) — makin besar makin pelan
const SLOT_DRIFT_MOTOR_DURATION = 14000; // Durasi geser 1 bay motor (ms) — makin besar makin pelan
const SLOT_VEHICLE_SIDE_MARGIN = 3; // Margin minimal sisi kiri/kanan kendaraan terhadap garis bay (unit SVG)
const SLOT_VEHICLE_BACK_MARGIN = 3; // Margin minimal kendaraan terhadap garis belakang bay (unit SVG)
const SLOT_CAR_WIDTH = 20; // Lebar badan mobil (unit SVG)
const SLOT_CAR_HEIGHT = 32; // Panjang badan mobil (unit SVG)
const SLOT_MOTOR_WIDTH = 5; // Lebar kapsul motor (unit SVG)
const SLOT_MOTOR_HANDLEBAR_WIDTH = 9; // Lebar setang motor (unit SVG, cukup margin >= 3 di bay 16)
const SLOT_MOTOR_HEIGHT = 20; // Panjang kapsul motor (unit SVG)
const SLOT_LANE_GAP = 24; // Jarak jalur kosong antara baris mobil dan baris motor (unit SVG)
const SLOT_DEFAULT_MAX_BOTTOM = 130; // Batas bawah default motif sebelum teks E-PARKIR (px)

if (SLOT_CAR_WIDTH + 2 * SLOT_VEHICLE_SIDE_MARGIN > SLOT_CAR_BAY_WIDTH) {
  console.warn(
    `[OrangeWaveBackground] Lebar mobil (${SLOT_CAR_WIDTH}) + 2x margin (${SLOT_VEHICLE_SIDE_MARGIN}) melebihi lebar bay mobil (${SLOT_CAR_BAY_WIDTH}).`
  );
}
if (
  SLOT_MOTOR_HANDLEBAR_WIDTH + 2 * SLOT_VEHICLE_SIDE_MARGIN >
  SLOT_MOTOR_BAY_WIDTH
) {
  console.warn(
    `[OrangeWaveBackground] Lebar setang motor (${SLOT_MOTOR_HANDLEBAR_WIDTH}) + 2x margin (${SLOT_VEHICLE_SIDE_MARGIN}) melebihi lebar bay motor (${SLOT_MOTOR_BAY_WIDTH}).`
  );
}

const CAR_OCCUPIED_BAYS = [1, 3, 4, 7, 9, 11, 13, 15, 17, 19, 21] as const;
const MOTOR_OCCUPIED_BAYS = [
  0, 2, 4, 6, 9, 11, 14, 16, 18, 21, 23, 26, 29, 32, 35, 38,
] as const;

function getBayRect(row: 'car' | 'motor', index: number) {
  const s = SLOT_PATTERN_SCALE;
  const bayWidth =
    (row === 'car' ? SLOT_CAR_BAY_WIDTH : SLOT_MOTOR_BAY_WIDTH) * s;
  const bayHeight =
    (row === 'car' ? SLOT_CAR_BAY_HEIGHT : SLOT_MOTOR_BAY_HEIGHT) * s;
  const y =
    row === 'car'
      ? 8 * s
      : (8 + SLOT_CAR_BAY_HEIGHT + SLOT_LANE_GAP) * s;
  return {
    x: index * bayWidth,
    y,
    width: bayWidth,
    height: bayHeight,
  };
}

function buildSineWavePath(
  cycles: number,
  baseY: number,
  amplitude: number,
  bottomY: number
): string {
  const width = cycles * WAVE_UNIT_PERIOD;
  const step = 8;
  let d = '';
  for (let x = 0; x <= width; x += step) {
    const y =
      baseY + amplitude * Math.sin((2 * Math.PI * x) / WAVE_UNIT_PERIOD);
    d += `${x === 0 ? 'M' : 'L'}${x},${y.toFixed(2)} `;
  }
  return `${d}L${width},${bottomY} L0,${bottomY} Z`;
}

const WAVE_MID_PATH = buildSineWavePath(
  3,
  WAVE_MID_BASE_Y,
  WAVE_MID_AMPLITUDE,
  WAVE_MID_CANVAS_HEIGHT
);
const WAVE_FRONT_PATH = buildSineWavePath(
  2,
  44,
  WAVE_FRONT_AMPLITUDE,
  WAVE_HEADER_STRIP_HEIGHT
);
const WAVE_BOTTOM_PATH = buildSineWavePath(
  2,
  62,
  WAVE_BOTTOM_AMPLITUDE,
  WAVE_BOTTOM_STRIP_HEIGHT
);

interface OrangeWaveBackgroundProps {
  animated?: boolean;
  slotMaxBottom?: number;
}

interface ParkingSlotPatternProps {
  stageWidth: number;
  maxBottom: number;
  lineColor: string;
  vehicleColor: string;
  windshieldColor: string;
  fadeHeaderColors: readonly [string, string];
  shouldAnimate: boolean;
}

function ParkingSlotPattern({
  stageWidth,
  maxBottom,
  lineColor,
  vehicleColor,
  windshieldColor,
  fadeHeaderColors,
  shouldAnimate,
}: ParkingSlotPatternProps) {
  const carDriftX = useSharedValue(0);
  const motorDriftX = useSharedValue(0);
  const fadeGroup0 = useSharedValue(
    shouldAnimate ? 0 : SLOT_VEHICLE_MAX_OPACITY
  );
  const fadeGroup1 = useSharedValue(
    shouldAnimate ? 0 : SLOT_VEHICLE_MAX_OPACITY
  );
  const fadeGroup2 = useSharedValue(
    shouldAnimate ? 0 : SLOT_VEHICLE_MAX_OPACITY
  );

  useEffect(() => {
    const fadeValues = [fadeGroup0, fadeGroup1, fadeGroup2];

    if (!shouldAnimate) {
      cancelAnimation(carDriftX);
      cancelAnimation(motorDriftX);
      carDriftX.value = 0;
      motorDriftX.value = 0;
      fadeValues.forEach((fv) => {
        cancelAnimation(fv);
        fv.value = SLOT_VEHICLE_MAX_OPACITY;
      });
      return;
    }

    carDriftX.value = 0;
    carDriftX.value = withRepeat(
      withTiming(-SLOT_CAR_BAY_WIDTH * SLOT_PATTERN_SCALE, {
        duration: SLOT_DRIFT_CAR_DURATION,
        easing: Easing.linear,
      }),
      -1,
      false
    );

    motorDriftX.value = 0;
    motorDriftX.value = withRepeat(
      withTiming(-SLOT_MOTOR_BAY_WIDTH * SLOT_PATTERN_SCALE, {
        duration: SLOT_DRIFT_MOTOR_DURATION,
        easing: Easing.linear,
      }),
      -1,
      false
    );

    const groupStagger = Math.round(SLOT_FADE_DURATION / SLOT_FADE_GROUPS);
    fadeValues.forEach((fv, idx) => {
      fv.value = 0;
      fv.value = withDelay(
        idx * groupStagger,
        withRepeat(
          withSequence(
            withTiming(SLOT_VEHICLE_MAX_OPACITY, {
              duration: SLOT_FADE_DURATION / 2,
              easing: Easing.inOut(Easing.sin),
            }),
            withTiming(0, {
              duration: SLOT_FADE_DURATION / 2,
              easing: Easing.inOut(Easing.sin),
            })
          ),
          -1,
          false
        )
      );
    });

    return () => {
      cancelAnimation(carDriftX);
      cancelAnimation(motorDriftX);
      fadeValues.forEach((fv) => cancelAnimation(fv));
    };
  }, [shouldAnimate, carDriftX, motorDriftX, fadeGroup0, fadeGroup1, fadeGroup2]);

  const carRowStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: carDriftX.value }],
  }));
  const motorRowStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: motorDriftX.value }],
  }));
  const group0Style = useAnimatedStyle(() => ({ opacity: fadeGroup0.value }));
  const group1Style = useAnimatedStyle(() => ({ opacity: fadeGroup1.value }));
  const group2Style = useAnimatedStyle(() => ({ opacity: fadeGroup2.value }));
  const groupStyles = [group0Style, group1Style, group2Style];

  const s = SLOT_PATTERN_SCALE;
  const svgWidth = Math.ceil(stageWidth) + 220;
  const svgHeight = Math.ceil(
    (8 + SLOT_CAR_BAY_HEIGHT + SLOT_LANE_GAP + SLOT_MOTOR_BAY_HEIGHT + 16) * s
  );

  const carBaySample = getBayRect('car', 0);
  const motorBaySample = getBayRect('motor', 0);
  const carBayCount = Math.ceil(svgWidth / carBaySample.width) + 2;
  const motorBayCount = Math.ceil(svgWidth / motorBaySample.width) + 2;
  const carRowWidth = carBayCount * carBaySample.width;
  const motorRowWidth = motorBayCount * motorBaySample.width;

  const visibleCarBays = CAR_OCCUPIED_BAYS.filter((idx) => idx < carBayCount);
  const visibleMotorBays = MOTOR_OCCUPIED_BAYS.filter(
    (idx) => idx < motorBayCount
  );

  const carW = SLOT_CAR_WIDTH * s;
  const carH = SLOT_CAR_HEIGHT * s;
  const carBackMargin = SLOT_VEHICLE_BACK_MARGIN * s;
  const windshieldW = 14 * s;
  const windshieldH = 7 * s;

  const motorW = SLOT_MOTOR_WIDTH * s;
  const motorH = SLOT_MOTOR_HEIGHT * s;
  const motorHandleW = SLOT_MOTOR_HANDLEBAR_WIDTH * s;
  const motorHandleH = 1.8 * s;
  const motorBackMargin = SLOT_VEHICLE_BACK_MARGIN * s;

  return (
    <View
      pointerEvents="none"
      style={[
        styles.slotClipWrap,
        { height: maxBottom, opacity: SLOT_PATTERN_OPACITY },
        Platform.OS === 'web'
          ? ({
              maskImage:
                'linear-gradient(to bottom, rgba(0,0,0,1) 42%, rgba(0,0,0,0) 100%)',
              WebkitMaskImage:
                'linear-gradient(to bottom, rgba(0,0,0,1) 42%, rgba(0,0,0,0) 100%)',
            } as ViewStyle)
          : null,
      ]}
    >
      <View
        style={{
          width: svgWidth,
          height: svgHeight,
          transform: [
            { translateX: -36 },
            { translateY: 6 },
            { rotate: `${SLOT_PATTERN_ROTATION}deg` },
          ],
          transformOrigin: 'top left',
        }}
      >
        {/* Baris Mobil: garis marka + 3 grup fase mobil dalam SATU Animated.View */}
        <Animated.View
          style={[
            StyleSheet.absoluteFill,
            { width: carRowWidth, height: svgHeight },
            carRowStyle,
          ]}
        >
          <Svg
            width={carRowWidth}
            height={svgHeight}
            viewBox={`0 0 ${carRowWidth} ${svgHeight}`}
          >
            <G opacity={SLOT_LINE_OPACITY_CAR}>
              <Line
                x1={0}
                y1={carBaySample.y}
                x2={carRowWidth}
                y2={carBaySample.y}
                stroke={lineColor}
                strokeWidth={1.4 * s}
              />
              {Array.from({ length: carBayCount + 1 }, (_, idx) => {
                const bay = getBayRect('car', idx);
                return (
                  <Line
                    key={`car-sep-${idx}`}
                    x1={bay.x}
                    y1={bay.y}
                    x2={bay.x}
                    y2={bay.y + bay.height}
                    stroke={lineColor}
                    strokeWidth={1.4 * s}
                  />
                );
              })}
            </G>
          </Svg>

          {[0, 1, 2].map((groupIdx) => (
            <Animated.View
              key={`car-group-${groupIdx}`}
              style={[StyleSheet.absoluteFill, groupStyles[groupIdx]]}
            >
              <Svg
                width={carRowWidth}
                height={svgHeight}
                viewBox={`0 0 ${carRowWidth} ${svgHeight}`}
              >
                {visibleCarBays
                  .filter((_, i) => i % SLOT_FADE_GROUPS === groupIdx)
                  .map((bayIdx) => {
                    const bay = getBayRect('car', bayIdx);
                    const carX = bay.x + (bay.width - carW) / 2;
                    const carY = bay.y + carBackMargin;
                    return (
                      <G key={`car-v-${bayIdx}`}>
                        <Rect
                          x={carX}
                          y={carY}
                          width={carW}
                          height={carH}
                          rx={7 * s}
                          fill={vehicleColor}
                        />
                        <Rect
                          x={carX + (carW - windshieldW) / 2}
                          y={carY + 3.5 * s}
                          width={windshieldW}
                          height={windshieldH}
                          rx={2 * s}
                          fill={windshieldColor}
                        />
                      </G>
                    );
                  })}
              </Svg>
            </Animated.View>
          ))}
        </Animated.View>

        {/* Baris Motor: garis marka + 3 grup fase motor dalam SATU Animated.View */}
        <Animated.View
          style={[
            StyleSheet.absoluteFill,
            { width: motorRowWidth, height: svgHeight },
            motorRowStyle,
          ]}
        >
          <Svg
            width={motorRowWidth}
            height={svgHeight}
            viewBox={`0 0 ${motorRowWidth} ${svgHeight}`}
          >
            <G opacity={SLOT_LINE_OPACITY_MOTOR}>
              <Line
                x1={0}
                y1={motorBaySample.y + motorBaySample.height}
                x2={motorRowWidth}
                y2={motorBaySample.y + motorBaySample.height}
                stroke={lineColor}
                strokeWidth={1.4 * s}
              />
              {Array.from({ length: motorBayCount + 1 }, (_, idx) => {
                const bay = getBayRect('motor', idx);
                return (
                  <Line
                    key={`motor-sep-${idx}`}
                    x1={bay.x}
                    y1={bay.y}
                    x2={bay.x}
                    y2={bay.y + bay.height}
                    stroke={lineColor}
                    strokeWidth={1.4 * s}
                  />
                );
              })}
            </G>
          </Svg>

          {[0, 1, 2].map((groupIdx) => (
            <Animated.View
              key={`motor-group-${groupIdx}`}
              style={[StyleSheet.absoluteFill, groupStyles[groupIdx]]}
            >
              <Svg
                width={motorRowWidth}
                height={svgHeight}
                viewBox={`0 0 ${motorRowWidth} ${svgHeight}`}
              >
                {visibleMotorBays
                  .filter((_, i) => i % SLOT_FADE_GROUPS === groupIdx)
                  .map((bayIdx) => {
                    const bay = getBayRect('motor', bayIdx);
                    const cx = bay.x + bay.width / 2;
                    const bodyX = bay.x + (bay.width - motorW) / 2;
                    const bodyY =
                      bay.y + bay.height - motorBackMargin - motorH;
                    const handleX = bay.x + (bay.width - motorHandleW) / 2;
                    const handleY =
                      bay.y + bay.height - motorBackMargin - motorHandleH - 1.5 * s;
                    return (
                      <G key={`motor-v-${bayIdx}`}>
                        <Rect
                          x={bodyX}
                          y={bodyY}
                          width={motorW}
                          height={motorH}
                          rx={2.5 * s}
                          fill={vehicleColor}
                        />
                        <Rect
                          x={handleX}
                          y={handleY}
                          width={motorHandleW}
                          height={motorHandleH}
                          rx={0.9 * s}
                          fill={vehicleColor}
                        />
                      </G>
                    );
                  })}
              </Svg>
            </Animated.View>
          ))}
        </Animated.View>
      </View>

      {/* Native soft bottom fade before E-PARKIR · FT UNMUL */}
      {Platform.OS !== 'web' ? (
        <LinearGradient
          pointerEvents="none"
          colors={['rgba(207, 72, 7, 0)', fadeHeaderColors[0]]}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={styles.slotBottomFade}
        />
      ) : null}
    </View>
  );
}

interface FloatingOrbProps {
  id: string;
  size: number;
  top: DimensionValue;
  left: DimensionValue;
  color: string;
  opacity: number;
  dx: number;
  dy: number;
  breathScale: number;
  minOpacity: number;
  cycleMsX: number;
  cycleMsY: number;
  cycleMsBreath: number;
  delayMs: number;
  shouldAnimate: boolean;
}

function FloatingOrb({
  id,
  size,
  top,
  left,
  color,
  opacity,
  dx,
  dy,
  breathScale,
  minOpacity,
  cycleMsX,
  cycleMsY,
  cycleMsBreath,
  delayMs,
  shouldAnimate,
}: FloatingOrbProps) {
  const tx = useSharedValue(0);
  const ty = useSharedValue(0);
  const scale = useSharedValue(1);
  const fade = useSharedValue(1);

  useEffect(() => {
    if (!shouldAnimate) {
      cancelAnimation(tx);
      cancelAnimation(ty);
      cancelAnimation(scale);
      cancelAnimation(fade);
      tx.value = 0;
      ty.value = 0;
      scale.value = 1;
      fade.value = 1;
      return;
    }

    tx.value = withDelay(
      delayMs,
      withRepeat(
        withSequence(
          withTiming(dx, {
            duration: cycleMsX / 2,
            easing: Easing.inOut(Easing.sin),
          }),
          withTiming(-dx * ORB_RETURN_RATIO, {
            duration: cycleMsX / 2,
            easing: Easing.inOut(Easing.sin),
          })
        ),
        -1,
        true
      )
    );
    ty.value = withDelay(
      delayMs / 2,
      withRepeat(
        withSequence(
          withTiming(dy, {
            duration: cycleMsY / 2,
            easing: Easing.inOut(Easing.sin),
          }),
          withTiming(-dy * ORB_RETURN_RATIO, {
            duration: cycleMsY / 2,
            easing: Easing.inOut(Easing.sin),
          })
        ),
        -1,
        true
      )
    );
    scale.value = withDelay(
      delayMs,
      withRepeat(
        withSequence(
          withTiming(breathScale, {
            duration: cycleMsBreath / 2,
            easing: Easing.inOut(Easing.sin),
          }),
          withTiming(1, {
            duration: cycleMsBreath / 2,
            easing: Easing.inOut(Easing.sin),
          })
        ),
        -1,
        false
      )
    );
    fade.value = withDelay(
      delayMs / 2,
      withRepeat(
        withSequence(
          withTiming(minOpacity, {
            duration: cycleMsBreath / 2,
            easing: Easing.inOut(Easing.sin),
          }),
          withTiming(1, {
            duration: cycleMsBreath / 2,
            easing: Easing.inOut(Easing.sin),
          })
        ),
        -1,
        false
      )
    );

    return () => {
      cancelAnimation(tx);
      cancelAnimation(ty);
      cancelAnimation(scale);
      cancelAnimation(fade);
    };
  }, [
    shouldAnimate,
    dx,
    dy,
    breathScale,
    minOpacity,
    cycleMsX,
    cycleMsY,
    cycleMsBreath,
    delayMs,
    tx,
    ty,
    scale,
    fade,
  ]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: fade.value,
    transform: [
      { translateX: tx.value },
      { translateY: ty.value },
      { scale: scale.value },
    ],
  }));

  const half = size / 2;

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        {
          position: 'absolute',
          top,
          left,
          width: size,
          height: size,
          marginLeft: -half,
          marginTop: -half,
        },
        animatedStyle,
      ]}
    >
      <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <Defs>
          <RadialGradient id={id} cx="50%" cy="50%" r="50%">
            <Stop offset="0%" stopColor={color} stopOpacity={opacity} />
            <Stop
              offset="55%"
              stopColor={color}
              stopOpacity={opacity * ORB_EDGE_STOP_RATIO}
            />
            <Stop offset="100%" stopColor={color} stopOpacity="0" />
          </RadialGradient>
        </Defs>
        <Circle cx={half} cy={half} r={half} fill={`url(#${id})`} />
      </Svg>
    </Animated.View>
  );
}

export function OrangeWaveBackground({
  animated = false,
  slotMaxBottom = SLOT_DEFAULT_MAX_BOTTOM,
}: OrangeWaveBackgroundProps) {
  const { isDark, palette } = useApp();
  const {
    waveTopGradient,
    waveBackColor,
    waveBackOpacity,
    waveBottomColor,
    waveBottomOpacity,
    orbColors,
    orbOpacities,
    slotLine,
    slotVehicle,
    slotWindshield,
  } = palette.loginGlass;
  const peakOrbOpacity = isDark
    ? ORB_PEAK_OPACITY_DARK
    : ORB_PEAK_OPACITY_LIGHT;
  const reducedMotion = Boolean(useReducedMotion());
  const [stageWidth, setStageWidth] = useState(390);
  const [isFocused, setIsFocused] = useState(true);
  const [isAppActive, setIsAppActive] = useState(
    AppState.currentState === 'active'
  );

  useFocusEffect(
    useCallback(() => {
      setIsFocused(true);
      return () => {
        setIsFocused(false);
      };
    }, [])
  );

  useEffect(() => {
    const sub = AppState.addEventListener('change', (nextState) => {
      setIsAppActive(nextState === 'active');
    });
    return () => {
      sub.remove();
    };
  }, []);

  const shouldAnimate = animated && isFocused && isAppActive && !reducedMotion;
  const midWavelength = stageWidth * WAVE_MID_WAVELENGTH;

  const midWaveX = useSharedValue(0);
  const midWaveY = useSharedValue(0);
  const frontWaveX = useSharedValue(-stageWidth);
  const frontWaveY = useSharedValue(0);
  const bottomWaveX = useSharedValue(0);

  useEffect(() => {
    if (!shouldAnimate || stageWidth <= 0) {
      cancelAnimation(midWaveX);
      cancelAnimation(midWaveY);
      cancelAnimation(frontWaveX);
      cancelAnimation(frontWaveY);
      cancelAnimation(bottomWaveX);
      midWaveX.value = 0;
      midWaveY.value = 0;
      frontWaveX.value = 0;
      frontWaveY.value = 0;
      bottomWaveX.value = 0;
      return;
    }

    midWaveX.value = 0;
    midWaveX.value = withRepeat(
      withTiming(-midWavelength, {
        duration: WAVE_MID_DURATION,
        easing: Easing.linear,
      }),
      -1,
      false
    );

    midWaveY.value = withRepeat(
      withSequence(
        withTiming(-WAVE_MID_BOB_AMPLITUDE, {
          duration: WAVE_MID_BOB_DURATION / 2,
          easing: Easing.inOut(Easing.sin),
        }),
        withTiming(WAVE_MID_BOB_AMPLITUDE, {
          duration: WAVE_MID_BOB_DURATION / 2,
          easing: Easing.inOut(Easing.sin),
        })
      ),
      -1,
      true
    );

    frontWaveX.value = -stageWidth;
    frontWaveX.value = withRepeat(
      withTiming(0, {
        duration: WAVE_FRONT_DURATION,
        easing: Easing.linear,
      }),
      -1,
      false
    );

    frontWaveY.value = withRepeat(
      withSequence(
        withTiming(-WAVE_FRONT_BOB_AMPLITUDE, {
          duration: WAVE_FRONT_BOB_DURATION / 2,
          easing: Easing.inOut(Easing.sin),
        }),
        withTiming(WAVE_FRONT_BOB_AMPLITUDE, {
          duration: WAVE_FRONT_BOB_DURATION / 2,
          easing: Easing.inOut(Easing.sin),
        })
      ),
      -1,
      true
    );

    bottomWaveX.value = 0;
    bottomWaveX.value = withRepeat(
      withTiming(-stageWidth, {
        duration: WAVE_BOTTOM_DURATION,
        easing: Easing.linear,
      }),
      -1,
      false
    );

    return () => {
      cancelAnimation(midWaveX);
      cancelAnimation(midWaveY);
      cancelAnimation(frontWaveX);
      cancelAnimation(frontWaveY);
      cancelAnimation(bottomWaveX);
    };
  }, [
    shouldAnimate,
    stageWidth,
    midWavelength,
    midWaveX,
    midWaveY,
    frontWaveX,
    frontWaveY,
    bottomWaveX,
  ]);

  const midWaveStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: midWaveX.value },
      { translateY: midWaveY.value },
    ],
  }));

  const frontWaveStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: frontWaveX.value },
      { translateY: frontWaveY.value },
    ],
  }));

  const bottomWaveStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: bottomWaveX.value }],
  }));

  const doubleWidth = stageWidth * 2;
  const midTripleWidth = midWavelength * 3;
  const orbIndices = Array.from({ length: ORB_COUNT }, (_, i) => i);

  return (
    <View
      pointerEvents="none"
      onLayout={(e) => {
        const w = Math.round(e.nativeEvent.layout.width);
        if (w > 0 && w !== stageWidth) setStageWidth(w);
      }}
      style={styles.root}
    >
      {/* 3 soft radial orange light orbs behind the login glass card */}
      {orbIndices.map((index) => (
        <FloatingOrb
          key={`orbGrad${index + 1}`}
          id={`orbGrad${index + 1}`}
          size={ORB_SIZE[index]}
          top={ORB_POSITIONS[index].top}
          left={ORB_POSITIONS[index].left}
          color={orbColors[index]}
          opacity={Math.min(orbOpacities[index], peakOrbOpacity)}
          dx={ORB_DISTANCE_X[index]}
          dy={ORB_DISTANCE_Y[index]}
          breathScale={ORB_BREATH_SCALE[index]}
          minOpacity={ORB_MIN_FADE_OPACITY[index]}
          cycleMsX={ORB_DURATION_X[index]}
          cycleMsY={ORB_DURATION_Y[index]}
          cycleMsBreath={ORB_DURATION_BREATH[index]}
          delayMs={ORB_DELAY[index]}
          shouldAnimate={shouldAnimate}
        />
      ))}

      {/* Top orange gradient header (~330px) with slot pattern + two seamless wave layers */}
      <View style={styles.headerBlock}>
        <LinearGradient
          colors={[...waveTopGradient]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
        />

        {SHOW_SLOT_PATTERN ? (
          <ParkingSlotPattern
            stageWidth={stageWidth}
            maxBottom={slotMaxBottom}
            lineColor={slotLine}
            vehicleColor={slotVehicle}
            windshieldColor={slotWindshield}
            fadeHeaderColors={waveTopGradient}
            shouldAnimate={shouldAnimate}
          />
        ) : null}

        {/* Mid dark-orange wave layer (wavy top edge, no straight lines, moving left) */}
        <Animated.View
          style={[
            styles.midWaveWrap,
            { width: midTripleWidth },
            midWaveStyle,
          ]}
        >
          <Svg
            width={midTripleWidth}
            height={WAVE_MID_CANVAS_HEIGHT}
            viewBox={`0 0 1200 ${WAVE_MID_CANVAS_HEIGHT}`}
            preserveAspectRatio="none"
          >
            <Path
              d={WAVE_MID_PATH}
              fill={waveBackColor}
              fillOpacity={Math.min(1, waveBackOpacity * WAVE_MID_OPACITY)}
            />
          </Svg>
        </Animated.View>

        {/* Front wave layer (page background color moving right + subtle vertical bob) */}
        <Animated.View
          style={[
            styles.frontWaveWrap,
            { width: doubleWidth },
            frontWaveStyle,
          ]}
        >
          <Svg
            width={doubleWidth}
            height={WAVE_HEADER_STRIP_HEIGHT}
            viewBox={`0 0 800 ${WAVE_HEADER_STRIP_HEIGHT}`}
            preserveAspectRatio="none"
          >
            <Path d={WAVE_FRONT_PATH} fill={palette.background} />
          </Svg>
        </Animated.View>
      </View>

      {/* Bottom subtle wave moving very slowly */}
      <Animated.View
        style={[
          styles.bottomWaveWrap,
          { width: doubleWidth },
          bottomWaveStyle,
        ]}
      >
        <Svg
          width={doubleWidth}
          height={WAVE_BOTTOM_STRIP_HEIGHT}
          viewBox={`0 0 800 ${WAVE_BOTTOM_STRIP_HEIGHT}`}
          preserveAspectRatio="none"
        >
          <Path
            d={WAVE_BOTTOM_PATH}
            fill={waveBottomColor}
            fillOpacity={waveBottomOpacity}
          />
        </Svg>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    overflow: 'hidden',
  },
  headerBlock: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: WAVE_HEADER_HEIGHT,
    overflow: 'hidden',
  },
  slotClipWrap: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    overflow: 'hidden',
  },
  slotBottomFade: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 36,
  },
  midWaveWrap: {
    position: 'absolute',
    top: WAVE_MID_TOP - WAVE_MID_BASE_Y,
    left: 0,
    height: WAVE_MID_CANVAS_HEIGHT,
  },
  frontWaveWrap: {
    position: 'absolute',
    bottom: -6,
    left: 0,
    height: WAVE_HEADER_STRIP_HEIGHT,
  },
  bottomWaveWrap: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    height: WAVE_BOTTOM_STRIP_HEIGHT,
  },
});
