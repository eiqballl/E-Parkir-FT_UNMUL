import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  ActivityIndicator,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  ViewStyle,
} from 'react-native';
import Animated, {
  Easing,
  cancelAnimation,
  interpolateColor,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import appConfig from '../../app.json';
import { LiquidGlassSurface } from '../components/LiquidGlassSurface';
import { MotionPressable } from '../components/MotionPressable';
import { OrangeWaveBackground } from '../components/OrangeWaveBackground';
import {
  FontFamily,
  IconSize,
  Radius,
  Shadows,
  Spacing,
} from '../constants/theme';
import { useApp } from '../context/AppContext';

function useEntranceMotion(delayMs: number, reducedMotion: boolean) {
  const opacity = useSharedValue(reducedMotion ? 1 : 0);
  const translateY = useSharedValue(reducedMotion ? 0 : 14);

  useEffect(() => {
    if (reducedMotion) {
      cancelAnimation(opacity);
      cancelAnimation(translateY);
      opacity.value = 1;
      translateY.value = 0;
      return;
    }

    opacity.value = withDelay(
      delayMs,
      withTiming(1, { duration: 360, easing: Easing.out(Easing.cubic) })
    );
    translateY.value = withDelay(
      delayMs,
      withSpring(0, { damping: 18, stiffness: 180 })
    );

    return () => {
      cancelAnimation(opacity);
      cancelAnimation(translateY);
    };
  }, [delayMs, reducedMotion, opacity, translateY]);

  return useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));
}

