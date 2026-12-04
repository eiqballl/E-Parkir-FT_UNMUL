import { MaterialIcons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import {
  LayoutAnimation,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  UIManager,
  View,
} from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { FontFamily, Radius, Spacing, TouchTarget } from '../constants/theme';
import { useApp } from '../context/AppContext';

if (
  Platform.OS === 'android' &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const GUIDE_STEPS = [
  'Pilih jenis kendaraanmu',
  'Lihat area yang masih kosong',
  'Ketuk area untuk melihat denah parkirnya',
] as const;

interface HowToUseGuideProps {
  onDismiss: () => void;
}

export function HowToUseGuide({ onDismiss }: HowToUseGuideProps) {
  const { palette } = useApp();
  const reducedMotion = Boolean(useReducedMotion());
  const [expanded, setExpanded] = useState(false);
  const contentOpacity = useSharedValue(1);

  useEffect(() => {
    if (reducedMotion) {
      contentOpacity.value = 1;
      return;
    }
    contentOpacity.value = 0.4;
    contentOpacity.value = withTiming(1, {
      duration: 200,
      easing: Easing.out(Easing.cubic),
    });
  }, [expanded, reducedMotion, contentOpacity]);

  const contentAnimStyle = useAnimatedStyle(() => ({
    opacity: contentOpacity.value,
  }));

  const handleExpand = () => {
    if (!reducedMotion && Platform.OS !== 'web') {
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    }
    setExpanded(true);
  };

  const handleDismiss = () => {
    if (!reducedMotion && Platform.OS !== 'web') {
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    }
    setExpanded(false);
    onDismiss();
  };

  if (!expanded) {
    return (
      <Pressable
        onPress={handleExpand}
        accessibilityRole="button"
        accessibilityState={{ expanded: false }}
        accessibilityLabel="Cara pakai, 3 langkah. Ketuk untuk melihat"
        style={({ pressed }) => [
          styles.compactBar,
          {
            backgroundColor: palette.primarySoft,
            borderColor: palette.surfaceContainerHigh,
            opacity: pressed ? 0.84 : 1,
          },
        ]}
      >
        <View style={styles.compactLeft}>
          <MaterialIcons
            name="help-outline"
            size={18}
            color={palette.primary}
            importantForAccessibility="no"
          />
          <Text style={[styles.compactTitle, { color: palette.onSurface }]}>
            Cara pakai, 3 langkah
          </Text>
        </View>

        <View style={styles.compactRight}>
          <Text style={[styles.seeText, { color: palette.primary }]}>
            Lihat
          </Text>
          <MaterialIcons
            name="keyboard-arrow-down"
            size={18}
            color={palette.primary}
            importantForAccessibility="no"
          />
        </View>
      </Pressable>
    );
  }

  return (
    <Animated.View
      style={[
        styles.expandedCard,
        {
          backgroundColor: palette.primarySoft,
          borderColor: palette.surfaceContainerHigh,
        },
        contentAnimStyle,
      ]}
    >
      <View style={styles.expandedHeader}>
        <Text
          accessibilityRole="header"
          style={[styles.expandedTitle, { color: palette.onSurface }]}
        >
          Cara pakai, tiga langkah
        </Text>
        <Pressable
          onPress={handleDismiss}
          accessibilityRole="button"
          accessibilityLabel="Tutup panduan cara pakai"
          style={({ pressed }) => [
            styles.closeBtn,
            { opacity: pressed ? 0.65 : 1 },
          ]}
        >
          <MaterialIcons
            name="close"
            size={18}
            color={palette.onSurfaceVariant}
            importantForAccessibility="no"
          />
        </Pressable>
      </View>

      <View style={styles.stepsList}>
        {GUIDE_STEPS.map((label, index) => (
          <View key={label} style={styles.stepRow}>
            <View
              style={[
                styles.stepCircle,
                { backgroundColor: palette.primary },
              ]}
            >
              <Text style={[styles.stepNumber, { color: palette.onCta }]}>
                {index + 1}
              </Text>
            </View>
            <Text style={[styles.stepText, { color: palette.onSurface }]}>
              {label}
            </Text>
          </View>
        ))}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  compactBar: {
    width: '100%',
    minHeight: TouchTarget.min,
    borderRadius: Radius.lg,
    borderWidth: 1,
    paddingHorizontal: Spacing.md + 2,
    paddingVertical: Spacing.sm + 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  compactLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    flex: 1,
  },
  compactTitle: {
    fontSize: 13.5,
    fontFamily: FontFamily.semiBold,
  },
  compactRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  seeText: {
    fontSize: 13,
    fontFamily: FontFamily.bold,
  },
  expandedCard: {
    width: '100%',
    borderRadius: Radius.lg,
    borderWidth: 1,
    paddingLeft: Spacing.lg,
    paddingRight: Spacing.sm,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.md + 2,
    gap: Spacing.xs,
  },
  expandedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  expandedTitle: {
    fontSize: 14.5,
    fontFamily: FontFamily.bold,
    flex: 1,
  },
  closeBtn: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepsList: {
    gap: Spacing.sm + 2,
    paddingRight: Spacing.sm,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm + 2,
  },
  stepCircle: {
    width: 22,
    height: 22,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  stepNumber: {
    fontSize: 12,
    fontFamily: FontFamily.bold,
    fontVariant: ['tabular-nums'],
  },
  stepText: {
    fontSize: 13.5,
    fontFamily: FontFamily.medium,
    flex: 1,
  },
});
