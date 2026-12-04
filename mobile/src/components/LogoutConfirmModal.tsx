import { MaterialIcons } from '@expo/vector-icons';
import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { AppModal } from './AppModal';
import { IconSize, Radius, Spacing, TouchTarget } from '../constants/theme';
import { useApp } from '../context/AppContext';
import { LiquidGlassSurface } from './LiquidGlassSurface';

interface LogoutConfirmModalProps {
  visible: boolean;
  nim: string;
  onCancel: () => void;
  onConfirm: () => void;
}

export function LogoutConfirmModal({
  visible,
  nim,
  onCancel,
  onConfirm,
}: LogoutConfirmModalProps) {
  const { palette } = useApp();
  const fullTone = palette.status.full;

  return (
    <AppModal
      visible={visible}
      transparent
      animationType="fade"
      accessibilityViewIsModal
      onRequestClose={onCancel}
    >
      <View
        style={[
          styles.backdrop,
          Platform.OS === 'web'
            ? ({
                backdropFilter: 'blur(6px)',
                WebkitBackdropFilter: 'blur(6px)',
              } as ViewStyle)
            : null,
        ]}
      >
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={onCancel}
          accessibilityRole="button"
          accessibilityLabel="Tutup dialog konfirmasi keluar"
        />
        <LiquidGlassSurface
          elevated
          variant="card"
          showSpecularRim
          borderRadius={Radius.xl}
          style={styles.dialog}
        >
          <View
            style={[
              styles.iconCircle,
              {
                backgroundColor: fullTone.bg,
                borderColor: fullTone.border,
              },
            ]}
          >
            <MaterialIcons
              name="logout"
              size={IconSize.lg + 4}
              color={fullTone.text}
              importantForAccessibility="no"
            />
          </View>

          <Text style={[styles.title, { color: palette.onSurface }]}>
            Keluar dari E-PARKIR?
          </Text>
          <Text style={[styles.body, { color: palette.onSurfaceVariant }]}>
            Sesi akun untuk NIM {nim} akan dihapus dari perangkat ini. Anda perlu masuk kembali untuk melihat slot parkir.
          </Text>

          <View style={styles.buttonRow}>
            <Pressable
              onPress={onCancel}
              accessibilityRole="button"
              accessibilityLabel="Batal keluar"
              style={({ pressed }) => [
                styles.button,
                {
                  backgroundColor: palette.surfaceContainerHighest,
                  opacity: pressed ? 0.8 : 1,
                },
              ]}
            >
              <Text style={[styles.buttonText, { color: palette.onSurface }]}>
                Batal
              </Text>
            </Pressable>
            <Pressable
              onPress={onConfirm}
              accessibilityRole="button"
              accessibilityLabel="Ya, keluar dari akun"
              style={({ pressed }) => [
                styles.button,
                {
                  backgroundColor: fullTone.accent,
                  opacity: pressed ? 0.85 : 1,
                },
              ]}
            >
              <Text style={[styles.buttonText, { color: '#FFFFFF' }]}>
                Ya, Keluar
              </Text>
            </Pressable>
          </View>
        </LiquidGlassSurface>
      </View>
    </AppModal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 18, 28, 0.58)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.pageMargin,
  },
  dialog: {
    width: '100%',
    maxWidth: 326,
    padding: Spacing.xl,
    alignItems: 'center',
    gap: Spacing.md,
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    textAlign: 'center',
  },
  body: {
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
  buttonRow: {
    width: '100%',
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.xs,
  },
  button: {
    flex: 1,
    minHeight: TouchTarget.min,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    fontSize: 14,
    fontWeight: '700',
  },
});
