import { MaterialIcons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Radius, Spacing, TouchTarget } from '../constants/theme';
import { useApp } from '../context/AppContext';
import { BlockSlot } from '../types/parking';

interface SlotGridProps {
  slots: BlockSlot[];
  selectedCode: string | null;
  onSelectSlot: (slot: BlockSlot) => void;
}

export function SlotGrid({ slots, selectedCode, onSelectSlot }: SlotGridProps) {
  const { palette } = useApp();

  return (
    <View style={styles.grid}>
      {(slots ?? []).map((slot) => {
        const isSelected = slot.code === selectedCode;
        const availableTone = palette.status.available;

        return (
          <Pressable
            key={slot.id}
            onPress={() => onSelectSlot(slot)}
            accessibilityRole="button"
            accessibilityState={{ selected: isSelected }}
            accessibilityLabel={`Slot ${slot.code}, ${slot.occupied ? 'Terisi' : 'Kosong'}`}
            style={({ pressed }) => [
              styles.slotCell,
              slot.occupied
                ? {
                    backgroundColor: palette.surfaceContainerHighest,
                    borderColor: palette.outlineVariant,
                  }
                : {
                    backgroundColor: availableTone.bg,
                    borderColor: availableTone.border,
                  },
              isSelected && {
                borderWidth: 2,
                borderColor: palette.primary,
              },
              pressed && { opacity: 0.78 },
            ]}
          >
            <Text
              style={[
                styles.slotCode,
                {
                  color: slot.occupied
                    ? palette.onSurfaceVariant
                    : availableTone.text,
                },
              ]}
            >
              {slot.code}
            </Text>
            <MaterialIcons
              name={slot.occupied ? 'close' : 'check'}
              size={14}
              color={
                slot.occupied
                  ? palette.onSurfaceVariant
                  : availableTone.text
              }
              importantForAccessibility="no"
            />
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  slotCell: {
    width: '14.8%',
    minWidth: 44,
    minHeight: TouchTarget.min,
    borderRadius: Radius.sm,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  slotCode: {
    fontSize: 11,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
});
