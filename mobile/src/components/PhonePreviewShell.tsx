import { MaterialIcons } from '@expo/vector-icons';
import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { Platform, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { FontFamily, Radius } from '../constants/theme';
import { useApp } from '../context/AppContext';

interface PhoneModalHostContextValue {
  isFramed: boolean;
  setModal: (id: string, node: React.ReactNode | null) => void;
}

const PhoneModalHostContext = createContext<PhoneModalHostContextValue>({
  isFramed: false,
  setModal: () => {},
});

export function usePhoneModalHost() {
  return useContext(PhoneModalHostContext);
}

interface ModalEntry {
  id: string;
  node: React.ReactNode;
}

export function PhonePreviewShell({ children }: { children: React.ReactNode }) {
  const { width, height } = useWindowDimensions();
  const { isDark, palette } = useApp();
  const [modals, setModals] = useState<ModalEntry[]>([]);

  const showPhoneFrame = Platform.OS === 'web' && width > 540;

  const setModal = useCallback((id: string, node: React.ReactNode | null) => {
    setModals((prev) => {
      const idx = prev.findIndex((item) => item.id === id);
      if (node === null) {
        if (idx === -1) return prev;
        return prev.filter((item) => item.id !== id);
      }
      if (idx === -1) {
        return [...prev, { id, node }];
      }
      const next = prev.slice();
      next[idx] = { id, node };
      return next;
    });
  }, []);

  const hostContextValue = useMemo(
    () => ({ isFramed: showPhoneFrame, setModal }),
    [showPhoneFrame, setModal]
  );

  if (!showPhoneFrame) {
    return (
      <PhoneModalHostContext.Provider value={hostContextValue}>
        {children}
      </PhoneModalHostContext.Provider>
    );
  }

  const frameHeight = Math.min(824, Math.max(680, height - 32));
  const frameWidth = Math.max(368, Math.min(392, Math.round(frameHeight * (390 / 844))));

  return (
    <PhoneModalHostContext.Provider value={hostContextValue}>
      <View
        style={[
          styles.stage,
          {
            backgroundColor: isDark ? '#07080B' : '#E9EEF6',
          },
        ]}
      >
        <View
          style={[
            styles.bezel,
            {
              width: frameWidth + 20,
              height: frameHeight + 20,
              backgroundColor: '#11141C',
              borderColor: '#2A3040',
            },
          ]}
        >
          <View
            style={[
              styles.screen,
              {
                width: frameWidth,
                height: frameHeight,
                backgroundColor: palette.background,
              },
            ]}
          >
            {/* iPhone Status Bar + Dynamic Island */}
            <View
              pointerEvents="none"
              style={[
                styles.statusBar,
                { backgroundColor: 'transparent' },
              ]}
            >
              <Text style={[styles.statusTime, { color: palette.onBackground }]}>
                20:49
              </Text>

              <View style={styles.dynamicIsland}>
                <View style={styles.cameraLens} />
              </View>

              <View style={styles.statusIcons}>
                <MaterialIcons
                  name="signal-cellular-alt"
                  size={14}
                  color={palette.onBackground}
                />
                <MaterialIcons
                  name="wifi"
                  size={14}
                  color={palette.onBackground}
                />
                <MaterialIcons
                  name="battery-full"
                  size={15}
                  color={palette.onBackground}
                />
              </View>
            </View>

            <View style={styles.appArea}>{children}</View>

            {/* In-frame modal host overlay */}
            {modals.length > 0 && (
              <View pointerEvents="box-none" style={[StyleSheet.absoluteFill, styles.modalHost]}>
                {modals.map((entry) => (
                  <React.Fragment key={entry.id}>{entry.node}</React.Fragment>
                ))}
              </View>
            )}

            {/* Home Indicator */}
            <View pointerEvents="none" style={styles.homeIndicatorWrap}>
              <View
                style={[
                  styles.homeIndicator,
                  {
                    backgroundColor: isDark
                      ? 'rgba(255,255,255,0.28)'
                      : 'rgba(15,23,42,0.22)',
                  },
                ]}
              />
            </View>
          </View>
        </View>
      </View>
    </PhoneModalHostContext.Provider>
  );
}

const styles = StyleSheet.create({
  stage: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  bezel: {
    borderRadius: 50,
    borderWidth: 2,
    padding: 8,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#0F172A',
    shadowOpacity: 0.28,
    shadowRadius: 36,
    shadowOffset: { width: 0, height: 18 },
    elevation: 18,
  },
  screen: {
    borderRadius: 42,
    overflow: 'hidden',
    position: 'relative',
  },
  statusBar: {
    height: 36,
    paddingHorizontal: 22,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    zIndex: 20,
  },
  statusTime: {
    fontSize: 12,
    fontFamily: FontFamily.bold,
    fontVariant: ['tabular-nums'],
    width: 48,
  },
  dynamicIsland: {
    width: 94,
    height: 24,
    borderRadius: Radius.full,
    backgroundColor: '#0A0B0E',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingRight: 8,
  },
  cameraLens: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#1E293B',
  },
  statusIcons: {
    width: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 3,
  },
  appArea: {
    flex: 1,
    overflow: 'hidden',
  },
  modalHost: {
    zIndex: 25,
  },
  homeIndicatorWrap: {
    position: 'absolute',
    bottom: 4,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 30,
  },
  homeIndicator: {
    width: 116,
    height: 4,
    borderRadius: Radius.full,
  },
});
