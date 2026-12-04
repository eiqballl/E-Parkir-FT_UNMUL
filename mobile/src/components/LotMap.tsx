import { MaterialIcons } from '@expo/vector-icons';
import React, { useMemo } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { G, Line, Path, Rect, Text as SvgText } from 'react-native-svg';
import { FontFamily, Radius } from '../constants/theme';
import { useApp } from '../context/AppContext';
import { LotLayout, resolveLayoutSlots } from '../data/lotLayouts';
import { BlockSlot } from '../types/parking';

interface LotMapProps {
  layout: LotLayout;
  slots: BlockSlot[];
  selectedCode: string | null;
  onlyAvailable?: boolean;
  onSelectSlot: (slot: BlockSlot) => void;
}

export function LotMap({
  layout,
  slots,
  selectedCode,
  onlyAvailable = false,
  onSelectSlot,
}: LotMapProps) {
  const { palette } = useApp();
  const fullTone = palette.status.full;
  const availTone = palette.status.available;

  const resolvedSlots = useMemo(
    () => resolveLayoutSlots(layout, slots),
    [layout, slots]
  );

  const selectedEntry = useMemo(
    () =>
      selectedCode
        ? resolvedSlots.find((item) => item.slot.code === selectedCode) ?? null
        : null,
    [resolvedSlots, selectedCode]
  );

  const vbWidth = 100;
  const vbHeight = 100 / layout.aspectRatio;

  return (
    <View
      style={[
        styles.container,
        {
          aspectRatio: layout.aspectRatio,
          backgroundColor: palette.surfaceContainerHighest,
          borderColor: palette.outlineVariant,
        },
      ]}
    >
      {/* Base top-down lot image or labeled placeholder */}
      {layout.image ? (
        <Image
          source={layout.image}
          resizeMode="contain"
          style={StyleSheet.absoluteFill}
          accessibilityLabel={`Denah tampak atas ${layout.label}`}
        />
      ) : (
        <View pointerEvents="none" style={styles.placeholderBase}>
          <View
            style={[
              styles.driveLane,
              { borderColor: palette.outlineVariant },
            ]}
          />
          <Text
            numberOfLines={1}
            style={[styles.placeholderLabel, { color: palette.onSurfaceVariant }]}
          >
            {layout.label}
          </Text>
        </View>
      )}

      {/* SVG layer for rotated slot blocks */}
      <Svg
        pointerEvents="none"
        width="100%"
        height="100%"
        viewBox={`0 0 ${vbWidth} ${vbHeight}`}
        preserveAspectRatio="xMidYMid meet"
        style={StyleSheet.absoluteFill}
      >
        {resolvedSlots.map(({ layout: ls, slot }) => {
          const rx = (ls.x / 100) * vbWidth;
          const ry = (ls.y / 100) * vbHeight;
          const rw = (ls.w / 100) * vbWidth;
          const rh = (ls.h / 100) * vbHeight;
          const cx = rx + rw / 2;
          const cy = ry + rh / 2;

          const isSelected = slot.code === selectedCode;
          const isOccupied = slot.occupied;
          const isDimmed = onlyAvailable && isOccupied;
          const tone = isOccupied ? fullTone : availTone;
          const isCompact = rw < 9 || rh < 9;
          const iconSize = Math.min(rw, rh) * 0.28;

          return (
            <G
              key={ls.code}
              opacity={isDimmed ? 0.22 : 1}
              transform={`rotate(${ls.rotation} ${cx} ${cy})`}
            >
              <Rect
                x={rx}
                y={ry}
                width={rw}
                height={rh}
                rx={1.8}
                fill={tone.bg}
                fillOpacity={0.92}
                stroke={isSelected ? palette.primary : tone.accent}
                strokeWidth={isSelected ? 1.1 : 0.65}
                strokeDasharray={isCompact && isOccupied ? '1.8 1.2' : undefined}
              />

              {!isCompact && isOccupied ? (
                <G>
                  <Line
                    x1={cx - iconSize / 2}
                    y1={cy - 1.6 - iconSize / 2}
                    x2={cx + iconSize / 2}
                    y2={cy - 1.6 + iconSize / 2}
                    stroke={tone.text}
                    strokeWidth={0.85}
                    strokeLinecap="round"
                  />
                  <Line
                    x1={cx + iconSize / 2}
                    y1={cy - 1.6 - iconSize / 2}
                    x2={cx - iconSize / 2}
                    y2={cy - 1.6 + iconSize / 2}
                    stroke={tone.text}
                    strokeWidth={0.85}
                    strokeLinecap="round"
                  />
                </G>
              ) : null}

              {!isCompact && !isOccupied ? (
                <Path
                  d={`M${cx - iconSize * 0.55},${cy - 1.5} L${cx - iconSize * 0.1},${cy - 1.5 + iconSize * 0.45} L${cx + iconSize * 0.6},${cy - 1.5 - iconSize * 0.45}`}
                  fill="none"
                  stroke={tone.text}
                  strokeWidth={0.9}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              ) : null}

              <SvgText
                x={cx}
                y={isCompact ? cy + 1.1 : cy + rh * 0.26}
                fill={tone.text}
                fontSize={isCompact ? 2.6 : 3.2}
                fontWeight="700"
                textAnchor="middle"
              >
                {slot.code}
              </SvgText>
            </G>
          );
        })}
      </Svg>

      {/* Interactive touch targets aligned to slot percentages */}
      {resolvedSlots.map(({ layout: ls, slot }) => {
        const isSelected = slot.code === selectedCode;
        return (
          <Pressable
            key={`hit-${ls.code}`}
            onPress={() => onSelectSlot(slot)}
            accessibilityRole="button"
            accessibilityState={{ selected: isSelected }}
            accessibilityLabel={`Slot ${slot.code}, ${slot.occupied ? 'Terisi' : 'Kosong'}`}
            style={{
              position: 'absolute',
              left: `${ls.x}%`,
              top: `${ls.y}%`,
              width: `${ls.w}%`,
              height: `${ls.h}%`,
              transform: [{ rotate: `${ls.rotation}deg` }],
            }}
          />
        );
      })}

      {/* Small tooltip when a slot block is tapped */}
      {selectedEntry ? (
        <View
          pointerEvents="none"
          style={[
            styles.tooltip,
            {
              backgroundColor: palette.surface,
              borderColor: selectedEntry.slot.occupied
                ? fullTone.border
                : availTone.border,
            },
          ]}
        >
          <MaterialIcons
            name={selectedEntry.slot.occupied ? 'close' : 'check'}
            size={13}
            color={
              selectedEntry.slot.occupied ? fullTone.text : availTone.text
            }
            importantForAccessibility="no"
          />
          <Text style={[styles.tooltipText, { color: palette.onSurface }]}>
            {selectedEntry.slot.code} ·{' '}
            {selectedEntry.slot.occupied ? 'Terisi' : 'Kosong'}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    borderRadius: Radius.lg,
    borderWidth: 1,
    overflow: 'hidden',
    position: 'relative',
  },
  placeholderBase: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  driveLane: {
    position: 'absolute',
    left: 12,
    right: 12,
    top: '48%',
    borderTopWidth: 1,
    borderStyle: 'dashed',
  },
  placeholderLabel: {
    fontSize: 11,
    fontFamily: FontFamily.bold,
    letterSpacing: 0.4,
    opacity: 0.72,
  },
  tooltip: {
    position: 'absolute',
    bottom: 8,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radius.full,
    borderWidth: 1,
    shadowColor: '#0F172A',
    shadowOpacity: 0.12,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 4,
  },
  tooltipText: {
    fontSize: 11.5,
    fontFamily: FontFamily.bold,
    fontVariant: ['tabular-nums'],
  },
});
