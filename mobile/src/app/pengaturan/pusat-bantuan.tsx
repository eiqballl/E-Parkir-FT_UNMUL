import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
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

const FAQ_ITEMS = [
  {
    id: 'status',
    question: 'Bagaimana membaca status slot parkir?',
    answer:
      'Hijau (Tersedia) berarti lebih dari 25% slot masih kosong, Kuning (Hampir Penuh) berarti sisa 1%–25%, dan Merah (Penuh) berarti seluruh slot terisi.',
  },
  {
    id: 'map3d',
    question: 'Bagaimana cara ganti ke Peta 3D?',
    answer:
      'Buka tab Peta di navigasi bawah (atau geser dari Beranda), lalu ketuk tombol 2D / 3D di pojok kanan atas layar. Pilihan terakhir Anda tersimpan otomatis.',
  },
  {
    id: 'privacy',
    question: 'Apakah kata sandi AIS saya disimpan?',
    answer:
      'Tidak. Aplikasi hanya menyimpan NIM dan nama mahasiswa untuk sesi aktif tanpa menyimpan kata sandi AIS Anda.',
  },
];

export default function PusatBantuanScreen() {
  const { palette } = useApp();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [openId, setOpenId] = useState('status');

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
              Pusat Bantuan
            </Text>
          </View>
        </View>
      </GlossyHeader>

      <View style={styles.main}>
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
          <Text style={[styles.cardTitle, { color: palette.onSurface }]}>
            Pertanyaan Umum
          </Text>

          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openId === item.id;
            return (
              <View
                key={item.id}
                style={[
                  styles.faqItem,
                  idx < FAQ_ITEMS.length - 1 && {
                    borderBottomWidth: 1,
                    borderBottomColor: palette.outlineVariant,
                  },
                ]}
              >
                <Pressable
                  onPress={() => setOpenId(isOpen ? '' : item.id)}
                  accessibilityRole="button"
                  accessibilityState={{ expanded: isOpen }}
                  style={styles.faqHeader}
                >
                  <Text style={[styles.faqQuestion, { color: palette.onSurface }]}>
                    {item.question}
                  </Text>
                  <MaterialIcons
                    name={isOpen ? 'expand-less' : 'expand-more'}
                    size={IconSize.md}
                    color={palette.primary}
                    importantForAccessibility="no"
                  />
                </Pressable>
                {isOpen && (
                  <Text
                    style={[styles.faqAnswer, { color: palette.onSurfaceVariant }]}
                  >
                    {item.answer}
                  </Text>
                )}
              </View>
            );
          })}
        </View>

        <MotionPressable
          onPress={() => router.push('/pengaturan/hubungi-admin')}
          accessibilityRole="button"
          accessibilityLabel="Hubungi Administrator"
        >
          <GlossySurface radius={Radius.full} style={styles.ctaButton}>
            <MaterialIcons
              name="support-agent"
              size={20}
              color="#FFFFFF"
              importantForAccessibility="no"
            />
            <Text style={styles.ctaText}>Hubungi Administrator</Text>
          </GlossySurface>
        </MotionPressable>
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
    gap: Spacing.lg,
  },
  card: {
    borderRadius: Radius.xl,
    borderWidth: 1,
    padding: Spacing.lg,
    gap: Spacing.xs,
  },
  cardTitle: { fontSize: 16, fontFamily: FontFamily.bold, marginBottom: 4 },
  faqItem: { paddingVertical: Spacing.sm },
  faqHeader: {
    minHeight: TouchTarget.min - 4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  faqQuestion: { flex: 1, fontSize: 14, fontFamily: FontFamily.bold },
  faqAnswer: {
    fontSize: 13,
    fontFamily: FontFamily.regular,
    lineHeight: 20,
    marginTop: Spacing.xs,
    paddingBottom: 4,
  },
  ctaButton: {
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  ctaText: { color: '#FFFFFF', fontSize: 15, fontFamily: FontFamily.bold },
});
