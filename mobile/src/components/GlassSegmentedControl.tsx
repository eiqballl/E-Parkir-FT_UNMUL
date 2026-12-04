import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useState } from 'react';
import {
  AccessibilityInfo,
  Platform,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { FontFamily, Radius } from '../constants/theme';
import { useApp } from '../context/AppContext';
import { LiquidGlassSurface } from './LiquidGlassSurface';

export interface GlassSegmentOption<T extends string> {
  id: T;
  label: string;
  icon?: keyof typeof MaterialIcons.glyphMap | null;
  badge?: boolean;
  accessibilityLabel?: string;
}

interface GlassSegmentedControlProps<T extends string> {
  options: readonly GlassSegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
  accessibilityRole?: 'tab' | 'radio';
  style?: StyleProp<ViewStyle>;
  compact?: boolean;
}

let isKeyboardModality = false;
let modalityListenersAttached = false;

function ensureWebModalityListeners() {
  if (Platform.OS !== 'web' || modalityListenersAttached || typeof window === 'undefined') {
    return;
  }
  modalityListenersAttached = true;

  window.addEventListener(
    'keydown',
    (e) => {
      if (
        e.key === 'Tab' ||
        e.key === 'ArrowLeft' ||
        e.key === 'ArrowRight' ||
        e.key === 'ArrowUp' ||
        e.key === 'ArrowDown'
      ) {
        isKeyboardModality = true;
      }
    },
    true
  );

  const markPointer = () => {
    isKeyboardModality = false;
  };
  window.addEventListener('pointerdown', markPointer, true);
  window.addEventListener('mousedown', markPointer, true);
  window.addEventListener('touchstart', markPointer, true);
}

export function GlassSegmentedControl<T extends string>({
  options,
  value,
  onChange,
  accessibilityRole = 'tab',
  style,
  compact = false,
}: GlassSegmentedControlProps<T>) {
  const { palette } = useApp();
  const reducedMotion = useReducedMotion();
  const [reduceTransparency, setReduceTransparency] = useState(false);
  const [containerWidth, setContainerWidth] = useState(0);
  const [keyboardFocusedId, setKeyboardFocusedId] = useState<T | null>(null);

  const activeIndex = Math.max(
    0,
    options.findIndex((opt) => opt.id === value)
  );
  const pillIndex = useSharedValue(activeIndex);

  useEffect(() => {
    ensureWebModalityListeners();
  }, []);

  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceTransparencyEnabled?.()
      .then((enabled) => {
        if (mounted) setReduceTransparency(Boolean(enabled));
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (reducedMotion) {
      pillIndex.set(activeIndex);
      return;
    }
    pillIndex.set(
      withSpring(activeIndex, {
        damping: 18,
        stiffness: 210,
        mass: 0.8,
      })
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeIndex, reducedMotion]);

  const innerWidth = Math.max(0, containerWidth - 8);
  const segmentWidth = options.length > 0 ? innerWidth / options.length : 0;

  const pillAnimatedStyle = useAnimatedStyle(() => {
    if (segmentWidth <= 0) {
      return { opacity: 0 };
    }
    return {
      opacity: 1,
      width: segmentWidth,
      transform: [{ translateX: pillIndex.get() * segmentWidth }],
    };
  });

  return (
    <View
      onLayout={(e) => setContainerWidth(e.nativeEvent.layout.width)}
      style={[styles.wrapper, style]}
    >
      <LiquidGlassSurface
        elevated
        isInteractive
        showSpecularRim
        borderRadius={Radius.full}
        style={styles.shell}
      >
        <Animated.View
          pointerEvents="none"
          style={[styles.pillTrack, pillAnimatedStyle]}
        >
          <LiquidGlassSurface
            isInteractive
            tintColor={palette.tabPillTint}
            borderRadius={Radius.full}
            style={[
              styles.activePill,
              {
                borderColor: reduceTransparency
                  ? palette.primary
                  : palette.tabPillBorder,
              },
            ]}
          >
            {reduceTransparency ? (
              <View
                pointerEvents="none"
                style={[
                  StyleSheet.absoluteFill,
                  { backgroundColor: palette.primarySoft },
                ]}
              />
            ) : (
              <LinearGradient
                colors={[...palette.tabPillGradient]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={StyleSheet.absoluteFill}
              />
            )}
            <View
              pointerEvents="none"
              style={[
                styles.activePillHighlight,
                { backgroundColor: palette.tabPillHighlight },
              ]}
            />
          </LiquidGlassSurface>
        </Animated.View>

        <View style={styles.row}>
          {options.map((opt) => {
            const active = opt.id === value;
            const isKeyboardFocused = keyboardFocusedId === opt.id;
            const accessibilityState =
              accessibilityRole === 'radio'
                ? { checked: active }
                : { selected: active };

            return (
              <Pressable
                key={opt.id}
                onPress={() => onChange(opt.id)}
                onFocus={() => {
                  if (Platform.OS === 'web' && isKeyboardModality) {
                    setKeyboardFocusedId(opt.id);
                  }
                }}
                onBlur={() => {
                  if (keyboardFocusedId === opt.id) {
                    setKeyboardFocusedId(null);
                  }
                }}
                accessibilityRole={accessibilityRole}
                accessibilityState={accessibilityState}
                accessibilityLabel={opt.accessibilityLabel ?? opt.label}
                style={[
                  styles.segmentBtn,
                  compact && styles.segmentBtnCompact,
                  Platform.OS === 'web' &&
                    ({
                      outlineStyle: isKeyboardFocused ? 'solid' : 'none',
                      outlineWidth: isKeyboardFocused ? 2 : 0,
                      outlineColor: isKeyboardFocused
                        ? palette.primary
                        : 'transparent',
                      outlineOffset: -2,
                    } as ViewStyle),
                ]}
              >
                <View style={styles.contentRow}>
                  {opt.icon ? (
                    <MaterialIcons
                      name={opt.icon}
                      size={16}
                      color={active ? palette.primary : palette.onSurfaceVariant}
                      importantForAccessibility="no"
                    />
                  ) : null}
                  <Text
                    numberOfLines={1}
                    style={[
                      styles.label,
                      compact && styles.labelCompact,
                      {
                        color: active
                          ? palette.primary
                          : palette.onSurfaceVariant,
                        fontFamily: active
                          ? FontFamily.bold
                          : FontFamily.semiBold,
                      },
                    ]}
                  >
                    {opt.label}
                  </Text>
                </View>
                {opt.badge ? (
                  <View
                    style={[
                      styles.badgeDot,
                      { backgroundColor: palette.primary },
                    ]}
                  />
                ) : null}
              </Pressable>
            );
          })}
        </View>
      </LiquidGlassSurface>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
  },
  shell: {
    position: 'relative',
    padding: 4,
    justifyContent: 'center',
  },
  pillTrack: {
    position: 'absolute',
    top: 4,
    bottom: 4,
    left: 4,
  },
  activePill: {
    flex: 1,
    borderRadius: Radius.full,
    borderWidth: 1,
    overflow: 'hidden',
  },
  activePillHighlight: {
    position: 'absolute',
    top: 0,
    left: 12,
    right: 12,
    height: 1,
    opacity: 0.9,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  segmentBtn: {
    flex: 1,
    minHeight: 44,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
    gap: 2,
  },
  segmentBtnCompact: {
    paddingHorizontal: 2,
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  label: {
    fontSize: 12,
  },
  labelCompact: {
    fontSize: 12,
  },
  badgeDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
  },
});
