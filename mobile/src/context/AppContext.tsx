import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { ActivityIndicator, View, useColorScheme } from 'react-native';
import { Colors, ThemePalette } from '../constants/theme';
import { INITIAL_PARKING_AREAS } from '../data/parkingData';
import { ApiHttpError, eparkirApi } from '../services/api';
import {
  MapMode,
  ParkingArea,
  SyncStatus,
  ThemeMode,
  UserSession,
  VehicleFilter,
} from '../types/parking';

const PRODI_BY_NIM_PREFIX: Record<string, string> = {
  '0901': 'Teknik Sipil',
  '0902': 'Teknik Industri',
  '0903': 'Teknik Pertambangan',
  '0904': 'Teknik Lingkungan',
  '0907': 'Teknik Elektro',
  '0908': 'Teknik Kimia',
  '0909': 'Teknik Mesin',
  '0910': 'Informatika',
  '0911': 'Sistem Informasi',
  '0912': 'Arsitektur',
};

function resolveProdiFaculty(nim: string, current?: string): string {
  if (current && !current.includes('AIS')) {
    return current;
  }
  const prodi = PRODI_BY_NIM_PREFIX[nim.slice(2, 6)] ?? 'Informatika';
  return `${prodi} · Fakultas Teknik`;
}

const SESSION_KEY = 'eparkir_session';
const THEME_KEY = 'eparkir_theme';
const MAP_MODE_KEY = 'eparkir_map_mode';
const ONBOARDING_KEY = 'eparkir_onboarding_done';
const DEFAULT_VEHICLE_KEY = 'eparkir_default_vehicle';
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
  selectedMapAreaId: string;
  setSelectedMapAreaId: (id: string) => void;
  defaultVehicle: VehicleFilter;
  hasChosenDefaultVehicle: boolean;
  setDefaultVehicle: (vehicle: VehicleFilter) => void;
  setThemeMode: (mode: ThemeMode) => void;
  setMapMode: (mode: MapMode) => void;
  dismissOnboarding: () => void;
  login: (nim: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshAreas: () => Promise<void>;
}

const GLOBAL_CTX_KEY = '__EPARKIR_APP_CONTEXT__';
const globalScope = globalThis as typeof globalThis & {
  [GLOBAL_CTX_KEY]?: React.Context<AppContextValue | undefined>;
};
const AppContext =
  globalScope[GLOBAL_CTX_KEY] ??
  (globalScope[GLOBAL_CTX_KEY] = createContext<AppContextValue | undefined>(
    undefined
  ));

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
  const [selectedMapAreaId, setSelectedMapAreaId] = useState('gedung-c-motor');
  const [defaultVehicle, setDefaultVehicleState] = useState<VehicleFilter>('all');
  const [hasChosenDefaultVehicle, setHasChosenDefaultVehicle] = useState(false);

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
          savedDefaultVehicle,
          savedAreas,
          savedUpdated,
        ] = await Promise.all([
          AsyncStorage.getItem(SESSION_KEY),
          AsyncStorage.getItem(THEME_KEY),
          AsyncStorage.getItem(MAP_MODE_KEY),
          AsyncStorage.getItem(ONBOARDING_KEY),
          AsyncStorage.getItem(DEFAULT_VEHICLE_KEY),
          AsyncStorage.getItem(CACHED_AREAS_KEY),
          AsyncStorage.getItem(CACHED_UPDATED_KEY),
        ]);

        if (savedSession) {
          const parsedSession = JSON.parse(savedSession) as UserSession;
          setUser({
            ...parsedSession,
            faculty: resolveProdiFaculty(parsedSession.nim, parsedSession.faculty),
          });
        }
        if (savedTheme === 'light' || savedTheme === 'dark' || savedTheme === 'system') {
          setThemeModeState(savedTheme);
        }
        if (savedMapMode === '2d' || savedMapMode === '3d') {
          setMapModeState(savedMapMode);
        }
        setHasSeenOnboarding(savedOnboarding === '1');
        if (
          savedDefaultVehicle === 'motor' ||
          savedDefaultVehicle === 'mobil' ||
          savedDefaultVehicle === 'all'
        ) {
          setDefaultVehicleState(savedDefaultVehicle);
          setHasChosenDefaultVehicle(true);
        }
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

  const setDefaultVehicle = (vehicle: VehicleFilter) => {
    setDefaultVehicleState(vehicle);
    setHasChosenDefaultVehicle(true);
    AsyncStorage.setItem(DEFAULT_VEHICLE_KEY, vehicle).catch(() => {});
  };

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
        name: nim === '2509116041' ? 'Ahmad Fajar Novia' : `Mahasiswa ${nim.slice(-4)}`,
        faculty: resolveProdiFaculty(nim),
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
        selectedMapAreaId,
        setSelectedMapAreaId,
        defaultVehicle,
        hasChosenDefaultVehicle,
        setDefaultVehicle,
        setThemeMode,
        setMapMode,
        dismissOnboarding,
        login,
        logout,
        refreshAreas,
      }}
    >
      {isHydrating ? (
        <View
          style={{
            flex: 1,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: palette.background,
          }}
        >
          <ActivityIndicator size="small" color={palette.primary} />
        </View>
      ) : (
        children
      )}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
