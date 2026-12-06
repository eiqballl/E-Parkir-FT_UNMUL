import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Navigator } from 'expo-router';
import { TabList, TabTrigger, Tabs } from 'expo-router/ui';
import React, { ComponentRef, useCallback, useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  Extrapolation,
  SharedValue,
  interpolate,
  runOnJS,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LiquidGlassSurface } from '../../components/LiquidGlassSurface';
import { FontFamily } from '../../constants/theme';
import { useApp } from '../../context/AppContext';

const TAB_ORDER = ['index', 'peta', 'tren', 'pengaturan'] as const;
type TabRouteName = (typeof TAB_ORDER)[number];

const TAB_META: Record<
  TabRouteName,
  {
    label: string;
    href: '/' | '/peta' | '/tren' | '/pengaturan';
    activeIcon: keyof typeof MaterialIcons.glyphMap;
    inactiveIcon: keyof typeof MaterialIcons.glyphMap;
  }
> = {
  index: {
    label: 'Beranda',
    href: '/',
    activeIcon: 'home-filled',
    inactiveIcon: 'home',
  },
  peta: {
    label: 'Peta',
    href: '/peta',
    activeIcon: 'map',
    inactiveIcon: 'outlined-flag',
  },
  tren: {
    label: 'Jam sibuk',
    href: '/tren',
    activeIcon: 'bar-chart',
    inactiveIcon: 'insert-chart-outlined',
  },
  pengaturan: {
    label: 'Akun',
    href: '/pengaturan',
    activeIcon: 'person',
    inactiveIcon: 'person-outline',
  },
};

function AnimatedTabPage({
  index,
  pageWidth,
  scrollX,
  children,
}: {
  index: number;
  pageWidth: number;
  scrollX: SharedValue<number>;
  children: React.ReactNode;
}) {
  const reducedMotion = useReducedMotion();

  const animatedStyle = useAnimatedStyle(() => {
    if (reducedMotion || pageWidth <= 0) return {};
    const inputRange = [
      (index - 1) * pageWidth,
      index * pageWidth,
      (index + 1) * pageWidth,
    ];
    const scale = interpolate(
      scrollX.value,
      inputRange,
      [0.96, 1, 0.96],
      Extrapolation.CLAMP
    );
    const opacity = interpolate(
      scrollX.value,
      inputRange,
      [0.78, 1, 0.78],
      Extrapolation.CLAMP
    );
    return {
      transform: [{ scale }],
      opacity,
    };
  });

  return (
    <Animated.View style={[{ width: pageWidth, flex: 1 }, animatedStyle]}>
      {children}
    </Animated.View>
  );
}

function YouTubeTabButton({
  index,
  pageWidth,
  scrollX,
  meta,
  focused,
  onPress,
}: {
  index: number;
  pageWidth: number;
  scrollX: SharedValue<number>;
  meta: {
    label: string;
    activeIcon: keyof typeof MaterialIcons.glyphMap;
    inactiveIcon: keyof typeof MaterialIcons.glyphMap;
  };
  focused: boolean;
  onPress: () => void;
}) {
  const { isDark, palette } = useApp();

  const activeLayerStyle = useAnimatedStyle(() => {
    if (pageWidth <= 0) {
      return { opacity: focused ? 1 : 0 };
    }
    const inputRange = [
      (index - 0.65) * pageWidth,
      index * pageWidth,
      (index + 0.65) * pageWidth,
    ];
    const opacity = interpolate(
      scrollX.value,
      inputRange,
      [0, 1, 0],
      Extrapolation.CLAMP
    );
    return { opacity };
  });

  const inactiveLayerStyle = useAnimatedStyle(() => {
    if (pageWidth <= 0) {
      return { opacity: focused ? 0 : 1 };
    }
    const inputRange = [
      (index - 0.65) * pageWidth,
      index * pageWidth,
      (index + 0.65) * pageWidth,
    ];
    const activeOpacity = interpolate(
      scrollX.value,
      inputRange,
      [0, 1, 0],
      Extrapolation.CLAMP
    );
    return { opacity: 1 - activeOpacity };
  });

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="tab"
      accessibilityState={{ selected: focused }}
      accessibilityLabel={meta.label}
      style={styles.tabItem}
    >
      <Animated.View style={[styles.tabLayer, inactiveLayerStyle]}>
        <MaterialIcons
          name={meta.inactiveIcon}
          size={23}
          color={palette.onSurfaceVariant}
          importantForAccessibility="no"
        />
        <Text
          numberOfLines={1}
          style={[
            styles.tabLabel,
            { color: palette.onSurfaceVariant, fontFamily: FontFamily.medium },
          ]}
        >
          {meta.label}
        </Text>
      </Animated.View>

      <Animated.View style={[styles.tabLayer, activeLayerStyle]}>
        <MaterialIcons
          name={meta.activeIcon}
          size={23}
          color={palette.primary}
          importantForAccessibility="no"
        />
        <Text
          numberOfLines={1}
          style={[
            styles.tabLabel,
            { color: palette.primary, fontFamily: FontFamily.bold },
          ]}
        >
          {meta.label}
        </Text>
      </Animated.View>
    </Pressable>
  );
}

