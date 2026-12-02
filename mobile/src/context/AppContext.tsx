import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useColorScheme } from 'react-native';
import { Colors, ThemePalette } from '../constants/theme';
import { INITIAL_PARKING_AREAS } from '../data/parkingData';
import { ApiHttpError, eparkirApi } from '../services/api';
import {
  MapMode,
  ParkingArea,
  SyncStatus,
  ThemeMode,
  UserSession,
} from '../types/parking';

const SESSION_KEY = 'eparkir_session';
const THEME_KEY = 'eparkir_theme';
const MAP_MODE_KEY = 'eparkir_map_mode';
const ONBOARDING_KEY = 'eparkir_onboarding_done';
const CACHED_AREAS_KEY = 'eparkir_cached_areas';
const CACHED_UPDATED_KEY = 'eparkir_cached_updated';

interface AppContextValue {
  user: UserSession | null;
  isHydrating: boolean;
  areas: ParkingArea[];
  lastUpdated: string;
  syncStatus: SyncStatus;
  themeMode: ThemeMode;
  mapMode: MapMode;
  hasSeenOnboarding: boolean;
  isDark: boolean;
  palette: ThemePalette;
  selectedTrendAreaId: string;
  setSelectedTrendAreaId: (id: string) => void;
  setThemeMode: (mode: ThemeMode) => void;
  setMapMode: (mode: MapMode) => void;
  dismissOnboarding: () => void;
  login: (nim: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshAreas: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useColorScheme();
  const [user, setUser] = useState<UserSession | null>(null);
  const [isHydrating, setIsHydrating] = useState(true);
  const [areas, setAreas] = useState<ParkingArea[]>(INITIAL_PARKING_AREAS);
  const [lastUpdated, setLastUpdated] = useState('10.24 WITA');
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('idle');
  const [themeMode, setThemeModeState] = useState<ThemeMode>('light');
  const [mapMode, setMapModeState] = useState<MapMode>('2d');
  const [hasSeenOnboarding, setHasSeenOnboarding] = useState(true);
  const [selectedTrendAreaId, setSelectedTrendAreaId] = useState('gedung-c-motor');

  const refreshAreas = useCallback(async () => {
    setSyncStatus((prev) => (prev === 'idle' ? 'loading' : prev));
    try {
      const res = await eparkirApi.fetchAreas();
      if (res.data.length > 0) {
        setAreas(res.data);
        setLastUpdated(res.lastUpdated);
        setSyncStatus('live');
        AsyncStorage.multiSet([
          [CACHED_AREAS_KEY, JSON.stringify(res.data)],
          [CACHED_UPDATED_KEY, res.lastUpdated],
        ]).catch(() => {});
      }
    } catch {
      setSyncStatus('cached');
    }
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const [
          savedSession,
          savedTheme,
          savedMapMode,
          savedOnboarding,
          savedAreas,
          savedUpdated,
        ] = await Promise.all([
          AsyncStorage.getItem(SESSION_KEY),
          AsyncStorage.getItem(THEME_KEY),
          AsyncStorage.getItem(MAP_MODE_KEY),
          AsyncStorage.getItem(ONBOARDING_KEY),
          AsyncStorage.getItem(CACHED_AREAS_KEY),
          AsyncStorage.getItem(CACHED_UPDATED_KEY),
        ]);

        if (savedSession) {
          setUser(JSON.parse(savedSession) as UserSession);
        }
        if (savedTheme === 'light' || savedTheme === 'dark' || savedTheme === 'system') {
          setThemeModeState(savedTheme);
        }
        if (savedMapMode === '2d' || savedMapMode === '3d') {
          setMapModeState(savedMapMode);
        }
        setHasSeenOnboarding(savedOnboarding === '1');
        if (savedAreas) {
          const parsed = JSON.parse(savedAreas) as ParkingArea[];
          if (Array.isArray(parsed) && parsed.length > 0) {
            setAreas(parsed);
          }
        }
        if (savedUpdated) {
          setLastUpdated(savedUpdated);
        }
      } catch {
        // Keep defaults on storage failure
      } finally {
        setIsHydrating(false);
      }

      refreshAreas();
    })();
  }, [refreshAreas]);

  const isDark =
    themeMode === 'dark' || (themeMode === 'system' && systemScheme === 'dark');
  const palette = isDark ? Colors.dark : Colors.light;

  const setThemeMode = (mode: ThemeMode) => {
    setThemeModeState(mode);
    AsyncStorage.setItem(THEME_KEY, mode).catch(() => {});
  };

  const setMapMode = (mode: MapMode) => {
    setMapModeState(mode);
    AsyncStorage.setItem(MAP_MODE_KEY, mode).catch(() => {});
  };

  const dismissOnboarding = () => {
    setHasSeenOnboarding(true);
    AsyncStorage.setItem(ONBOARDING_KEY, '1').catch(() => {});
  };

  const login = async (nim: string, password: string) => {
    let session: UserSession;
    try {
      session = await eparkirApi.loginAis(nim, password);
    } catch (err) {
      if (err instanceof ApiHttpError && err.status >= 400 && err.status < 500) {
        throw err;
      }
      // Demo fallback when backend server is unreachable or times out
      session = {
        nim,
        name: nim === '2209106042' ? 'Raka Pratama' : `Mahasiswa ${nim.slice(-4)}`,
        faculty: 'Fakultas Teknik · AIS Unmul',
      };
    }
    setUser(session);
    await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(session));
  };

  const logout = async () => {
    try {
      await eparkirApi.logoutAis();
    } catch {
      // Offline logout fallback
    }
    setUser(null);
    await AsyncStorage.removeItem(SESSION_KEY);
  };

  return (
    <AppContext.Provider
      value={{
        user,
        isHydrating,
        areas,
        lastUpdated,
        syncStatus,
        themeMode,
        mapMode,
        hasSeenOnboarding,
        isDark,
        palette,
        selectedTrendAreaId,
        setSelectedTrendAreaId,
        setThemeMode,
        setMapMode,
        dismissOnboarding,
        login,
        logout,
        refreshAreas,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
