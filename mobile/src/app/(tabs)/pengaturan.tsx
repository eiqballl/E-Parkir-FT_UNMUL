import { MaterialIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { GlassSegmentedControl } from '../../components/GlassSegmentedControl';
import { GlossyHeader } from '../../components/GlossyHeader';
import { GlossySurface } from '../../components/GlossySurface';
import { LogoutConfirmModal } from '../../components/LogoutConfirmModal';
import { MotionPressable } from '../../components/MotionPressable';
import {
  FontFamily,
  IconSize,
  Radius,
  Shadows,
  Spacing,
  TouchTarget,
} from '../../constants/theme';
import { useApp } from '../../context/AppContext';
import { ThemeMode, VehicleFilter } from '../../types/parking';

export default function PengaturanScreen() {
  const {
    user,
    palette,
    themeMode,
    setThemeMode,
    defaultVehicle,
    setDefaultVehicle,
    logout,
  } = useApp();
  const router = useRouter();
  const [logoutVisible, setLogoutVisible] = useState(false);

  const handleConfirmLogout = async () => {
    setLogoutVisible(false);
    await logout();
    router.replace('/login');
  };

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      style={[styles.container, { backgroundColor: palette.background }]}
      contentContainerStyle={styles.content}
    >
      <GlossyHeader>
        <Text style={[styles.headerLabel, { color: palette.onSurfaceVariant }]}>
          Akun &amp; Preferensi
        </Text>
        <Text style={[styles.headerTitle, { color: palette.onBackground }]}>
          Pengaturan
        </Text>
      </GlossyHeader>

      <View style={styles.main}>
        {/* Reference 1 Centered Profile Card */}
        <View
          style={[
            styles.card,
            styles.profileCard,
            {
              backgroundColor: palette.surface,
              borderColor: palette.outlineVariant,
            },
            Shadows.card,
          ]}
        >
          <GlossySurface radius={36} style={styles.avatarRing}>
            <MaterialIcons
              name="person"
              size={30}
              color="#FFFFFF"
              importantForAccessibility="no"
            />
          </GlossySurface>
          <Text style={[styles.profileName, { color: palette.onSurface }]}>
            {user?.name ?? 'Mahasiswa Unmul'}
          </Text>
          <Text style={[styles.nimText, { color: palette.onSurfaceVariant }]}>
            NIM {user?.nim ?? '-'} · {user?.faculty ?? 'Informatika · Fakultas Teknik'}
          </Text>
        </View>

        {/* Mode Tampilan */}
        <View
          style={[
            styles.card,
            {
              backgroundColor: palette.surface,
              borderColor: palette.outlineVariant,
            },
            Shadows.card,
          ]}
        >
          <Text style={[styles.sectionTitle, { color: palette.onSurface }]}>
            Tampilan
          </Text>

          <GlassSegmentedControl<ThemeMode>
            value={themeMode}
            onChange={setThemeMode}
            accessibilityRole="radio"
            options={[
              {
                id: 'light',
                label: 'Terang',
                icon: 'light-mode',
                accessibilityLabel: 'Mode tampilan Terang',
              },
              {
                id: 'dark',
                label: 'Gelap',
                icon: 'dark-mode',
                accessibilityLabel: 'Mode tampilan Gelap',
              },
              {
                id: 'system',
                label: 'Sistem',
                icon: null,
                accessibilityLabel: 'Mode tampilan Sistem',
              },
            ]}
          />
        </View>

        {/* Kendaraan saya */}
        <View
          style={[
            styles.card,
            {
              backgroundColor: palette.surface,
              borderColor: palette.outlineVariant,
            },
            Shadows.card,
          ]}
        >
          <Text style={[styles.sectionTitle, { color: palette.onSurface }]}>
            Kendaraan saya
          </Text>

          <GlassSegmentedControl<VehicleFilter>
            value={defaultVehicle}
            onChange={setDefaultVehicle}
            accessibilityRole="radio"
            options={[
              {
                id: 'motor',
                label: 'Motor',
                icon: 'two-wheeler',
                accessibilityLabel: 'Kendaraan default Motor',
              },
              {
                id: 'mobil',
                label: 'Mobil',
                icon: 'directions-car',
                accessibilityLabel: 'Kendaraan default Mobil',
              },
              {
                id: 'all',
                label: 'Semua',
                icon: 'apps',
                accessibilityLabel: 'Kendaraan default Semua',
              },
            ]}
          />
        </View>

        {/* Bantuan dan Informasi */}
        <View
          style={[
            styles.card,
            {
              backgroundColor: palette.surface,
              borderColor: palette.outlineVariant,
              gap: 2,
            },
            Shadows.card,
          ]}
        >
          <Text
            style={[
              styles.sectionTitle,
              { color: palette.onSurface, marginBottom: 6 },
            ]}
          >
            Bantuan dan Informasi
          </Text>

          <MotionPressable
            onPress={async () => {
              await AsyncStorage.removeItem('eparkir.guideDismissed').catch(
                () => {}
              );
              router.navigate('/');
            }}
            accessibilityRole="button"
            accessibilityLabel="Tampilkan panduan cara pakai di Beranda"
            style={[
              styles.menuRow,
              { borderBottomColor: palette.outlineVariant },
            ]}
          >
            <View style={styles.menuLeft}>
              <View
                style={[
                  styles.menuIcon,
                  { backgroundColor: palette.primarySoft },
                ]}
              >
                <MaterialIcons
                  name="help-outline"
                  size={IconSize.md}
                  color={palette.primary}
                  importantForAccessibility="no"
                />
              </View>
              <Text style={[styles.menuText, { color: palette.onSurface }]}>
                Tampilkan cara pakai
              </Text>
            </View>
            <MaterialIcons
              name="chevron-right"
              size={IconSize.md}
              color={palette.outline}
              importantForAccessibility="no"
            />
          </MotionPressable>

          <MotionPressable
            onPress={() => router.push('/pengaturan/pusat-bantuan')}
            accessibilityRole="button"
            accessibilityLabel="Buka pusat bantuan"
            style={[
              styles.menuRow,
              { borderBottomColor: palette.outlineVariant },
            ]}
          >
            <View style={styles.menuLeft}>
              <View
                style={[
                  styles.menuIcon,
                  { backgroundColor: palette.primarySoft },
                ]}
              >
                <MaterialIcons
                  name="help"
                  size={IconSize.md}
                  color={palette.primary}
                  importantForAccessibility="no"
                />
              </View>
              <Text style={[styles.menuText, { color: palette.onSurface }]}>
                Pusat bantuan
              </Text>
            </View>
            <MaterialIcons
              name="chevron-right"
              size={IconSize.md}
              color={palette.outline}
              importantForAccessibility="no"
            />
          </MotionPressable>

          <MotionPressable
            onPress={() => router.push('/pengaturan/hubungi-admin')}
            accessibilityRole="button"
            accessibilityLabel="Hubungi administrator"
            style={[
              styles.menuRow,
              { borderBottomColor: palette.outlineVariant },
            ]}
          >
            <View style={styles.menuLeft}>
              <View
                style={[
                  styles.menuIcon,
                  { backgroundColor: palette.primarySoft },
                ]}
              >
                <MaterialIcons
                  name="support-agent"
                  size={IconSize.md}
                  color={palette.primary}
                  importantForAccessibility="no"
                />
              </View>
              <Text style={[styles.menuText, { color: palette.onSurface }]}>
                Hubungi administrator
              </Text>
            </View>
            <MaterialIcons
              name="chevron-right"
              size={IconSize.md}
              color={palette.outline}
              importantForAccessibility="no"
            />
          </MotionPressable>

          <MotionPressable
            onPress={() => router.push('/pengaturan/tentang')}
            accessibilityRole="button"
            accessibilityLabel="Tentang aplikasi"
            style={[
              styles.menuRow,
              { borderBottomColor: palette.outlineVariant },
            ]}
          >
            <View style={styles.menuLeft}>
              <View
                style={[
                  styles.menuIcon,
                  { backgroundColor: palette.primarySoft },
                ]}
              >
                <MaterialIcons
                  name="info"
                  size={IconSize.md}
                  color={palette.primary}
                  importantForAccessibility="no"
                />
              </View>
              <Text style={[styles.menuText, { color: palette.onSurface }]}>
                Tentang aplikasi
              </Text>
            </View>
            <MaterialIcons
              name="chevron-right"
              size={IconSize.md}
              color={palette.outline}
              importantForAccessibility="no"
            />
          </MotionPressable>

          <View style={[styles.menuRow, { borderBottomWidth: 0 }]}>
            <View style={styles.menuLeft}>
              <View
                style={[
                  styles.menuIcon,
                  { backgroundColor: palette.primarySoft },
                ]}
              >
                <MaterialIcons
                  name="verified"
                  size={IconSize.md}
                  color={palette.primary}
                  importantForAccessibility="no"
                />
              </View>
              <Text style={[styles.menuText, { color: palette.onSurface }]}>
                Versi aplikasi
              </Text>
            </View>
            <Text
              style={[styles.versionText, { color: palette.onSurfaceVariant }]}
            >
              v1.1.0
            </Text>
          </View>
        </View>

        {/* Logout Card */}
        <MotionPressable
          onPress={() => setLogoutVisible(true)}
          accessibilityRole="button"
          accessibilityLabel="Keluar akun"
          style={[
            styles.logoutBtn,
            {
              backgroundColor: palette.status.full.bg,
              borderColor: palette.status.full.border,
            },
          ]}
        >
          <MaterialIcons
            name="logout"
            size={18}
            color={palette.status.full.text}
            importantForAccessibility="no"
          />
          <Text
            style={[styles.logoutText, { color: palette.status.full.text }]}
          >
            Keluar Akun
          </Text>
        </MotionPressable>
      </View>

      <LogoutConfirmModal
        visible={logoutVisible}
        nim={user?.nim ?? '-'}
        onCancel={() => setLogoutVisible(false)}
        onConfirm={handleConfirmLogout}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingBottom: 98 },
  headerLabel: { fontSize: 13, fontFamily: FontFamily.medium },
  headerTitle: {
    fontSize: 24,
    fontFamily: FontFamily.extraBold,
    letterSpacing: -0.5,
  },
  main: {
    paddingHorizontal: Spacing.pageMargin,
    paddingTop: Spacing.sm,
    gap: Spacing.md,
  },
  card: {
    borderRadius: Radius.xl,
    borderWidth: 1,
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  profileCard: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
    gap: 6,
  },
  avatarRing: {
    width: 64,
    height: 64,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  profileName: {
    fontSize: 18,
    fontFamily: FontFamily.bold,
    letterSpacing: -0.2,
  },
  nimText: {
    fontSize: 13,
    fontFamily: FontFamily.medium,
    fontVariant: ['tabular-nums'],
  },
  sectionTitle: { fontSize: 15, fontFamily: FontFamily.bold },
  cardDesc: { fontSize: 13, fontFamily: FontFamily.regular, lineHeight: 18 },
  menuRow: {
    minHeight: TouchTarget.min + 4,
    paddingVertical: 10,
    borderBottomWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  menuLeft: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  menuIcon: {
    width: 36,
    height: 36,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuText: { fontSize: 14, fontFamily: FontFamily.semiBold },
  versionText: { fontSize: 13, fontFamily: FontFamily.semiBold },
  logoutBtn: {
    minHeight: TouchTarget.min + 4,
    borderRadius: Radius.full,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  logoutText: { fontSize: 14, fontFamily: FontFamily.bold },
});