function SwipeableTabsShell() {
  const { state, navigation, descriptors } = Navigator.useContext();
  const { isDark, palette } = useApp();
  const { width: windowWidth } = useWindowDimensions();
  const [measuredWidth, setMeasuredWidth] = useState(0);
  const pageWidth = measuredWidth;
  const fallbackPageWidth = measuredWidth > 0 ? measuredWidth : windowWidth;
  const insets = useSafeAreaInsets();
  const reducedMotion = useReducedMotion();
  const [reduceTransparency, setReduceTransparency] = useState(false);
  const scrollRef = useRef<ComponentRef<typeof Animated.ScrollView>>(null);
  const [barWidth, setBarWidth] = useState(0);

  const focusedName =
    (state.routes[state.index]?.name as TabRouteName | undefined) ?? 'index';
  const activeIndex = Math.max(0, TAB_ORDER.indexOf(focusedName));
  const scrollX = useSharedValue(0);
  const pillIndex = useSharedValue(activeIndex);
  const pillStretch = useSharedValue(0);
  const dragStartIndex = useSharedValue(activeIndex);
  const isPanningSV = useSharedValue(false);
  const prevIndexRef = useRef(activeIndex);
  const isProgrammaticRef = useRef(false);
  const hasSyncedInitialRef = useRef(false);
  const scrollSyncTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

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

  const innerBarWidth = Math.max(0, barWidth - 12);
  const tabWidth = innerBarWidth / TAB_ORDER.length;
  const bottomFloat =
    Platform.OS === 'web' ? 16 : Math.max(insets.bottom + 8, 16);

  const clearScrollSyncTimer = useCallback(() => {
    if (scrollSyncTimerRef.current) {
      clearTimeout(scrollSyncTimerRef.current);
      scrollSyncTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      clearScrollSyncTimer();
    };
  }, [clearScrollSyncTimer]);

  const syncPageFromOffset = useCallback(
    (offsetX: number) => {
      if (isProgrammaticRef.current || pageWidth <= 0) return;
      const rawIdx = Math.round(offsetX / pageWidth);
      const nextIdx = Math.max(0, Math.min(TAB_ORDER.length - 1, rawIdx));
      const targetName = TAB_ORDER[nextIdx];
      if (targetName && nextIdx !== activeIndex) {
        navigation.navigate(targetName as never);
      }
    },
    [activeIndex, navigation, pageWidth]
  );

  const scheduleScrollSync = useCallback(
    (offsetX: number) => {
      clearScrollSyncTimer();
      if (isProgrammaticRef.current || pageWidth <= 0) return;
      scrollSyncTimerRef.current = setTimeout(() => {
        scrollSyncTimerRef.current = null;
        syncPageFromOffset(offsetX);
      }, 120);
    },
    [clearScrollSyncTimer, pageWidth, syncPageFromOffset]
  );

  const cancelProgrammaticGuard = useCallback(() => {
    isProgrammaticRef.current = false;
  }, []);

  const scrollHandler = useAnimatedScrollHandler({
    onBeginDrag: () => {
      runOnJS(cancelProgrammaticGuard)();
    },
    onScroll: (event) => {
      const offsetX = event.contentOffset.x;
      scrollX.value = offsetX;
      runOnJS(scheduleScrollSync)(offsetX);
    },
  });

  useEffect(() => {
    if (pageWidth <= 0) return;
    const targetX = activeIndex * pageWidth;
    clearScrollSyncTimer();

    if (!hasSyncedInitialRef.current) {
      hasSyncedInitialRef.current = true;
      scrollX.value = targetX;
      scrollRef.current?.scrollTo({
        x: targetX,
        animated: false,
      });
      return;
    }

    isProgrammaticRef.current = true;
    if (reducedMotion) {
      scrollX.value = targetX;
    }
    scrollRef.current?.scrollTo({
      x: targetX,
      animated: !reducedMotion,
    });
    const timer = setTimeout(
      () => {
        isProgrammaticRef.current = false;
      },
      reducedMotion ? 50 : 360
    );
    return () => {
      clearTimeout(timer);
      isProgrammaticRef.current = false;
    };
  }, [activeIndex, pageWidth, reducedMotion, clearScrollSyncTimer, scrollX]);

  const handleScrollEndDrag = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    clearScrollSyncTimer();
    syncPageFromOffset(e.nativeEvent.contentOffset.x);
  };

  const handleMomentumScrollEnd = (
    e: NativeSyntheticEvent<NativeScrollEvent>
  ) => {
    clearScrollSyncTimer();
    isProgrammaticRef.current = false;
    syncPageFromOffset(e.nativeEvent.contentOffset.x);
  };

  const navigateToTabIndex = useCallback(
    (targetIdx: number) => {
      const clampedIdx = Math.max(0, Math.min(TAB_ORDER.length - 1, targetIdx));
      const targetName = TAB_ORDER[clampedIdx];
      if (targetName && clampedIdx !== activeIndex) {
        navigation.navigate(targetName as never);
      }
    },
    [activeIndex, navigation]
  );

  const clearPanningSoon = useCallback(() => {
    setTimeout(() => {
      isPanningSV.set(false);
    }, 140);
  }, [isPanningSV]);

  const lensPanGesture = Gesture.Pan()
    .activeOffsetX([-10, 10])
    .failOffsetY([-12, 12])
    .onStart(() => {
      dragStartIndex.set(pillIndex.get());
      isPanningSV.set(true);
    })
    .onUpdate((e) => {
      if (tabWidth <= 0) return;
      const nextPos = Math.max(
        0,
        Math.min(
          TAB_ORDER.length - 1,
          dragStartIndex.get() + e.translationX / tabWidth
        )
      );
      pillIndex.set(nextPos);
      if (!reducedMotion) {
        pillStretch.set(Math.min(1, Math.abs(e.velocityX) / 900));
      }
    })
    .onEnd((e) => {
      const projected =
        pillIndex.get() + Math.max(-0.35, Math.min(0.35, e.velocityX * 0.00025));
      const targetIdx = Math.max(
        0,
        Math.min(TAB_ORDER.length - 1, Math.round(projected))
      );

      if (reducedMotion) {
        pillIndex.set(targetIdx);
        pillStretch.set(0);
      } else {
        pillIndex.set(
          withSpring(targetIdx, {
            damping: 16,
            stiffness: 185,
            mass: 0.85,
          })
        );
        pillStretch.set(withSpring(0, { damping: 14, stiffness: 170 }));
      }

      runOnJS(navigateToTabIndex)(targetIdx);
    })
    .onFinalize(() => {
      if (isPanningSV.get()) {
        runOnJS(clearPanningSoon)();
      }
    });

  useEffect(() => {
    if (reducedMotion) {
      prevIndexRef.current = activeIndex;
      pillIndex.set(activeIndex);
      pillStretch.set(0);
      return;
    }

    if (prevIndexRef.current !== activeIndex) {
      prevIndexRef.current = activeIndex;
      pillIndex.set(
        withSpring(activeIndex, {
          damping: 16,
          stiffness: 185,
          mass: 0.85,
        })
      );
      pillStretch.set(
        withSequence(
          withTiming(1, { duration: 110 }),
          withSpring(0, { damping: 14, stiffness: 170 })
        )
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeIndex, reducedMotion]);

  const indicatorStyle = useAnimatedStyle(() => {
    if (tabWidth <= 0 || pageWidth <= 0) {
      return { opacity: 0 };
    }
    const progress = isPanningSV.value
      ? pillIndex.value
      : Math.max(0, Math.min(TAB_ORDER.length - 1, scrollX.value / pageWidth));
    const translateX = progress * tabWidth;
    const scaleX = 1 + pillStretch.value * 0.14;
    const scaleY = 1 - pillStretch.value * 0.05;
    return {
      opacity: 1,
      width: tabWidth,
      transform: [{ translateX }, { scaleX }, { scaleY }],
    };
  });

  return (
    <View
      onLayout={(e) => {
        const w = Math.round(e.nativeEvent.layout.width);
        if (w > 0 && w !== measuredWidth) setMeasuredWidth(w);
      }}
      style={[styles.root, { backgroundColor: palette.background }]}
    >
      <Animated.ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        bounces
        decelerationRate="fast"
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={scrollHandler}
        onScrollEndDrag={handleScrollEndDrag}
        onMomentumScrollEnd={handleMomentumScrollEnd}
        style={styles.pager}
      >
        {TAB_ORDER.map((name, idx) => {
          const existingRoute = state.routes.find((r) => r.name === name);
          const descriptor = existingRoute
            ? descriptors[existingRoute.key]
            : descriptors[name];
          return (
            <AnimatedTabPage
              key={name}
              index={idx}
              pageWidth={fallbackPageWidth}
              scrollX={scrollX}
            >
              {descriptor ? descriptor.render() : null}
            </AnimatedTabPage>
          );
        })}
      </Animated.ScrollView>

      {/* Dark mode bottom scrim behind navbar */}
      {isDark ? (
        <LinearGradient
          pointerEvents="none"
          colors={[...palette.navScrim]}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={styles.navScrim}
        />
      ) : null}

      {/* Floating YouTube-Style Liquid Glass Capsule Bar */}
      <View
        pointerEvents="box-none"
        style={[styles.floatingDockWrap, { bottom: bottomFloat }]}
      >
        <GestureDetector gesture={lensPanGesture}>
          <View
            onLayout={(e) => setBarWidth(e.nativeEvent.layout.width)}
            style={styles.capsuleMeasureWrap}
          >
            <LiquidGlassSurface
              elevated
              isInteractive
              showSpecularRim
              borderRadius={30}
              style={styles.capsuleShell}
            >
              {/* Gliding active Liquid Glass pill */}
              <Animated.View
                pointerEvents="none"
                style={[styles.activePillTrack, indicatorStyle]}
              >
                <LiquidGlassSurface
                  isInteractive
                  tintColor={palette.tabPillTint}
                  borderRadius={999}
                  style={[
                    styles.activePill,
                    {
                      borderColor: reduceTransparency
                        ? palette.primary
                        : isDark
                          ? palette.activeTabBorder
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
                  ) : isDark ? (
                    <View
                      pointerEvents="none"
                      style={[
                        StyleSheet.absoluteFill,
                        { backgroundColor: palette.activeTabFill },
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

              <View style={styles.capsuleRow}>
                {TAB_ORDER.map((name, idx) => (
                  <YouTubeTabButton
                    key={name}
                    index={idx}
                    pageWidth={pageWidth}
                    scrollX={scrollX}
                    meta={TAB_META[name]}
                    focused={activeIndex === idx}
                    onPress={() => {
                      if (isPanningSV.get()) return;
                      if (idx !== activeIndex) {
                        navigation.navigate(name as never);
                      }
                    }}
                  />
                ))}
              </View>
            </LiquidGlassSurface>
          </View>
        </GestureDetector>
      </View>
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs>
      <SwipeableTabsShell />
      <TabList style={{ display: 'none' }}>
        {TAB_ORDER.map((name) => (
          <TabTrigger key={name} name={name} href={TAB_META[name].href} />
        ))}
      </TabList>
    </Tabs>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, position: 'relative' },
  pager: { flex: 1 },
  navScrim: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 110,
    zIndex: 20,
  },
  floatingDockWrap: {
    position: 'absolute',
    left: 16,
    right: 16,
    zIndex: 25,
  },
  capsuleMeasureWrap: {
    width: '100%',
  },
  capsuleShell: {
    height: 60,
    position: 'relative',
    paddingHorizontal: 6,
    justifyContent: 'center',
  },
  activePillTrack: {
    position: 'absolute',
    top: 5,
    bottom: 5,
    left: 6,
    paddingHorizontal: 2,
    justifyContent: 'center',
  },
  activePill: {
    flex: 1,
    borderRadius: 999,
    borderWidth: 1,
    overflow: 'hidden',
  },
  activePillHighlight: {
    position: 'absolute',
    top: 0,
    left: 14,
    right: 14,
    height: 1,
    opacity: 0.9,
  },
  capsuleRow: {
    height: '100%',
    flexDirection: 'row',
    alignItems: 'center',
  },
  tabItem: {
    flex: 1,
    minHeight: 44,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  tabLayer: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  tabLabel: {
    fontSize: 10,
    letterSpacing: 0.1,
  },
});
