import { MaterialIcons } from '@expo/vector-icons';
import { Href, useRouter } from 'expo-router';
import React from 'react';
import { StyleSheet } from 'react-native';
import { IconSize, Shadows, TouchTarget } from '../constants/theme';
import { useApp } from '../context/AppContext';
import { LiquidGlassSurface } from './LiquidGlassSurface';
import { MotionPressable } from './MotionPressable';

interface GlassBackButtonProps {
  fallbackHref?: Href;
  label?: string;
}

/**
 * Floating Liquid Glass circular back button that safely falls back when no
 * navigator history exists (e.g., direct deep link or browser page reload).
 */
export function GlassBackButton({
  fallbackHref = '/',
  label = 'Kembali',
}: GlassBackButtonProps) {
  const { palette } = useApp();
  const router = useRouter();

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace(fallbackHref);
  };

  return (
    <MotionPressable
      onPress={handleBack}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={[styles.backBtn, Shadows.card]}
    >
      <LiquidGlassSurface
        isInteractive
        showSpecularRim
        borderRadius={23}
        style={StyleSheet.absoluteFill}
      />
      <MaterialIcons
        name="arrow-back"
        size={IconSize.md}
        color={palette.onSurface}
        importantForAccessibility="no"
      />
    </MotionPressable>
  );
}

const styles = StyleSheet.create({
  backBtn: {
    width: TouchTarget.min - 2,
    height: TouchTarget.min - 2,
    borderRadius: 23,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
