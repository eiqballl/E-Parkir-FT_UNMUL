import { MaterialIcons } from '@expo/vector-icons';
import React, { ComponentRef, useEffect, useRef, useState } from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import Svg, {
  Circle,
  Defs,
  G,
  Line,
  LinearGradient,
  Path,
  Polygon,
  Rect,
  Stop,
  Text as SvgText,
} from 'react-native-svg';
import { FontFamily, Radius } from '../constants/theme';
import { useApp } from '../context/AppContext';
import { getStatusVisual } from '../data/parkingData';
import { ParkingArea, VehicleFilter } from '../types/parking';
import { LiquidGlassSurface } from './LiquidGlassSurface';

const MIN_ZOOM = 1;
const MAX_ZOOM = 2.4;
const ZOOM_STEP = 0.45;

interface CampusMap2DProps {
  areas: ParkingArea[];
  selectedAreaId: string;
  onSelectArea: (areaId: string) => void;
  vehicleFilter?: VehicleFilter;
}

interface ZoneGeometry {
  areaId: string;
  points: string;
  stallLines: [number, number, number, number][];
  badgeLeftPct: `${number}%`;
  badgeTopPct: `${number}%`;
}

// Koordinat presisi 6 area parkir FT Unmul (Gedung C kiri-atas, Gedung D kanan-atas, Masjaya kanan-bawah)
const ZONE_GEOMETRIES: ZoneGeometry[] = [
  {
    areaId: 'gedung-c-motor',
    points: '128,36 140,48 86,96 106,138 148,144 144,160 94,154 54,110 56,70 100,32',
    stallLines: [
      [74, 62, 82, 70],
      [62, 78, 72, 85],
      [58, 98, 69, 98],
      [74, 126, 83, 119],
      [106, 149, 108, 139],
      [126, 154, 128, 143],
    ],
    badgeLeftPct: '19%',
    badgeTopPct: '29%',
  },
  {
    areaId: 'gedung-c-mobil',
    points: '138,100 160,122 126,154 104,132',
    stallLines: [
      [120, 117, 130, 127],
      [130, 108, 140, 118],
      [111, 126, 121, 136],
    ],
    badgeLeftPct: '37%',
    badgeTopPct: '41%',
  },
  {
    areaId: 'gedung-d-motor',
    points: '176,104 196,88 224,122 204,138',
    stallLines: [
      [184, 98, 193, 91],
      [194, 110, 203, 103],
      [204, 122, 213, 115],
    ],
    badgeLeftPct: '56%',
    badgeTopPct: '36%',
  },
  {
    areaId: 'gedung-d-mobil',
    points: '244,104 294,134 276,154 266,146 250,164 226,142',
    stallLines: [
      [242, 114, 234, 123],
      [256, 124, 248, 133],
      [272, 134, 264, 143],
    ],
    badgeLeftPct: '74%',
    badgeTopPct: '43%',
  },
  {
    areaId: 'masjaya-motor',
    points: '204,164 222,180 176,226 158,210',
    stallLines: [
      [194, 174, 203, 182],
      [182, 186, 191, 194],
      [170, 198, 179, 206],
    ],
    badgeLeftPct: '52%',
    badgeTopPct: '62%',
  },
  {
    areaId: 'masjaya-mobil',
    points: '264,208 282,226 236,272 218,254',
    stallLines: [
      [254, 218, 263, 226],
      [242, 230, 251, 238],
      [230, 242, 239, 250],
    ],
    badgeLeftPct: '71%',
    badgeTopPct: '76%',
  },
];

