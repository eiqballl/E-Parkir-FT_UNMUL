import { MaterialIcons } from '@expo/vector-icons';
import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { IconSize, Radius, Spacing, TouchTarget } from '../constants/theme';
import { useApp } from '../context/AppContext';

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
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      accessibilityViewIsModal
      onRequestClose={onCancel}
    >
      <View style={styles.backdrop}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={onCancel}
          accessibilityRole="button"
          accessibilityLabel="Tutup dialog konfirmasi keluar"
        />
        <View
          style={[
            styles.dialog,
            {
              backgroundColor: palette.surface,
              borderColor: palette.outlineVariant,
            },
          ]}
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
            Sesi AIS untuk NIM {nim} akan dihapus dari perangkat ini. Anda perlu masuk kembali untuk melihat slot parkir.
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
        </View>
      </View>
    </Modal>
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
    maxWidth: 340,
    borderRadius: Radius.xl,
    borderWidth: 1,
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
