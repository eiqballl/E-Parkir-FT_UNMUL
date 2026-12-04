import { ImageSourcePropType } from 'react-native';
import { BlockSlot } from '../types/parking';

export interface LotSlotLayout {
  code: string;
  /** Left position in percentage (0..100) relative to image width */
  x: number;
  /** Top position in percentage (0..100) relative to image height */
  y: number;
  /** Width in percentage (0..100) relative to image width */
  w: number;
  /** Height in percentage (0..100) relative to image height */
  h: number;
  /** Rotation angle in degrees around the slot center */
  rotation: number;
}

export interface LotLayout {
  areaKey: string;
  label: string;
  image: ImageSourcePropType | null;
  aspectRatio: number;
  slots: LotSlotLayout[];
}

export interface ResolvedLotSlot {
  layout: LotSlotLayout;
  slot: BlockSlot;
}

export const LOT_LAYOUTS: Record<string, LotLayout> = {
  'gedung-c-mobil': {
    areaKey: 'gedung-c-mobil',
    label: 'Parkiran Gedung C · Mobil',
    // Ganti dengan require('../../assets/lots/gedung-c-mobil.png') saat gambar denah tersedia
    image: null,
    aspectRatio: 16 / 10,
    slots: [
      { code: 'A01', x: 9, y: 20, w: 19, h: 24, rotation: 0 },
      { code: 'A02', x: 30, y: 20, w: 19, h: 24, rotation: 0 },
      { code: 'A03', x: 51, y: 20, w: 19, h: 24, rotation: 0 },
      { code: 'A04', x: 72, y: 20, w: 19, h: 24, rotation: 0 },
      { code: 'B01', x: 9, y: 58, w: 19, h: 24, rotation: 0 },
      { code: 'B02', x: 30, y: 58, w: 19, h: 24, rotation: 0 },
      { code: 'B03', x: 51, y: 58, w: 19, h: 24, rotation: 0 },
      { code: 'B04', x: 72, y: 58, w: 19, h: 24, rotation: 0 },
    ],
  },
};

export function getLotLayout(areaKey: string): LotLayout | null {
  return LOT_LAYOUTS[areaKey] ?? null;
}

/**
 * Match API slots to configured layout slots.
 * Primary: match by normalized slot code; fallback: match by array index.
 * Extra API slots beyond the layout are ignored so summary counts match the map.
 */
export function resolveLayoutSlots(
  layout: LotLayout,
  apiSlots: BlockSlot[]
): ResolvedLotSlot[] {
  const byCode = new Map<string, BlockSlot>();
  for (const s of apiSlots) {
    byCode.set(s.code.trim().toUpperCase(), s);
  }

  return layout.slots.map((layoutSlot, index) => {
    const normalizedCode = layoutSlot.code.trim().toUpperCase();
    const matched = byCode.get(normalizedCode) ?? apiSlots[index];
    return {
      layout: layoutSlot,
      slot: matched
        ? { ...matched, code: layoutSlot.code }
        : { id: layoutSlot.code, code: layoutSlot.code, occupied: false },
    };
  });
}