function HippedRoofBuilding({
  cx,
  cy,
  width,
  height,
  rotateDeg,
  title,
  shadowColor,
  strokeColor,
}: {
  cx: number;
  cy: number;
  width: number;
  height: number;
  rotateDeg: number;
  title: string;
  shadowColor: string;
  strokeColor: string;
}) {
  const x = cx - width / 2;
  const y = cy - height / 2;
  const ridgeInset = height * 0.48;
  const rx1 = x + ridgeInset;
  const rx2 = x + width - ridgeInset;

  return (
    <G>
      <G transform={`rotate(${rotateDeg} ${cx} ${cy})`}>
        {/* Building Ground Shadow */}
        <Rect
          x={x + 3}
          y={y + 5}
          width={width}
          height={height}
          rx="6"
          fill={shadowColor}
        />
        {/* Main Hipped Roof Body */}
        <Rect
          x={x}
          y={y}
          width={width}
          height={height}
          rx="6"
          fill="url(#bldgRoof)"
          stroke={strokeColor}
          strokeWidth="1.2"
        />
        {/* Architectural Roof Ridges */}
        <Line
          x1={rx1}
          y1={cy}
          x2={rx2}
          y2={cy}
          stroke="rgba(255,255,255,0.28)"
          strokeWidth="1.4"
        />
        <Line
          x1={x + 3}
          y1={y + 3}
          x2={rx1}
          y2={cy}
          stroke="rgba(255,255,255,0.20)"
          strokeWidth="1"
        />
        <Line
          x1={x + 3}
          y1={y + height - 3}
          x2={rx1}
          y2={cy}
          stroke="rgba(255,255,255,0.20)"
          strokeWidth="1"
        />
        <Line
          x1={x + width - 3}
          y1={y + 3}
          x2={rx2}
          y2={cy}
          stroke="rgba(255,255,255,0.20)"
          strokeWidth="1"
        />
        <Line
          x1={x + width - 3}
          y1={y + height - 3}
          x2={rx2}
          y2={cy}
          stroke="rgba(255,255,255,0.20)"
          strokeWidth="1"
        />
      </G>

      {/* Upright Building Label */}
      <SvgText
        x={cx}
        y={cy + 3.5}
        fill="#FFFFFF"
        fontSize="10"
        fontWeight="800"
        textAnchor="middle"
      >
        {title}
      </SvgText>
    </G>
  );
}

