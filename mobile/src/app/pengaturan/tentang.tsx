import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GlossyHeader } from '../../components/GlossyHeader';
import { GlossySurface } from '../../components/GlossySurface';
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

export default function TentangScreen() {
  const { palette } = useApp();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      style={[styles.container, { backgroundColor: palette.background }]}
      contentContainerStyle={[
        styles.content,
        { paddingBottom: Math.max(insets.bottom + 28, 40) },
      ]}
    >
      <GlossyHeader>
        <View style={styles.topNav}>
          <MotionPressable
            onPress={() => router.back()}
            accessibilityRole="button"
            accessibilityLabel="Kembali ke Pengaturan"
            style={[
              styles.backBtn,
              {
                backgroundColor: palette.surface,
                borderColor: palette.outlineVariant,
              },
              Shadows.card,
            ]}
          >
            <MaterialIcons
              name="arrow-back"
              size={IconSize.md}
              color={palette.onSurface}
              importantForAccessibility="no"
            />
          </MotionPressable>
          <View>
            <Text style={[styles.headerLabel, { color: palette.onSurfaceVariant }]}>
              Bantuan dan Informasi
            </Text>
            <Text style={[styles.headerTitle, { color: palette.onBackground }]}>
              Tentang Aplikasi
            </Text>
          </View>
        </View>
      </GlossyHeader>

      <View style={styles.main}>
        <View
          style={[
            styles.card,
            styles.centerCard,
            {
              backgroundColor: palette.surface,
              borderColor: palette.outlineVariant,
            },
            Shadows.card,
          ]}
        >
          <GlossySurface radius={20} style={styles.logoBox}>
            <MaterialIcons
              name="local-parking"
              size={IconSize.xl}
              color="#FFFFFF"
              importantForAccessibility="no"
            />
          </GlossySurface>

          <Text style={[styles.appTitle, { color: palette.onSurface }]}>
            E-PARKIR FT Unmul
          </Text>
          <Text style={[styles.version, { color: palette.primary }]}>
            Versi 1.1.0 · Build 2026.12
          </Text>
          <Text style={[styles.desc, { color: palette.onSurfaceVariant }]}>
            Aplikasi pemantauan ketersediaan lahan parkir untuk mahasiswa Fakultas Teknik Universitas Mulawarman, dilengkapi peta 2D/3D dan tren keramaian harian.
          </Text>
        </View>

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
            Cakupan 6 Area Parkir
          </Text>
          {[
            'Parkiran Masjaya',
            'Parkiran Gedung C',
            'Parkiran Gedung D',
          ].map((name) => (
            <View key={name} style={styles.coverageRow}>
              <Text style={[styles.coverageName, { color: palette.onSurface }]}>
                {name}
              </Text>
              <Text
                style={[styles.coverageType, { color: palette.onSurfaceVariant }]}
              >
                Motor &amp; Mobil
              </Text>
            </View>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingBottom: 40 },
  topNav: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  backBtn: {
    width: TouchTarget.min - 2,
    height: TouchTarget.min - 2,
    borderRadius: 23,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerLabel: { fontSize: 12, fontFamily: FontFamily.medium },
  headerTitle: {
    fontSize: 22,
    fontFamily: FontFamily.extraBold,
    letterSpacing: -0.4,
  },
  main: {
    paddingHorizontal: Spacing.pageMargin,
    paddingTop: Spacing.sm,
    gap: Spacing.md,
  },
  card: {
    borderRadius: Radius.xl,
    borderWidth: 1,
    padding: Spacing.xl,
    gap: Spacing.md,
  },
  centerCard: { alignItems: 'center' },
  logoBox: {
    width: 64,
    height: 64,
    alignItems: 'center',
    justifyContent: 'center',
  },
  appTitle: {
    fontSize: 22,
    fontFamily: FontFamily.extraBold,
    textAlign: 'center',
    letterSpacing: -0.3,
  },
  version: { fontSize: 13, fontFamily: FontFamily.bold },
  desc: {
    fontSize: 13,
    fontFamily: FontFamily.medium,
    lineHeight: 20,
    textAlign: 'center',
  },
  sectionTitle: { fontSize: 16, fontFamily: FontFamily.bold },
  coverageRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  coverageName: { fontSize: 14, fontFamily: FontFamily.semiBold },
  coverageType: { fontSize: 12, fontFamily: FontFamily.semiBold },
});
