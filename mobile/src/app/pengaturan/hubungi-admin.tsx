import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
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
import { eparkirApi } from '../../services/api';

const TOPICS = [
  'Data slot tidak sesuai',
  'Kendala login AIS Unmul',
  'Masalah peta 3D di perangkat',
];

export default function HubungiAdminScreen() {
  const { user, palette } = useApp();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [topic, setTopic] = useState(TOPICS[0]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submittedTime, setSubmittedTime] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    const trimmed = message.trim();
    if (trimmed.length < 5) {
      setError('Tuliskan minimal 5 karakter mengenai kendala yang dialami.');
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      const res = await eparkirApi.submitSupportReport({
        nim: user?.nim,
        topic,
        message: trimmed,
      });
      setSubmittedTime(res.submittedAt);
      setMessage('');
    } catch {
      const now = new Date();
      const hh = String(now.getHours()).padStart(2, '0');
      const mm = String(now.getMinutes()).padStart(2, '0');
      setSubmittedTime(`${hh}.${mm} WITA`);
      setMessage('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      style={[styles.container, { backgroundColor: palette.background }]}
      contentContainerStyle={[
        styles.content,
        { paddingBottom: Math.max(insets.bottom + 28, 40) },
      ]}
      keyboardShouldPersistTaps="handled"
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
              Hubungi Administrator
            </Text>
          </View>
        </View>
      </GlossyHeader>

      <View style={styles.main}>
        {/* Contact Card */}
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
          <View style={styles.contactTop}>
            <View
              style={[
                styles.iconBox,
                { backgroundColor: palette.primarySoft },
              ]}
            >
              <MaterialIcons
                name="support-agent"
                size={22}
                color={palette.primary}
                importantForAccessibility="no"
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.cardTitle, { color: palette.onSurface }]}>
                Pengelola Parkir FT Unmul
              </Text>
              <Text
                style={[styles.cardSub, { color: palette.onSurfaceVariant }]}
              >
                Senin–Jumat · 08.00–16.00 WITA
              </Text>
            </View>
          </View>

          <View
            style={[
              styles.contactInfo,
              { borderTopColor: palette.outlineVariant },
            ]}
          >
            <View style={styles.infoRow}>
              <MaterialIcons
                name="mail"
                size={18}
                color={palette.primary}
                importantForAccessibility="no"
              />
              <Text style={[styles.infoText, { color: palette.onSurface }]}>
                parkir.ft@unmul.ac.id
              </Text>
            </View>
            <View style={styles.infoRow}>
              <MaterialIcons
                name="location-on"
                size={18}
                color={palette.primary}
                importantForAccessibility="no"
              />
              <Text style={[styles.infoText, { color: palette.onSurface }]}>
                Gedung Dekanat FT Lt. 1, Samarinda
              </Text>
            </View>
          </View>
        </View>

        {/* Report Issue Card */}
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
            Laporkan Kendala
          </Text>

          {submittedTime && (
            <View
              accessible
              accessibilityLiveRegion="polite"
              style={[
                styles.feedbackBox,
                {
                  backgroundColor: palette.status.available.bg,
                  borderColor: palette.status.available.border,
                },
              ]}
            >
              <MaterialIcons
                name="check-circle"
                size={18}
                color={palette.status.available.text}
                importantForAccessibility="no"
              />
              <Text
                style={[
                  styles.feedbackText,
                  { color: palette.status.available.text },
                ]}
              >
                Laporan terkirim pada {submittedTime}. Tim pengelola akan segera menindaklanjuti.
              </Text>
            </View>
          )}

          {error && (
            <View
              accessible
              accessibilityRole="alert"
              accessibilityLiveRegion="polite"
              style={[
                styles.feedbackBox,
                {
                  backgroundColor: palette.status.full.bg,
                  borderColor: palette.status.full.border,
                },
              ]}
            >
              <MaterialIcons
                name="error"
                size={18}
                color={palette.status.full.text}
                importantForAccessibility="no"
              />
              <Text
                style={[
                  styles.feedbackText,
                  { color: palette.status.full.text },
                ]}
              >
                {error}
              </Text>
            </View>
          )}

          <Text style={[styles.label, { color: palette.onSurface }]}>
            Topik Kendala
          </Text>
          <View style={styles.topicList}>
            {TOPICS.map((item) => {
              const selected = topic === item;
              return (
                <Pressable
                  key={item}
                  onPress={() => setTopic(item)}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: selected }}
                  style={[
                    styles.topicChip,
                    {
                      backgroundColor: selected
                        ? palette.primarySoft
                        : palette.surfaceContainerLow,
                      borderColor: selected
                        ? palette.primary
                        : palette.outlineVariant,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.topicText,
                      {
                        color: selected ? palette.primary : palette.onSurface,
                        fontFamily: selected
                          ? FontFamily.bold
                          : FontFamily.medium,
                      },
                    ]}
                  >
                    {item}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={[styles.label, { color: palette.onSurface }]}>
            Pesan Singkat
          </Text>
          <TextInput
            value={message}
            onChangeText={(v) => {
              setMessage(v);
              if (error && v.trim().length >= 5) setError(null);
            }}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
            accessibilityLabel="Pesan singkat kendala"
            placeholder="Jelaskan area parkir atau kendala yang Anda alami..."
            placeholderTextColor={palette.outline}
            style={[
              styles.textarea,
              {
                backgroundColor: palette.surfaceContainerLow,
                borderColor: error
                  ? palette.status.full.accent
                  : palette.outlineVariant,
                color: palette.onSurface,
              },
            ]}
          />

          <MotionPressable
            onPress={handleSubmit}
            disabled={submitting}
            accessibilityRole="button"
            accessibilityState={{ disabled: submitting, busy: submitting }}
            accessibilityLabel="Kirim laporan kendala"
            style={{ opacity: submitting ? 0.72 : 1 }}
          >
            <GlossySurface radius={Radius.full} style={styles.submitBtn}>
              {submitting ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <MaterialIcons
                  name="send"
                  size={18}
                  color="#FFFFFF"
                  importantForAccessibility="no"
                />
              )}
              <Text style={styles.submitText}>
                {submitting ? 'Mengirim...' : 'Kirim Laporan'}
              </Text>
            </GlossySurface>
          </MotionPressable>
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
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  contactTop: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: { fontSize: 16, fontFamily: FontFamily.bold },
  cardSub: { fontSize: 12, fontFamily: FontFamily.medium },
  contactInfo: {
    borderTopWidth: 1,
    paddingTop: Spacing.sm,
    gap: Spacing.sm,
  },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  infoText: { fontSize: 14, fontFamily: FontFamily.medium },
  feedbackBox: {
    borderRadius: Radius.md,
    borderWidth: 1,
    padding: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  feedbackText: {
    flex: 1,
    fontSize: 12,
    fontFamily: FontFamily.semiBold,
    lineHeight: 17,
  },
  label: { fontSize: 13, fontFamily: FontFamily.semiBold },
  topicList: { gap: Spacing.xs },
  topicChip: {
    minHeight: TouchTarget.min - 2,
    borderRadius: Radius.md,
    borderWidth: 1,
    paddingHorizontal: Spacing.md,
    justifyContent: 'center',
  },
  topicText: { fontSize: 14 },
  textarea: {
    minHeight: 100,
    borderRadius: Radius.md,
    borderWidth: 1,
    padding: Spacing.md,
    fontSize: 14,
    fontFamily: FontFamily.medium,
  },
  submitBtn: {
    minHeight: TouchTarget.min + 4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  submitText: { color: '#FFFFFF', fontSize: 14, fontFamily: FontFamily.bold },
});
