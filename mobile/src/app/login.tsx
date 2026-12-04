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
import { LiquidGlassSurface } from '../components/LiquidGlassSurface';
import { MotionPressable } from '../components/MotionPressable';
import { OrangeWaveBackground } from '../components/OrangeWaveBackground';
import {
  FontFamily,
  IconSize,
  Radius,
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

  const handleSubmit = async () => {
    const trimmedNim = nim.trim();
    const trimmedPw = password.trim();
    if (!trimmedNim || trimmedNim.length < 8 || !/^\d+$/.test(trimmedNim)) {
      setError('NIM minimal 8 digit angka.');
      return;
    }
    if (!trimmedPw) {
      setError('Kata sandi wajib diisi.');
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
          : 'NIM atau kata sandi salah.'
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
      <OrangeWaveBackground />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: Math.max(insets.top + 32, 42),
            paddingBottom: Math.max(insets.bottom + 24, 32),
          },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        {/* Hero over Orange Wave */}
        <View style={styles.brandSection}>
          <View style={styles.logoEmblem}>
            <MaterialIcons
              name="local-parking"
              size={30}
              color="#E04F10"
              importantForAccessibility="no"
            />
          </View>

          <Text style={styles.brandTag}>E-PARKIR · FT UNMUL</Text>
          <Text style={styles.heroTitle}>Masuk</Text>
        </View>

        {/* Floating Liquid Glass Login Card */}
        <LiquidGlassSurface
          elevated
          variant="card"
          showSpecularRim
          borderRadius={Radius.xl}
          style={styles.card}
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
              NIM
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
                accessibilityLabel="NIM"
                placeholder="2509116041"
                placeholderTextColor={palette.outline}
                style={[styles.input, { color: palette.onSurface }]}
              />
            </View>
          </View>

          <View style={styles.fieldGroup}>
            <Text style={[styles.label, { color: palette.onSurface }]}>
              Kata Sandi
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
                accessibilityLabel="Kata Sandi"
                placeholder="Masukkan kata sandi"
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
          </View>

          <MotionPressable
            onPress={handleSubmit}
            disabled={loading}
            accessibilityRole="button"
            accessibilityState={{ disabled: loading, busy: loading }}
            accessibilityLabel="Masuk"
            style={{ opacity: loading ? 0.78 : 1 }}
          >
            <GlossySurface radius={Radius.full} style={styles.submitBtn}>
              {loading ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : null}
              <Text style={styles.submitText}>
                {loading ? 'Memproses...' : 'Masuk'}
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
        </LiquidGlassSurface>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: Spacing.pageMargin,
    justifyContent: 'space-between',
    gap: Spacing.lg,
  },
  brandSection: {
    alignItems: 'center',
    gap: 8,
    paddingTop: 8,
    paddingBottom: 16,
  },
  logoEmblem: {
    width: 60,
    height: 60,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#0F172A',
    shadowOpacity: 0.16,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  brandTag: {
    color: 'rgba(255, 255, 255, 0.92)',
    fontSize: 12,
    fontFamily: FontFamily.bold,
    letterSpacing: 1,
    marginTop: 4,
  },
  heroTitle: {
    color: '#FFFFFF',
    fontSize: 28,
    fontFamily: FontFamily.extraBold,
    letterSpacing: -0.5,
  },
  card: {
    padding: Spacing.xl,
    gap: Spacing.lg,
    marginBottom: 'auto',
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
    gap: 8,
    overflow: 'hidden',
  },
  input: {
    flex: 1,
    minWidth: 0,
    fontSize: 15,
    fontFamily: FontFamily.medium,
    paddingVertical: 10,
  },
  eyeButton: {
    width: 44,
    height: 44,
    flexShrink: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitBtn: {
    minHeight: 52,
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
});