export function CampusMap2D({
  areas,
  selectedAreaId,
  onSelectArea,
  vehicleFilter,
}: CampusMap2DProps) {
  const { isDark, palette } = useApp();
  const reducedMotion = useReducedMotion();
  const canvasRef = useRef<ComponentRef<typeof View>>(null);
  const [zoomDisplay, setZoomDisplay] = useState(1);

  const canvasW = useSharedValue(340);
  const canvasH = useSharedValue(302);
  const scaleSV = useSharedValue(1);
  const savedScaleSV = useSharedValue(1);
  const txSV = useSharedValue(0);
  const tySV = useSharedValue(0);
  const savedTxSV = useSharedValue(0);
  const savedTySV = useSharedValue(0);
  const pinchStartScale = useSharedValue(1);
  const pinchStartTx = useSharedValue(0);
  const pinchStartTy = useSharedValue(0);

  const clampPan = (val: number, scale: number, size: number) => {
    'worklet';
    const maxOffset = Math.max(0, ((scale - 1) * size) / 2);
    return Math.max(-maxOffset, Math.min(maxOffset, val));
  };

  const applyZoomTarget = (
    nextZoom: number,
    focalX?: number,
    focalY?: number,
    immediate = false
  ) => {
    const w = canvasW.get();
    const h = canvasH.get();
    const prevZoom = savedScaleSV.get();
    const clampedZoom = Math.max(
      MIN_ZOOM,
      Math.min(MAX_ZOOM, Number(nextZoom.toFixed(2)))
    );

    let nextTx = savedTxSV.get();
    let nextTy = savedTySV.get();
    if (
      clampedZoom > 1.01 &&
      focalX !== undefined &&
      focalY !== undefined &&
      prevZoom > 0
    ) {
      const ratio = clampedZoom / prevZoom;
      const dx = focalX - w / 2;
      const dy = focalY - h / 2;
      nextTx = dx - ratio * (dx - nextTx);
      nextTy = dy - ratio * (dy - nextTy);
    }

    const maxTx = Math.max(0, ((clampedZoom - 1) * w) / 2);
    const maxTy = Math.max(0, ((clampedZoom - 1) * h) / 2);
    nextTx =
      clampedZoom <= 1.01
        ? 0
        : Math.max(-maxTx, Math.min(maxTx, nextTx));
    nextTy =
      clampedZoom <= 1.01
        ? 0
        : Math.max(-maxTy, Math.min(maxTy, nextTy));

    savedScaleSV.set(clampedZoom);
    savedTxSV.set(nextTx);
    savedTySV.set(nextTy);
    setZoomDisplay(clampedZoom);

    if (reducedMotion || immediate) {
      scaleSV.set(clampedZoom);
      txSV.set(nextTx);
      tySV.set(nextTy);
    } else {
      scaleSV.set(withSpring(clampedZoom, { damping: 20, stiffness: 260 }));
      txSV.set(withSpring(nextTx, { damping: 20, stiffness: 260 }));
      tySV.set(withSpring(nextTy, { damping: 20, stiffness: 260 }));
    }
  };

  const wheelHandlerRef = useRef<
    (delta: number, fx: number, fy: number) => void
  >(() => {});

  const pinchGesture = Gesture.Pinch()
    .onStart(() => {
      pinchStartScale.value = savedScaleSV.value;
      pinchStartTx.value = savedTxSV.value;
      pinchStartTy.value = savedTySV.value;
    })
    .onUpdate((e) => {
      const next = Math.max(
        MIN_ZOOM,
        Math.min(MAX_ZOOM, pinchStartScale.value * e.scale)
      );
      const ratio = next / pinchStartScale.value;
      const dx = e.focalX - canvasW.value / 2;
      const dy = e.focalY - canvasH.value / 2;
      scaleSV.value = next;
      txSV.value = clampPan(
        dx - ratio * (dx - pinchStartTx.value),
        next,
        canvasW.value
      );
      tySV.value = clampPan(
        dy - ratio * (dy - pinchStartTy.value),
        next,
        canvasH.value
      );
    })
    .onEnd(() => {
      const finalScale =
        scaleSV.value < 1.05
          ? 1
          : Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, scaleSV.value));
      const finalTx =
        finalScale === 1
          ? 0
          : clampPan(txSV.value, finalScale, canvasW.value);
      const finalTy =
        finalScale === 1
          ? 0
          : clampPan(tySV.value, finalScale, canvasH.value);

      savedScaleSV.value = finalScale;
      savedTxSV.value = finalTx;
      savedTySV.value = finalTy;
      scaleSV.value = withSpring(finalScale, { damping: 20, stiffness: 260 });
      txSV.value = withSpring(finalTx, { damping: 20, stiffness: 260 });
      tySV.value = withSpring(finalTy, { damping: 20, stiffness: 260 });
      runOnJS(setZoomDisplay)(Number(finalScale.toFixed(2)));
    });

  const panGesture = Gesture.Pan()
    .enabled(zoomDisplay > 1.01)
    .minDistance(4)
    .onUpdate((e) => {
      txSV.value = clampPan(
        savedTxSV.value + e.translationX,
        scaleSV.value,
        canvasW.value
      );
      tySV.value = clampPan(
        savedTySV.value + e.translationY,
        scaleSV.value,
        canvasH.value
      );
    })
    .onEnd(() => {
      savedTxSV.value = txSV.value;
      savedTySV.value = tySV.value;
    });

  const doubleTapGesture = Gesture.Tap()
    .numberOfTaps(2)
    .onEnd((e, success) => {
      if (!success) return;
      const current = savedScaleSV.value;
      const target = current > 1.2 ? 1 : 1.85;
      runOnJS(applyZoomTarget)(target, e.x, e.y, false);
    });

  const mapGesture = Gesture.Simultaneous(
    doubleTapGesture,
    Gesture.Simultaneous(pinchGesture, panGesture)
  );

  useEffect(() => {
    wheelHandlerRef.current = (delta: number, fx: number, fy: number) => {
      applyZoomTarget(savedScaleSV.get() + delta, fx, fy, true);
    };
  });

  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const node = canvasRef.current as unknown as HTMLElement | null;
    if (!node || typeof node.addEventListener !== 'function') return;

    const handleWheel = (e: WheelEvent) => {
      if (!e.ctrlKey) return;
      e.preventDefault();
      const rect = node.getBoundingClientRect();
      const fx = e.clientX - rect.left;
      const fy = e.clientY - rect.top;
      const delta = -e.deltaY * 0.012;
      wheelHandlerRef.current(delta, fx, fy);
    };

    node.addEventListener('wheel', handleWheel, { passive: false });
    return () => {
      node.removeEventListener('wheel', handleWheel);
    };
  }, []);

  const mapTransformStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: txSV.value },
      { translateY: tySV.value },
      { scale: scaleSV.value },
    ],
  }));

  const areaById = new Map(areas.map((a) => [a.id, a]));

  const groundBg = isDark ? '#0F1521' : '#EEF3F7';
  const grassFill = isDark ? '#13281E' : '#D9ECE0';
  const grassEdge = isDark ? 'rgba(74, 222, 128, 0.14)' : 'rgba(22, 163, 74, 0.16)';
  const courtyardFill = isDark ? '#1A2232' : '#E1E7EF';
  const roadEdge = isDark ? '#334155' : '#94A3B8';
  const roadFill = isDark ? '#242D40' : '#CBD5E1';
  const innerRoadFill = isDark ? '#212A3B' : '#D5DEE8';
  const roadDash = isDark ? 'rgba(255,255,255,0.26)' : 'rgba(255,255,255,0.92)';
  const pondFill = isDark ? '#102C3D' : '#BCE0F4';
  const pondStroke = isDark ? '#1D4D68' : '#7EC4E8';
  const contextFill = isDark ? '#1D2535' : '#D2DBE6';
  const contextStroke = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(100,116,139,0.24)';
  const buildingTop = isDark ? '#374151' : '#526075';
  const buildingSide = isDark ? '#1F2937' : '#334155';
  const buildingShadow = isDark ? 'rgba(0,0,0,0.45)' : 'rgba(15,23,42,0.20)';
  const buildingStroke = isDark ? 'rgba(255,255,255,0.18)' : 'rgba(15,23,42,0.22)';

  const glassStyle: ViewStyle | null =
    Platform.OS === 'web'
      ? ({
          backdropFilter: 'blur(14px)',
          WebkitBackdropFilter: 'blur(14px)',
        } as ViewStyle)
      : null;

  return (
    <View
      ref={canvasRef}
      onLayout={(e) => {
        const { width, height } = e.nativeEvent.layout;
        if (width > 0 && height > 0) {
          canvasW.set(width);
          canvasH.set(height);
        }
      }}
      style={[
        styles.canvasWrap,
        {
          backgroundColor: groundBg,
          borderColor: palette.outlineVariant,
        },
        Platform.OS === 'web'
          ? ({
              touchAction: 'none',
              userSelect: 'none',
            } as ViewStyle)
          : null,
      ]}
    >
      {/* Floating Compass North Pill + Read-only Filter Chip */}
      <View pointerEvents="none" style={styles.topLeftPills}>
        <View
          style={[
            styles.compassPill,
            {
              backgroundColor: palette.tabGlassBg,
              borderColor: palette.tabGlassBorder,
            },
            glassStyle,
          ]}
        >
          <MaterialIcons
            name="explore"
            size={13}
            color={palette.primary}
            importantForAccessibility="no"
          />
          <Text style={[styles.compassText, { color: palette.onSurface }]}>U</Text>
        </View>

        {vehicleFilter ? (
          <View
            accessibilityLabel={`Filter aktif: ${
              vehicleFilter === 'motor'
                ? 'Motor'
                : vehicleFilter === 'mobil'
                  ? 'Mobil'
                  : 'Semua'
            }`}
            style={[
              styles.compassPill,
              {
                backgroundColor: palette.tabGlassBg,
                borderColor: palette.tabGlassBorder,
              },
              glassStyle,
            ]}
          >
            <MaterialIcons
              name={
                vehicleFilter === 'motor'
                  ? 'two-wheeler'
                  : vehicleFilter === 'mobil'
                    ? 'directions-car'
                    : 'apps'
              }
              size={13}
              color={palette.primary}
              importantForAccessibility="no"
            />
            <Text style={[styles.compassText, { color: palette.onSurface }]}>
              {vehicleFilter === 'motor'
                ? 'Motor'
                : vehicleFilter === 'mobil'
                  ? 'Mobil'
                  : 'Semua'}
            </Text>
          </View>
        ) : null}
      </View>

      {/* Compact Color Legend Pill */}
      <View
        pointerEvents="none"
        style={[
          styles.legendPill,
          {
            backgroundColor: palette.tabGlassBg,
            borderColor: palette.tabGlassBorder,
          },
          glassStyle,
        ]}
      >
        <View style={styles.legendItem}>
          <View
            style={[
              styles.legendDot,
              { backgroundColor: palette.status.available.accent },
            ]}
          />
          <Text style={[styles.legendText, { color: palette.onSurface }]}>
            Luang
          </Text>
        </View>
        <View style={styles.legendItem}>
          <View
            style={[
              styles.legendDot,
              { backgroundColor: palette.status.warning.accent },
            ]}
          />
          <Text style={[styles.legendText, { color: palette.onSurface }]}>
            Hampir
          </Text>
        </View>
        <View style={styles.legendItem}>
          <View
            style={[
              styles.legendDot,
              { backgroundColor: palette.status.full.accent },
            ]}
          />
          <Text style={[styles.legendText, { color: palette.onSurface }]}>
            Penuh
          </Text>
        </View>
      </View>

      {/* Floating Liquid Glass Zoom Controls */}
      <LiquidGlassSurface
        elevated
        isInteractive
        showSpecularRim
        borderRadius={Radius.full}
        style={styles.zoomBar}
      >
        <Pressable
          onPress={() => applyZoomTarget(zoomDisplay - ZOOM_STEP)}
          disabled={zoomDisplay <= MIN_ZOOM + 0.01}
          accessibilityRole="button"
          accessibilityLabel="Perkecil peta"
          style={({ pressed }) => [
            styles.zoomBtn,
            { opacity: zoomDisplay <= MIN_ZOOM + 0.01 ? 0.4 : pressed ? 0.7 : 1 },
          ]}
        >
          <MaterialIcons
            name="remove"
            size={16}
            color={palette.onSurface}
            importantForAccessibility="no"
          />
        </Pressable>

        {zoomDisplay > 1.02 ? (
          <Pressable
            onPress={() => applyZoomTarget(1)}
            accessibilityRole="button"
            accessibilityLabel="Reset zoom peta"
            style={({ pressed }) => [
              styles.zoomResetBtn,
              {
                backgroundColor: palette.primarySoft,
                opacity: pressed ? 0.75 : 1,
              },
            ]}
          >
            <Text style={[styles.zoomText, { color: palette.primary }]}>
              {zoomDisplay.toFixed(1)}x
            </Text>
          </Pressable>
        ) : null}

        <Pressable
          onPress={() => applyZoomTarget(zoomDisplay + ZOOM_STEP)}
          disabled={zoomDisplay >= MAX_ZOOM - 0.01}
          accessibilityRole="button"
          accessibilityLabel="Perbesar peta"
          style={({ pressed }) => [
            styles.zoomBtn,
            { opacity: zoomDisplay >= MAX_ZOOM - 0.01 ? 0.4 : pressed ? 0.7 : 1 },
          ]}
        >
          <MaterialIcons
            name="add"
            size={16}
            color={palette.primary}
            importantForAccessibility="no"
          />
        </Pressable>
      </LiquidGlassSurface>

      <GestureDetector gesture={mapGesture}>
        <Animated.View style={[styles.zoomStage, mapTransformStyle]}>
          <Svg
            viewBox="0 0 360 320"
            width="100%"
            height="100%"
            pointerEvents="none"
          >
        <Defs>
          <LinearGradient id="bldgRoof" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={buildingTop} />
            <Stop offset="1" stopColor={buildingSide} />
          </LinearGradient>
        </Defs>

        {/* Base Ground */}
        <Rect x="0" y="0" width="360" height="320" fill={groundBg} />

        {/* Campus Green Zones */}
        <Path
          d="M 196 0 L 360 0 L 360 220 Q 320 205 298 158 Q 280 112 228 48 Z"
          fill={grassFill}
          stroke={grassEdge}
          strokeWidth="1"
        />
        <Path
          d="M 0 10 L 54 14 Q 44 102 42 190 L 0 218 Z"
          fill={grassFill}
        />

        {/* Reference Neighboring Campus Buildings (Muted Context) */}
        <Rect
          x="104"
          y="4"
          width="48"
          height="24"
          rx="4"
          fill={contextFill}
          stroke={contextStroke}
          strokeWidth="1"
        />
        <Rect
          x="90"
          y="186"
          width="44"
          height="22"
          rx="4"
          fill={contextFill}
          stroke={contextStroke}
          strokeWidth="1"
        />
        <Rect
          x="90"
          y="214"
          width="36"
          height="42"
          rx="4"
          fill={contextFill}
          stroke={contextStroke}
          strokeWidth="1"
        />
        {/* Sports Court Context Bottom-Right */}
        <G transform="rotate(-22 318 258)">
          <Rect
            x="294"
            y="240"
            width="46"
            height="34"
            rx="3"
            fill={contextFill}
            stroke={contextStroke}
            strokeWidth="1"
          />
          <Line
            x1="317"
            y1="242"
            x2="317"
            y2="272"
            stroke={contextStroke}
            strokeWidth="0.9"
          />
        </G>

        {/* Central Paved Plaza / Courtyard */}
        <Path
          d="M 110 156 Q 155 130 198 122 Q 230 132 214 166 Q 194 196 184 260 L 154 262 Q 156 198 134 172 Z"
          fill={courtyardFill}
        />

        {/* Internal Campus Roads (Jalan Dalam Kampus) */}
        {/* 1. Left perimeter road + northern access */}
        <Path
          d="M 24 0 L 24 288 M 24 44 L 84 36"
          fill="none"
          stroke={roadEdge}
          strokeWidth="14"
          strokeLinecap="round"
        />
        <Path
          d="M 24 0 L 24 288 M 24 44 L 84 36"
          fill="none"
          stroke={innerRoadFill}
          strokeWidth="12"
          strokeLinecap="round"
        />

        {/* 2. Courtyard entrance driveway from Jl. Sambaliung splitting into parking bays */}
        <Path
          d="M 168 264 L 164 214 Q 162 178 144 156 M 164 202 Q 178 164 202 142 Q 228 122 256 142 M 184 176 L 204 164"
          fill="none"
          stroke={roadEdge}
          strokeWidth="13"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Path
          d="M 168 264 L 164 214 Q 162 178 144 156 M 164 202 Q 178 164 202 142 Q 228 122 256 142 M 184 176 L 204 164"
          fill="none"
          stroke={innerRoadFill}
          strokeWidth="11"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Campus Pond (Bottom-Right near Masjaya) */}
        <Path
          d="M 198 318 Q 204 274 236 266 Q 266 260 278 318 Z"
          fill={pondFill}
          stroke={pondStroke}
          strokeWidth="1.2"
        />

        {/* Jl. Sambaliung Main Road (Bottom + Branch around Pond) */}
        <Path
          d="M -8 294 L 24 288 Q 108 278 172 260 Q 214 252 246 274 L 284 316"
          fill="none"
          stroke={roadEdge}
          strokeWidth="20"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Path
          d="M -8 294 L 24 288 Q 108 278 172 260 Q 214 252 246 274 L 284 316"
          fill="none"
          stroke={roadFill}
          strokeWidth="17"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Path
          d="M -8 294 L 24 288 Q 108 278 172 260 Q 214 252 246 274 L 284 316"
          fill="none"
          stroke={roadDash}
          strokeWidth="1.5"
          strokeDasharray="6 6"
        />
        <SvgText
          x="110"
          y="281"
          fill={isDark ? '#E2E8F0' : '#1E293B'}
          fontSize="8.5"
          fontWeight="800"
          textAnchor="middle"
        >
          Jl. Sambaliung
        </SvgText>
        <SvgText
          x="261"
          y="292"
          fill={isDark ? '#E2E8F0' : '#1E293B'}
          fontSize="7.5"
          fontWeight="700"
          textAnchor="middle"
          transform="rotate(42 261 292)"
        >
          Jl. Sambaliung
        </SvgText>

        {/* 6 Interactive Parking Bays with Stall Striping */}
        {ZONE_GEOMETRIES.map((zone) => {
          const area = areaById.get(zone.areaId);
          if (!area) return null;
          const visual = getStatusVisual(area.status, palette);
          const isSelected = area.id === selectedAreaId;

          return (
            <G key={zone.areaId}>
              {isSelected ? (
                <Polygon
                  points={zone.points}
                  fill="none"
                  stroke={palette.primary}
                  strokeOpacity={0.36}
                  strokeWidth={6}
                  strokeLinejoin="round"
                />
              ) : null}
              <Polygon
                points={zone.points}
                fill={visual.bg}
                fillOpacity={isDark ? 0.90 : 0.95}
                stroke={isSelected ? palette.primary : visual.accent}
                strokeWidth={isSelected ? 2.4 : 1.5}
                strokeLinejoin="round"
              />
              {zone.stallLines.map(([x1, y1, x2, y2], idx) => (
                <Line
                  key={idx}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={visual.accent}
                  strokeOpacity={0.45}
                  strokeWidth="1"
                  strokeDasharray="2 2"
                />
              ))}
            </G>
          );
        })}

        {/* Building 1: Gedung C (Top-Left, tilted -42 deg) */}
        <HippedRoofBuilding
          cx={112}
          cy={94}
          width={82}
          height={52}
          rotateDeg={-42}
          title="Gedung C"
          shadowColor={buildingShadow}
          strokeColor={buildingStroke}
        />

        {/* Building 2: Gedung D (Top-Right, tilted +43 deg) */}
        <HippedRoofBuilding
          cx={224}
          cy={90}
          width={86}
          height={48}
          rotateDeg={43}
          title="Gedung D"
          shadowColor={buildingShadow}
          strokeColor={buildingStroke}
        />

        {/* Building 3: Gedung Masjaya (Lower-Right, tilted -42 deg) */}
        <HippedRoofBuilding
          cx={226}
          cy={212}
          width={88}
          height={46}
          rotateDeg={-42}
          title="Masjaya"
          shadowColor={buildingShadow}
          strokeColor={buildingStroke}
        />

        {/* Main Gate / Entrance Dot on Jl. Sambaliung */}
        <Circle
          cx="168"
          cy="262"
          r="4.5"
          fill={palette.primary}
          stroke="#FFFFFF"
          strokeWidth="1.5"
        />
      </Svg>

      {/* Overlaid Tappable Floating Slot Pills */}
      {ZONE_GEOMETRIES.map((zone) => {
        const area = areaById.get(zone.areaId);
        if (!area) return null;
        const visual = getStatusVisual(area.status, palette);
        const isSelected = area.id === selectedAreaId;

        return (
          <Pressable
            key={zone.areaId}
            onPress={() => onSelectArea(area.id)}
            hitSlop={20}
            accessibilityRole="button"
            accessibilityState={{ selected: isSelected }}
            accessibilityLabel={`${area.name} ${area.vehicleLabel}, ${area.availableSlots} dari ${area.totalSlots} kosong, status ${area.status}`}
            style={({ pressed }) => [
              styles.zoneBadge,
              {
                left: zone.badgeLeftPct,
                top: zone.badgeTopPct,
                backgroundColor: isSelected
                  ? palette.primary
                  : isDark
                    ? 'rgba(20, 24, 34, 0.90)'
                    : 'rgba(255, 255, 255, 0.92)',
                borderColor: isSelected ? '#FFFFFF' : visual.accent,
                opacity: pressed ? 0.84 : 1,
                transform: [
                  { translateX: -23 },
                  { translateY: -12 },
                  { scale: isSelected ? 1.07 : 1 },
                ],
              },
              glassStyle,
            ]}
          >
            <MaterialIcons
              name={area.vehicle === 'motor' ? 'two-wheeler' : 'directions-car'}
              size={12}
              color={isSelected ? '#FFFFFF' : visual.text}
              importantForAccessibility="no"
            />
            <Text
              style={[
                styles.zoneBadgeText,
                { color: isSelected ? '#FFFFFF' : visual.text },
              ]}
            >
              {area.availableSlots}
            </Text>
          </Pressable>
        );
      })}
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  canvasWrap: {
    width: '100%',
    aspectRatio: 360 / 320,
    borderRadius: Radius.lg,
    borderWidth: 1,
    overflow: 'hidden',
    position: 'relative',
  },
  zoomStage: {
    width: '100%',
    height: '100%',
    position: 'relative',
  },
  zoomBar: {
    position: 'absolute',
    bottom: 10,
    right: 10,
    zIndex: 7,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 3,
    gap: 2,
  },
  zoomBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  zoomResetBtn: {
    height: 26,
    paddingHorizontal: 8,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  zoomText: {
    fontSize: 10.5,
    fontFamily: FontFamily.bold,
    fontVariant: ['tabular-nums'],
  },
  topLeftPills: {
    position: 'absolute',
    top: 10,
    left: 10,
    zIndex: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  compassPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  compassText: {
    fontSize: 10,
    fontFamily: FontFamily.bold,
  },
  legendPill: {
    position: 'absolute',
    top: 10,
    right: 10,
    zIndex: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  legendDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  legendText: {
    fontSize: 9.5,
    fontFamily: FontFamily.semiBold,
  },
  zoneBadge: {
    position: 'absolute',
    zIndex: 5,
    minWidth: 46,
    height: 24,
    paddingHorizontal: 7,
    borderRadius: Radius.full,
    borderWidth: 1.5,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    shadowColor: '#0F172A',
    shadowOpacity: 0.14,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 4,
  },
  zoneBadgeText: {
    fontSize: 11,
    fontFamily: FontFamily.extraBold,
    fontVariant: ['tabular-nums'],
  },
});
