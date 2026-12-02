import { MaterialIcons } from '@expo/vector-icons';
import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { IconSize, Radius, Spacing, TouchTarget } from '../constants/theme';
import { useApp } from '../context/AppContext';

interface StateBannerProps {
  type: 'loading' | 'offline' | 'error' | 'empty';
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function StateBanner({
  type,
  title,
  description,
  actionLabel,
  onAction,
}: StateBannerProps) {
  const { palette } = useApp();

  const tone =
    type === 'error'
      ? palette.status.full
      : type === 'offline'
      ? palette.status.warning
      : {
          bg: palette.surfaceContainerLow,
          text: palette.onSurface,
          accent: palette.primary,
          border: palette.outlineVariant,
        };

  const iconName =
    type === 'error'
      ? 'error-outline'
      : type === 'offline'
      ? 'cloud-off'
      : 'info-outline';

  return (
    <View
      accessible
      accessibilityRole={type === 'error' ? 'alert' : 'text'}
      accessibilityLiveRegion="polite"
      style={[
        styles.container,
        {
          backgroundColor: tone.bg,
          borderColor: tone.border,
        },
      ]}
    >
      <View style={styles.row}>
        {type === 'loading' ? (
          <ActivityIndicator size="small" color={tone.accent} />
        ) : (
          <MaterialIcons
            name={iconName}
            size={IconSize.md}
            color={tone.accent}
            importantForAccessibility="no"
          />
        )}
        <View style={styles.textWrap}>
          <Text style={[styles.title, { color: tone.text }]}>{title}</Text>
          {description ? (
            <Text style={[styles.desc, { color: tone.text }]}>
              {description}
            </Text>
          ) : null}
        </View>
      </View>

      {actionLabel && onAction ? (
        <Pressable
          onPress={onAction}
          accessibilityRole="button"
          accessibilityLabel={actionLabel}
          style={({ pressed }) => [
            styles.actionBtn,
            {
              backgroundColor: palette.surface,
              borderColor: tone.border,
              opacity: pressed ? 0.78 : 1,
            },
          ]}
        >
          <Text style={[styles.actionText, { color: palette.onSurface }]}>
            {actionLabel}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
  },
  textWrap: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontSize: 13,
    fontWeight: '700',
  },
  desc: {
    fontSize: 12,
    lineHeight: 17,
    opacity: 0.92,
  },
  actionBtn: {
    alignSelf: 'flex-start',
    minHeight: TouchTarget.min - 8,
    paddingHorizontal: Spacing.md,
    borderRadius: Radius.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionText: {
    fontSize: 12,
    fontWeight: '600',
  },
});
