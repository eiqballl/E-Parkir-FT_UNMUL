import { MaterialIcons } from '@expo/vector-icons';
import { Navigator } from 'expo-router';
import { TabList, TabTrigger, Tabs } from 'expo-router/ui';
import React, { ComponentRef, useEffect, useRef, useState } from 'react';
import {
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import Animated, {
  Extrapolation,
  SharedValue,
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LiquidGlassSurface } from '../../components/LiquidGlassSurface';
import { FontFamily, Radius } from '../../constants/theme';
import { useApp } from '../../context/AppContext';

const TAB_ORDER = ['index', 'peta', 'tren', 'pengaturan'] as const;
type TabRouteName = (typeof TAB_ORDER)[number];

const TAB_META: Record<
  TabRouteName,
  {
    label: string;
    href: '/' | '/peta' | '/tren' | '/pengaturan';
    icon: keyof typeof MaterialIcons.glyphMap;
  }
> = {
  index: { label: 'Beranda', href: '/', icon: 'home-filled' },
  peta: { label: 'Peta', href: '/peta', icon: 'map' },
  tren: { label: 'Tren', href: '/tren', icon: 'bar-chart' },
  pengaturan: { label: 'Pengaturan', href: '/pengaturan', icon: 'settings' },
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
      [0.955, 1, 0.955],
      Extrapolation.CLAMP
    );
    const opacity = interpolate(
      scrollX.value,
      inputRange,
      [0.74, 1, 0.74],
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

function AnimatedTabButton({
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
  meta: { label: string; icon: keyof typeof MaterialIcons.glyphMap };
  focused: boolean;
  onPress: () => void;
}) {
  const { palette } = useApp();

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
          name={meta.icon}
          size={22}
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
          name={meta.icon}
          size={22}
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
  const { palette } = useApp();
  const { width: pageWidth } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const reducedMotion = useReducedMotion();
  const scrollRef = useRef<ComponentRef<typeof Animated.ScrollView>>(null);
  const [barWidth, setBarWidth] = useState(0);

  const focusedName =
    (state.routes[state.index]?.name as TabRouteName | undefined) ?? 'index';
  const activeIndex = Math.max(0, TAB_ORDER.indexOf(focusedName));
  const scrollX = useSharedValue(activeIndex * pageWidth);
  const isProgrammaticRef = useRef(false);

  const innerBarWidth = Math.max(0, barWidth - 12);
  const tabWidth = innerBarWidth / TAB_ORDER.length;
  const bottomOffset = Math.max(insets.bottom, 12);

  useEffect(() => {
    if (pageWidth <= 0) return;
    isProgrammaticRef.current = true;
    scrollRef.current?.scrollTo({
      x: activeIndex * pageWidth,
      animated: !reducedMotion,
    });
    const timer = setTimeout(() => {
      isProgrammaticRef.current = false;
    }, 360);
    return () => clearTimeout(timer);
  }, [activeIndex, pageWidth, reducedMotion]);

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollX.value = event.contentOffset.x;
    },
  });

  const syncPageFromOffset = (offsetX: number) => {
    if (isProgrammaticRef.current || pageWidth <= 0) return;
    const rawIdx = Math.round(offsetX / pageWidth);
    const nextIdx = Math.max(0, Math.min(TAB_ORDER.length - 1, rawIdx));
    const targetName = TAB_ORDER[nextIdx];
    if (targetName && nextIdx !== activeIndex) {
      navigation.navigate(targetName as never);
    }
  };

  const handleScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    syncPageFromOffset(e.nativeEvent.contentOffset.x);
  };

  const indicatorStyle = useAnimatedStyle(() => {
    if (pageWidth <= 0 || tabWidth <= 0) {
      return { opacity: 0 };
    }
    const inputRange = [0, pageWidth, pageWidth * 2, pageWidth * 3];
    const outputRange = [0, tabWidth, tabWidth * 2, tabWidth * 3];
    const translateX = interpolate(
      scrollX.value,
      inputRange,
      outputRange,
      Extrapolation.CLAMP
    );
    return {
      opacity: 1,
      width: tabWidth,
      transform: [{ translateX }],
    };
  });

  return (
    <View style={[styles.root, { backgroundColor: palette.background }]}>
      <Animated.ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        bounces
        decelerationRate="fast"
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={scrollHandler}
        onScrollEndDrag={handleScrollEnd}
        onMomentumScrollEnd={handleScrollEnd}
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
              pageWidth={pageWidth}
              scrollX={scrollX}
            >
              {descriptor ? descriptor.render() : null}
            </AnimatedTabPage>
          );
        })}
      </Animated.ScrollView>

      {/* Floating Liquid Glass Bottom Tab Bar */}
      <View
        pointerEvents="box-none"
        style={[styles.tabBarOuter, { bottom: bottomOffset }]}
      >
        <View
          onLayout={(e) => setBarWidth(e.nativeEvent.layout.width)}
          style={styles.tabBarShadow}
        >
          <LiquidGlassSurface
            isInteractive
            style={[
              styles.tabBarGlass,
              { borderColor: palette.tabGlassBorder },
            ]}
          >
            <Animated.View
              pointerEvents="none"
              style={[
                styles.activeIndicator,
                {
                  backgroundColor: palette.primarySoft,
                  borderColor: palette.surfaceContainerHigh,
                },
                indicatorStyle,
              ]}
            />

            {TAB_ORDER.map((name, idx) => (
              <AnimatedTabButton
                key={name}
                index={idx}
                pageWidth={pageWidth}
                scrollX={scrollX}
                meta={TAB_META[name]}
                focused={activeIndex === idx}
                onPress={() => {
                  if (idx !== activeIndex) {
                    navigation.navigate(name as never);
                  }
                }}
              />
            ))}
          </LiquidGlassSurface>
        </View>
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
  root: { flex: 1 },
  pager: { flex: 1 },
  tabBarOuter: {
    position: 'absolute',
    left: 16,
    right: 16,
    alignItems: 'center',
  },
  tabBarShadow: {
    width: '100%',
    maxWidth: 460,
    borderRadius: Radius.full,
    shadowColor: '#0F172A',
    shadowOpacity: 0.12,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 8 },
    elevation: 10,
  },
  tabBarGlass: {
    height: 66,
    borderRadius: Radius.full,
    borderWidth: 1,
    paddingHorizontal: 6,
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
  },
  activeIndicator: {
    position: 'absolute',
    left: 6,
    top: 6,
    bottom: 6,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  tabItem: {
    flex: 1,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  tabLayer: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  tabLabel: {
    fontSize: 11,
  },
});
