import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GlossySurface } from '../components/GlossySurface';
import { MotionPressable } from '../components/MotionPressable';
import {
  FontFamily,
  IconSize,
  Radius,
  Shadows,
  Spacing,
  TouchTarget,
} from '../constants/theme';
import { useApp } from '../context/AppContext';

export default function LoginScreen() {
  const { palette, login } = useApp();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [nim, setNim] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleFillDemo = () => {
    setNim('2209106042');
    setPassword('unmul2026');
    setError(null);
  };

  const handleSubmit = async () => {
    const trimmedNim = nim.trim();
    const trimmedPw = password.trim();
    if (!trimmedNim || trimmedNim.length < 8 || !/^\d+$/.test(trimmedNim)) {
      setError('NIM harus berupa 8–20 digit angka sesuai akun AIS Unmul.');
      return;
    }
    if (!trimmedPw) {
      setError('Masukkan kata sandi AIS Unmul Anda.');
      return;
    }

    setError(null);
    setLoading(true);
    try {
      await login(trimmedNim, trimmedPw);
      router.replace('/');
    } catch (err) {
      setError(
        err instanceof Error && err.message
          ? err.message
          : 'NIM atau kata sandi AIS tidak valid. Periksa kembali data Anda.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={[styles.container, { backgroundColor: palette.background }]}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: Math.max(insets.top + 28, 48),
            paddingBottom: Math.max(insets.bottom + 24, 32),
          },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        {/* Clean Brand Header */}
        <View style={styles.brandSection}>
          <GlossySurface radius={20} style={styles.logoEmblem}>
            <MaterialIcons
              name="local-parking"
              size={30}
              color="#FFFFFF"
              importantForAccessibility="no"
            />
          </GlossySurface>

          <Text style={[styles.brandTag, { color: palette.primary }]}>
            E-PARKIR · FT UNMUL
          </Text>
          <Text style={[styles.heroTitle, { color: palette.onBackground }]}>
            Selamat Datang
          </Text>
          <Text style={[styles.heroDesc, { color: palette.onSurfaceVariant }]}>
            Masuk dengan akun AIS Unmul.
          </Text>
        </View>

        {/* Clean Elevated Login Form */}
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
          {error && (
            <View
              accessible
              accessibilityRole="alert"
              accessibilityLiveRegion="polite"
              style={[
                styles.errorBox,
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
                style={[styles.errorText, { color: palette.status.full.text }]}
              >
                {error}
              </Text>
            </View>
          )}

          <View style={styles.fieldGroup}>
            <Text style={[styles.label, { color: palette.onSurface }]}>
              NIM Mahasiswa
            </Text>
            <View
              style={[
                styles.inputWrap,
                {
                  backgroundColor: palette.surfaceContainerLow,
                  borderColor: palette.outlineVariant,
                },
              ]}
            >
              <MaterialIcons
                name="badge"
                size={IconSize.md}
                color={palette.outline}
                importantForAccessibility="no"
              />
              <TextInput
                value={nim}
                onChangeText={setNim}
                keyboardType="numeric"
                autoComplete="username"
                textContentType="username"
                returnKeyType="next"
                accessibilityLabel="NIM Mahasiswa"
                placeholder="Contoh: 2209106042"
                placeholderTextColor={palette.outline}
                style={[styles.input, { color: palette.onSurface }]}
              />
            </View>
          </View>

          <View style={styles.fieldGroup}>
            <Text style={[styles.label, { color: palette.onSurface }]}>
              Kata Sandi AIS
            </Text>
            <View
              style={[
                styles.inputWrap,
                {
                  backgroundColor: palette.surfaceContainerLow,
                  borderColor: palette.outlineVariant,
                },
              ]}
            >
              <MaterialIcons
                name="lock"
                size={IconSize.md}
                color={palette.outline}
                importantForAccessibility="no"
              />
              <TextInput
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                autoComplete="current-password"
                textContentType="password"
                returnKeyType="done"
                onSubmitEditing={handleSubmit}
                accessibilityLabel="Kata Sandi AIS"
                placeholder="Masukkan kata sandi AIS"
                placeholderTextColor={palette.outline}
                style={[styles.input, { color: palette.onSurface }]}
              />
              <Pressable
                onPress={() => setShowPassword((prev) => !prev)}
                accessibilityRole="button"
                accessibilityLabel={
                  showPassword
                    ? 'Sembunyikan kata sandi'
                    : 'Tampilkan kata sandi'
                }
                style={styles.eyeButton}
              >
                <MaterialIcons
                  name={showPassword ? 'visibility-off' : 'visibility'}
                  size={IconSize.md}
                  color={palette.outline}
                  importantForAccessibility="no"
                />
              </Pressable>
            </View>
            <Text style={[styles.helper, { color: palette.onSurfaceVariant }]}>
              Sandi diverifikasi ke AIS dan tidak disimpan.
            </Text>
          </View>

          <MotionPressable
            onPress={handleSubmit}
            disabled={loading}
            accessibilityRole="button"
            accessibilityState={{ disabled: loading, busy: loading }}
            accessibilityLabel="Masuk dengan AIS"
            style={{ opacity: loading ? 0.72 : 1 }}
          >
            <GlossySurface radius={Radius.full} style={styles.submitBtn}>
              {loading ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : null}
              <Text style={styles.submitText}>
                {loading ? 'Memverifikasi AIS...' : 'Masuk dengan AIS'}
              </Text>
              {!loading ? (
                <MaterialIcons
                  name="arrow-forward"
                  size={18}
                  color="#FFFFFF"
                  importantForAccessibility="no"
                />
              ) : null}
            </GlossySurface>
          </MotionPressable>

          <MotionPressable
            onPress={handleFillDemo}
            accessibilityRole="button"
            accessibilityLabel="Isi akun uji demo AIS"
            style={[
              styles.demoBtn,
              {
                backgroundColor: palette.primarySoft,
                borderColor: palette.surfaceContainerHigh,
              },
            ]}
          >
            <MaterialIcons
              name="auto-fix-high"
              size={16}
              color={palette.primary}
              importantForAccessibility="no"
            />
            <Text style={[styles.demoText, { color: palette.primary }]}>
              Pakai Akun Demo
            </Text>
          </MotionPressable>
        </View>

        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: palette.onSurfaceVariant }]}>
            Khusus mahasiswa aktif Fakultas Teknik Universitas Mulawarman
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: Spacing.pageMargin,
    justifyContent: 'center',
    gap: Spacing.xl,
  },
  brandSection: {
    alignItems: 'center',
    gap: 8,
  },
  logoEmblem: {
    width: 64,
    height: 64,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  brandTag: {
    fontSize: 12,
    fontFamily: FontFamily.bold,
    letterSpacing: 1,
  },
  heroTitle: {
    fontSize: 28,
    fontFamily: FontFamily.extraBold,
    letterSpacing: -0.6,
    textAlign: 'center',
  },
  heroDesc: {
    fontSize: 14,
    fontFamily: FontFamily.medium,
    lineHeight: 21,
    textAlign: 'center',
    maxWidth: 310,
  },
  card: {
    borderRadius: Radius.xl,
    borderWidth: 1,
    padding: Spacing.xl,
    gap: Spacing.lg,
  },
  errorBox: {
    borderRadius: Radius.md,
    borderWidth: 1,
    padding: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  errorText: {
    fontSize: 12,
    fontFamily: FontFamily.semiBold,
    flex: 1,
  },
  fieldGroup: { gap: 6 },
  label: {
    fontSize: 13,
    fontFamily: FontFamily.semiBold,
  },
  inputWrap: {
    minHeight: TouchTarget.min + 2,
    borderRadius: Radius.md,
    borderWidth: 1,
    paddingLeft: 14,
    paddingRight: 4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  input: {
    flex: 1,
    fontSize: 15,
    fontFamily: FontFamily.medium,
    paddingVertical: 10,
  },
  eyeButton: {
    minWidth: TouchTarget.min,
    minHeight: TouchTarget.min,
    alignItems: 'center',
    justifyContent: 'center',
  },
  helper: {
    fontSize: 12,
    fontFamily: FontFamily.regular,
    lineHeight: 16,
  },
  submitBtn: {
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 4,
  },
  submitText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontFamily: FontFamily.bold,
  },
  demoBtn: {
    minHeight: 46,
    borderRadius: Radius.full,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: Spacing.md,
  },
  demoText: {
    fontSize: 12,
    fontFamily: FontFamily.bold,
  },
  footer: { alignItems: 'center' },
  footerText: {
    fontSize: 12,
    fontFamily: FontFamily.medium,
    textAlign: 'center',
  },
});