export default function LoginScreen() {
  const { isDark, palette, login, setThemeMode } = useApp();
  const glass = palette.loginGlass;
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const reducedMotion = Boolean(useReducedMotion());
  const [nim, setNim] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [focusedField, setFocusedField] = useState<'nim' | 'password' | null>(
    null
  );
  const [buttonWidth, setButtonWidth] = useState(320);
  const [reduceTransparency, setReduceTransparency] = useState(false);
  const [keyboardVisible, setKeyboardVisible] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const rawVersion = appConfig?.expo?.version ?? '1.0';
  const appVersion =
    rawVersion.endsWith('.0') && rawVersion.split('.').length === 3
      ? rawVersion.slice(0, -2)
      : rawVersion;

  useEffect(() => {
    const showEvent =
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent =
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const showSub = Keyboard.addListener(showEvent, () =>
      setKeyboardVisible(true)
    );
    const hideSub = Keyboard.addListener(hideEvent, () =>
      setKeyboardVisible(false)
    );
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  const handleOpenForgotPassword = () => {
    // TODO: ganti ke alamat resmi AIS Unmul bila sudah dikonfirmasi
    router.push('/pengaturan/hubungi-admin');
  };

  const handleOpenSupport = () => {
    router.push('/pengaturan/hubungi-admin');
  };

  const logoEntranceStyle = useEntranceMotion(0, reducedMotion);
  const titleEntranceStyle = useEntranceMotion(90, reducedMotion);
  const cardEntranceStyle = useEntranceMotion(180, reducedMotion);

  const logoFloatY = useSharedValue(0);
  const shimmerX = useSharedValue(-160);
  const nimScale = useSharedValue(1);
  const passwordScale = useSharedValue(1);
  const errorShakeX = useSharedValue(0);
  const nimFocusProgress = useSharedValue(0);
  const passwordFocusProgress = useSharedValue(0);
  const themeIconRotate = useSharedValue(0);
  const themeIconOpacity = useSharedValue(1);
  const themeFadeOpacity = useSharedValue(0);
  const prevIsDarkRef = useRef(isDark);

  useEffect(() => {
    if (prevIsDarkRef.current === isDark) return;
    prevIsDarkRef.current = isDark;
    if (reducedMotion) {
      themeFadeOpacity.value = 0;
      return;
    }
    themeFadeOpacity.value = 0.35;
    themeFadeOpacity.value = withTiming(0, {
      duration: 250,
      easing: Easing.out(Easing.cubic),
    });
  }, [isDark, reducedMotion, themeFadeOpacity]);

  const handleToggleTheme = () => {
    if (!reducedMotion) {
      themeIconRotate.value = 0;
      themeIconRotate.value = withTiming(180, {
        duration: 250,
        easing: Easing.out(Easing.cubic),
      });
      themeIconOpacity.value = withSequence(
        withTiming(0.2, { duration: 110 }),
        withTiming(1, { duration: 140 })
      );
    }
    setThemeMode(isDark ? 'light' : 'dark');
  };

  const themeIconAnimStyle = useAnimatedStyle(() => ({
    opacity: themeIconOpacity.value,
    transform: [{ rotate: `${themeIconRotate.value}deg` }],
  }));

  const themeFadeOverlayStyle = useAnimatedStyle(() => ({
    opacity: themeFadeOpacity.value,
  }));

  useEffect(() => {
    if (reducedMotion) {
      cancelAnimation(logoFloatY);
      logoFloatY.value = 0;
      return;
    }

    logoFloatY.value = withDelay(
      350,
      withRepeat(
        withSequence(
          withTiming(-3, {
            duration: 2400,
            easing: Easing.inOut(Easing.sin),
          }),
          withTiming(3, {
            duration: 2400,
            easing: Easing.inOut(Easing.sin),
          })
        ),
        -1,
        true
      )
    );

    return () => {
      cancelAnimation(logoFloatY);
    };
  }, [reducedMotion, logoFloatY]);

  useEffect(() => {
    if (reducedMotion || loading) {
      cancelAnimation(shimmerX);
      shimmerX.value = -160;
      return;
    }

    const endX = buttonWidth + 160;
    shimmerX.value = -160;
    shimmerX.value = withRepeat(
      withSequence(
        withDelay(
          900,
          withTiming(endX, {
            duration: 1100,
            easing: Easing.inOut(Easing.ease),
          })
        ),
        withDelay(2800, withTiming(-160, { duration: 0 }))
      ),
      -1,
      false
    );

    return () => {
      cancelAnimation(shimmerX);
    };
  }, [reducedMotion, loading, buttonWidth, shimmerX]);

  useEffect(() => {
    if (reducedMotion) {
      nimScale.value = 1;
      passwordScale.value = 1;
      nimFocusProgress.value = focusedField === 'nim' ? 1 : 0;
      passwordFocusProgress.value = focusedField === 'password' ? 1 : 0;
      return;
    }

    nimScale.value = withSpring(focusedField === 'nim' ? 1.012 : 1, {
      damping: 20,
      stiffness: 280,
    });
    passwordScale.value = withSpring(focusedField === 'password' ? 1.012 : 1, {
      damping: 20,
      stiffness: 280,
    });
    nimFocusProgress.value = withTiming(focusedField === 'nim' ? 1 : 0, {
      duration: 160,
      easing: Easing.out(Easing.cubic),
    });
    passwordFocusProgress.value = withTiming(
      focusedField === 'password' ? 1 : 0,
      {
        duration: 160,
        easing: Easing.out(Easing.cubic),
      }
    );
  }, [
    focusedField,
    reducedMotion,
    nimScale,
    passwordScale,
    nimFocusProgress,
    passwordFocusProgress,
  ]);

  useEffect(() => {
    if (!error || reducedMotion) {
      cancelAnimation(errorShakeX);
      errorShakeX.value = 0;
      return;
    }

    errorShakeX.value = withSequence(
      withTiming(-7, { duration: 55 }),
      withTiming(7, { duration: 55 }),
      withTiming(-5, { duration: 50 }),
      withTiming(5, { duration: 50 }),
      withTiming(0, { duration: 45 })
    );
  }, [error, reducedMotion, errorShakeX]);

  const logoFloatStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: logoFloatY.value }],
  }));

  const shimmerStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shimmerX.value }, { skewX: '-18deg' }],
  }));

  const nimFocusStyle = useAnimatedStyle(() => ({
    transform: [{ scale: nimScale.value }],
    borderColor: interpolateColor(
      nimFocusProgress.value,
      [0, 1],
      [glass.inputBorder, glass.inputFocusBorder]
    ),
  }));

  const passwordFocusStyle = useAnimatedStyle(() => ({
    transform: [{ scale: passwordScale.value }],
    borderColor: interpolateColor(
      passwordFocusProgress.value,
      [0, 1],
      [glass.inputBorder, glass.inputFocusBorder]
    ),
  }));

  const errorShakeStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: errorShakeX.value }],
  }));

  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceTransparencyEnabled?.()
      .then((enabled) => {
        if (mounted) setReduceTransparency(Boolean(enabled));
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);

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

  const themeBtnTop =
    Platform.OS === 'web' ? 14 : Math.max(insets.top + 8, 14);
  const slotPatternMaxBottom = Math.max(insets.top + 38, 48) + 8 + 64 + 8;

  return (
    <View style={[styles.container, { backgroundColor: palette.background }]}>
      <OrangeWaveBackground animated slotMaxBottom={slotPatternMaxBottom} />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.keyboardWrap}
      >

      {/* Glass Theme Toggle Button (Top-Right) */}
      <MotionPressable
        scaleTo={0.94}
        onPress={handleToggleTheme}
        accessibilityRole="button"
        accessibilityLabel={
          isDark ? 'Ganti ke mode terang' : 'Ganti ke mode gelap'
        }
        style={[
          styles.themeToggleBtn,
          {
            top: themeBtnTop,
            backgroundColor: reduceTransparency
              ? palette.surface
              : glass.themeBtnBg,
            borderColor: reduceTransparency
              ? palette.outlineVariant
              : glass.themeBtnBorder,
          },
          Platform.OS === 'web' && !reduceTransparency
            ? ({
                backdropFilter: 'blur(16px)',
                WebkitBackdropFilter: 'blur(16px)',
              } as ViewStyle)
            : null,
        ]}
      >
        <Animated.View style={themeIconAnimStyle}>
          <MaterialIcons
            name={isDark ? 'light-mode' : 'dark-mode'}
            size={22}
            color={reduceTransparency ? palette.onSurface : glass.themeBtnIcon}
            importantForAccessibility="no"
          />
        </Animated.View>
      </MotionPressable>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: Math.max(insets.top + 38, 48),
            paddingBottom: Math.max(insets.bottom + 24, 32),
          },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        {/* Hero over Orange Wave */}
        <View style={styles.brandSection}>
          <Animated.View style={logoEntranceStyle}>
            <Animated.View
              style={[
                styles.logoEmblem,
                {
                  backgroundColor: glass.emblemBg,
                  shadowColor: glass.emblemShadow,
                },
                logoFloatStyle,
              ]}
            >
              <Text style={[styles.logoLetter, { color: glass.emblemIcon }]}>
                P
              </Text>
            </Animated.View>
          </Animated.View>

          <Animated.View style={[styles.titleGroup, titleEntranceStyle]}>
            <Text
              style={[
                styles.brandTag,
                {
                  color: glass.heroTag,
                  textShadowColor: glass.heroTextShadow,
                },
              ]}
            >
              E-PARKIR · FT UNMUL
            </Text>
            <Text
              style={[
                styles.heroTitle,
                {
                  color: glass.heroText,
                  textShadowColor: glass.heroTextShadow,
                },
              ]}
            >
              Masuk
            </Text>
            <Text
              style={[
                styles.heroSub,
                {
                  color: glass.heroSub,
                  textShadowColor: glass.heroTextShadow,
                },
              ]}
            >
              Pakai NIM dan kata sandi AIS Unmul
            </Text>
          </Animated.View>
        </View>

        {/* Floating Liquid Glass Login Card */}
        <Animated.View style={[styles.cardWrapper, cardEntranceStyle]}>
          <LiquidGlassSurface
            elevated
            variant="bar"
            showSpecularRim
            borderRadius={28}
            style={[
              styles.card,
              Shadows.loginCard,
              !reduceTransparency
                ? {
                    backgroundColor: glass.cardBg,
                    borderColor: glass.cardBorder,
                    borderWidth: 1,
                  }
                : {
                    backgroundColor: palette.surface,
                    borderColor: palette.outlineVariant,
                    borderWidth: 1,
                  },
              Platform.OS === 'web' && !reduceTransparency
                ? ({
                    backdropFilter: 'blur(28px) saturate(150%)',
                    WebkitBackdropFilter: 'blur(28px) saturate(150%)',
                  } as ViewStyle)
                : null,
            ]}
          >
            <LinearGradient
              pointerEvents="none"
              colors={[...glass.specularRim]}
              start={{ x: 0, y: 0.5 }}
              end={{ x: 1, y: 0.5 }}
              style={styles.cardSpecularRim}
            />
            {error && (
              <Animated.View
                accessible
                accessibilityRole="alert"
                accessibilityLiveRegion="polite"
                style={[
                  styles.errorBox,
                  {
                    backgroundColor: palette.status.full.bg,
                    borderColor: palette.status.full.border,
                  },
                  errorShakeStyle,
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
              </Animated.View>
            )}

            <View style={styles.fieldGroup}>
              <Text style={[styles.label, { color: palette.onSurface }]}>
                NIM
              </Text>
              <Animated.View
                style={[
                  styles.inputWrap,
                  {
                    backgroundColor: reduceTransparency
                      ? palette.surfaceContainerLow
                      : focusedField === 'nim'
                        ? glass.inputFocusBg
                        : glass.inputBg,
                    borderColor:
                      focusedField === 'nim'
                        ? glass.inputFocusBorder
                        : glass.inputBorder,
                  },
                  focusedField === 'nim'
                    ? (Platform.select({
                        ios: {
                          shadowColor: glass.inputFocusBorder,
                          shadowOpacity: 0.28,
                          shadowRadius: 10,
                          shadowOffset: { width: 0, height: 0 },
                        },
                        android: { elevation: 3 },
                        default: {
                          boxShadow: `0 0 0 3px ${glass.inputFocusGlow}`,
                        },
                      }) as ViewStyle)
                    : null,
                  nimFocusStyle,
                ]}
              >
                {!reduceTransparency && (
                  <LinearGradient
                    pointerEvents="none"
                    colors={[...glass.inputInsetShadow]}
                    start={{ x: 0.5, y: 0 }}
                    end={{ x: 0.5, y: 1 }}
                    style={StyleSheet.absoluteFill}
                  />
                )}
                <MaterialIcons
                  name="badge"
                  size={IconSize.md}
                  color={
                    focusedField === 'nim'
                      ? glass.inputFocusBorder
                      : glass.inputIcon
                  }
                  importantForAccessibility="no"
                />
                <TextInput
                  value={nim}
                  onChangeText={setNim}
                  onFocus={() => setFocusedField('nim')}
                  onBlur={() =>
                    setFocusedField((prev) => (prev === 'nim' ? null : prev))
                  }
                  keyboardType="numeric"
                  autoComplete="username"
                  textContentType="username"
                  returnKeyType="next"
                  accessibilityLabel="NIM"
                  placeholder="Masukkan NIM"
                  placeholderTextColor={glass.inputPlaceholder}
                  style={[styles.input, { color: palette.onSurface }]}
                />
              </Animated.View>
            </View>

            <View style={styles.fieldGroup}>
              <Text style={[styles.label, { color: palette.onSurface }]}>
                Kata Sandi
              </Text>
              <Animated.View
                style={[
                  styles.inputWrap,
                  {
                    backgroundColor: reduceTransparency
                      ? palette.surfaceContainerLow
                      : focusedField === 'password'
                        ? glass.inputFocusBg
                        : glass.inputBg,
                    borderColor:
                      focusedField === 'password'
                        ? glass.inputFocusBorder
                        : glass.inputBorder,
                  },
                  focusedField === 'password'
                    ? (Platform.select({
                        ios: {
                          shadowColor: glass.inputFocusBorder,
                          shadowOpacity: 0.28,
                          shadowRadius: 10,
                          shadowOffset: { width: 0, height: 0 },
                        },
                        android: { elevation: 3 },
                        default: {
                          boxShadow: `0 0 0 3px ${glass.inputFocusGlow}`,
                        },
                      }) as ViewStyle)
                    : null,
                  passwordFocusStyle,
                ]}
              >
                {!reduceTransparency && (
                  <LinearGradient
                    pointerEvents="none"
                    colors={[...glass.inputInsetShadow]}
                    start={{ x: 0.5, y: 0 }}
                    end={{ x: 0.5, y: 1 }}
                    style={StyleSheet.absoluteFill}
                  />
                )}
                <MaterialIcons
                  name="lock"
                  size={IconSize.md}
                  color={
                    focusedField === 'password'
                      ? glass.inputFocusBorder
                      : glass.inputIcon
                  }
                  importantForAccessibility="no"
                />
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  onFocus={() => setFocusedField('password')}
                  onBlur={() =>
                    setFocusedField((prev) =>
                      prev === 'password' ? null : prev
                    )
                  }
                  secureTextEntry={!showPassword}
                  autoComplete="current-password"
                  textContentType="password"
                  returnKeyType="done"
                  onSubmitEditing={handleSubmit}
                  accessibilityLabel="Kata Sandi"
                  placeholder="Masukkan kata sandi"
                  placeholderTextColor={glass.inputPlaceholder}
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
                    color={glass.inputIcon}
                    importantForAccessibility="no"
                  />
                </Pressable>
              </Animated.View>
              <Pressable
                onPress={handleOpenForgotPassword}
                accessibilityRole="button"
                accessibilityLabel="Lupa kata sandi? Hubungi admin"
                style={({ pressed }) => [
                  styles.forgotBtn,
                  { opacity: pressed ? 0.72 : 1 },
                ]}
              >
                <Text
                  style={[
                    styles.forgotText,
                    { color: glass.forgotPasswordColor },
                  ]}
                >
                  Lupa kata sandi?
                </Text>
              </Pressable>
            </View>

            <MotionPressable
              onPress={handleSubmit}
              disabled={loading}
              accessibilityRole="button"
              accessibilityState={{ disabled: loading, busy: loading }}
              accessibilityLabel="Masuk"
              style={{ opacity: loading ? 0.78 : 1 }}
            >
              <View
                onLayout={(e) => {
                  const w = Math.round(e.nativeEvent.layout.width);
                  if (w > 0 && w !== buttonWidth) setButtonWidth(w);
                }}
              >
                <LinearGradient
                  colors={[...glass.submitGradient]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={[styles.submitBtn, Shadows.loginSubmit]}
                >
                  {!loading && !reducedMotion && (
                    <Animated.View
                      pointerEvents="none"
                      style={[styles.shimmerTrack, shimmerStyle]}
                    >
                      <LinearGradient
                        colors={[...glass.buttonShimmer]}
                        start={{ x: 0, y: 0.5 }}
                        end={{ x: 1, y: 0.5 }}
                        style={StyleSheet.absoluteFill}
                      />
                    </Animated.View>
                  )}
                  <LinearGradient
                    pointerEvents="none"
                    colors={[...glass.submitTopHighlight]}
                    start={{ x: 0.5, y: 0 }}
                    end={{ x: 0.5, y: 1 }}
                    style={styles.submitTopHighlight}
                  />
                  {loading ? (
                    <ActivityIndicator size="small" color={glass.onGlossy} />
                  ) : null}
                  <Text style={[styles.submitText, { color: glass.onGlossy }]}>
                    {loading ? 'Memproses...' : 'Masuk'}
                  </Text>
                  {!loading ? (
                    <MaterialIcons
                      name="arrow-forward"
                      size={IconSize.md}
                      color={glass.onGlossy}
                      importantForAccessibility="no"
                    />
                  ) : null}
                </LinearGradient>
              </View>
            </MotionPressable>

            <Text
              style={[styles.helperText, { color: palette.onSurfaceVariant }]}
            >
              Tidak perlu daftar. Cukup pakai akun AIS Unmul.
            </Text>
          </LiquidGlassSurface>
        </Animated.View>

        {!keyboardVisible ? (
          <View style={styles.footerBlock}>
            <View style={styles.footerHelpRow}>
              <Text
                style={[styles.footerPrompt, { color: glass.footerMuted }]}
              >
                Butuh bantuan?
              </Text>
              <Pressable
                onPress={handleOpenSupport}
                accessibilityRole="button"
                accessibilityLabel="Butuh bantuan? Hubungi admin"
                style={({ pressed }) => [
                  styles.footerLinkBtn,
                  { opacity: pressed ? 0.72 : 1 },
                ]}
              >
                <Text
                  style={[styles.footerLinkText, { color: glass.footerLink }]}
                >
                  Hubungi admin
                </Text>
              </Pressable>
            </View>
            <Text style={[styles.footerVersion, { color: glass.footerMuted }]}>
              Fakultas Teknik Universitas Mulawarman, versi {appVersion}
            </Text>
          </View>
        ) : null}
      </ScrollView>

      {/* Smooth theme transition overlay */}
      <Animated.View
        pointerEvents="none"
        style={[
          StyleSheet.absoluteFill,
          { backgroundColor: palette.background },
          themeFadeOverlayStyle,
        ]}
      />
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, position: 'relative' },
  keyboardWrap: { flex: 1 },
  themeToggleBtn: {
    position: 'absolute',
    right: 16,
    width: 44,
    height: 44,
    borderRadius: Radius.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
    shadowColor: '#0F172A',
    shadowOpacity: 0.16,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: Spacing.pageMargin,
    justifyContent: 'space-between',
    gap: Spacing.lg,
  },
  brandSection: {
    alignItems: 'center',
    gap: 10,
    paddingTop: 8,
    paddingBottom: 14,
  },
  titleGroup: {
    alignItems: 'center',
    gap: 4,
  },
  cardWrapper: {
    marginBottom: 'auto',
  },
  logoEmblem: {
    width: 64,
    height: 64,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOpacity: 0.18,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  logoLetter: {
    fontSize: 32,
    fontFamily: FontFamily.extraBold,
    lineHeight: 36,
  },
  brandTag: {
    fontSize: 12,
    fontFamily: FontFamily.bold,
    letterSpacing: 1,
    marginTop: 2,
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 6,
  },
  heroTitle: {
    fontSize: 32,
    fontFamily: FontFamily.extraBold,
    letterSpacing: -0.6,
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 10,
  },
  heroSub: {
    fontSize: 14,
    fontFamily: FontFamily.medium,
    textAlign: 'center',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 6,
  },
  card: {
    padding: 24,
    gap: 16,
    position: 'relative',
    overflow: 'hidden',
  },
  cardSpecularRim: {
    position: 'absolute',
    top: 0,
    left: 20,
    right: 20,
    height: 1.5,
    zIndex: 2,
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
    fontFamily: FontFamily.bold,
  },
  inputWrap: {
    height: 52,
    borderRadius: 16,
    borderWidth: 1,
    paddingLeft: 16,
    paddingRight: 4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    overflow: 'hidden',
  },
  input: {
    flex: 1,
    minWidth: 0,
    fontSize: 15,
    fontFamily: FontFamily.medium,
    paddingVertical: 10,
    paddingRight: 12,
  },
  eyeButton: {
    width: 44,
    height: 44,
    flexShrink: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitBtn: {
    height: 54,
    borderRadius: Radius.full,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 4,
    position: 'relative',
    overflow: 'hidden',
  },
  submitTopHighlight: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 26,
  },
  shimmerTrack: {
    position: 'absolute',
    top: -10,
    bottom: -10,
    left: 0,
    width: 96,
  },
  submitText: {
    fontSize: 16,
    fontFamily: FontFamily.bold,
  },
  helperText: {
    fontSize: 12,
    fontFamily: FontFamily.medium,
    textAlign: 'center',
    marginTop: -4,
  },
  forgotBtn: {
    alignSelf: 'flex-end',
    minHeight: 44,
    justifyContent: 'center',
    paddingLeft: 8,
    marginTop: -2,
    marginBottom: -8,
  },
  forgotText: {
    fontSize: 13,
    fontFamily: FontFamily.bold,
  },
  footerBlock: {
    alignItems: 'center',
    gap: 2,
    paddingTop: 4,
  },
  footerHelpRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  footerPrompt: {
    fontSize: 13,
    fontFamily: FontFamily.regular,
  },
  footerLinkBtn: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  footerLinkText: {
    fontSize: 13,
    fontFamily: FontFamily.bold,
  },
  footerVersion: {
    fontSize: 11,
    fontFamily: FontFamily.regular,
    textAlign: 'center',
    marginTop: -6,
  },
});
