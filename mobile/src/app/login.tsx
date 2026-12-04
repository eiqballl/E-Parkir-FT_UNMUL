import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  AccessibilityInfo,
  ActivityIndicator,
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
import Svg, {
  Defs,
  LinearGradient as SvgLinearGradient,
  Path,
  Stop,
} from 'react-native-svg';
import { GlossySurface } from '../components/GlossySurface';
import { LiquidGlassSurface } from '../components/LiquidGlassSurface';
import { MotionPressable } from '../components/MotionPressable';
import { OrangeWaveBackground } from '../components/OrangeWaveBackground';
import {
  FontFamily,
  IconSize,
  Radius,
  Shadows,
  Spacing,
  TouchTarget,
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
  const { palette, login } = useApp();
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
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const logoEntranceStyle = useEntranceMotion(0, reducedMotion);
  const titleEntranceStyle = useEntranceMotion(90, reducedMotion);
  const cardEntranceStyle = useEntranceMotion(180, reducedMotion);

  const logoFloatY = useSharedValue(0);
  const shimmerX = useSharedValue(-160);
  const nimScale = useSharedValue(1);
  const passwordScale = useSharedValue(1);
  const errorShakeX = useSharedValue(0);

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
  }, [focusedField, reducedMotion, nimScale, passwordScale]);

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
  }));

  const passwordFocusStyle = useAnimatedStyle(() => ({
    transform: [{ scale: passwordScale.value }],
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
              <MaterialIcons
                name="local-parking"
                size={30}
                color={glass.emblemIcon}
                importantForAccessibility="no"
              />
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
          </Animated.View>
        </View>

        {/* Floating Liquid Glass Login Card */}
        <Animated.View style={[styles.cardWrapper, cardEntranceStyle]}>
          <LiquidGlassSurface
            elevated
            variant="card"
            showSpecularRim
            borderRadius={Radius.xl}
            style={[
              styles.card,
              Shadows.loginCard,
              !reduceTransparency
                ? {
                    backgroundColor: glass.cardBg,
                    borderColor: glass.cardBorder,
                    borderWidth: 1,
                  }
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
                  placeholder="2509116041"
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
                <GlossySurface radius={Radius.full} style={styles.submitBtn}>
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
                  <Svg
                    pointerEvents="none"
                    width="100%"
                    height="100%"
                    viewBox="0 0 320 52"
                    preserveAspectRatio="none"
                    style={styles.buttonConvexOverlay}
                  >
                    <Defs>
                      <SvgLinearGradient
                        id="btnConvexSheen"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <Stop
                          offset="0%"
                          stopColor={glass.onGlossy}
                          stopOpacity="0.40"
                        />
                        <Stop
                          offset="100%"
                          stopColor={glass.onGlossy}
                          stopOpacity="0.04"
                        />
                      </SvgLinearGradient>
                    </Defs>
                    <Path
                      d="M12,2 L308,2 C314,2 318,6 318,12 L318,17 C240,23 80,23 2,17 L2,12 C2,6 6,2 12,2 Z"
                      fill="url(#btnConvexSheen)"
                    />
                  </Svg>
                  {loading ? (
                    <ActivityIndicator size="small" color={glass.onGlossy} />
                  ) : null}
                  <Text style={[styles.submitText, { color: glass.onGlossy }]}>
                    {loading ? 'Memproses...' : 'Masuk'}
                  </Text>
                  {!loading ? (
                    <MaterialIcons
                      name="arrow-forward"
                      size={18}
                      color={glass.onGlossy}
                      importantForAccessibility="no"
                    />
                  ) : null}
                </GlossySurface>
              </View>
            </MotionPressable>
          </LiquidGlassSurface>
        </Animated.View>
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
  titleGroup: {
    alignItems: 'center',
    gap: 6,
  },
  cardWrapper: {
    marginBottom: 'auto',
  },
  logoEmblem: {
    width: 60,
    height: 60,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOpacity: 0.2,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  brandTag: {
    fontSize: 12,
    fontFamily: FontFamily.bold,
    letterSpacing: 1,
    marginTop: 4,
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 6,
  },
  heroTitle: {
    fontSize: 28,
    fontFamily: FontFamily.extraBold,
    letterSpacing: -0.5,
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 10,
  },
  card: {
    padding: Spacing.xl,
    gap: Spacing.lg,
    position: 'relative',
    overflow: 'hidden',
  },
  cardSpecularRim: {
    position: 'absolute',
    top: 0,
    left: 16,
    right: 16,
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
    position: 'relative',
    overflow: 'hidden',
  },
  buttonConvexOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  shimmerTrack: {
    position: 'absolute',
    top: -10,
    bottom: -10,
    left: 0,
    width: 96,
  },
  submitText: {
    fontSize: 15,
    fontFamily: FontFamily.bold,
  },
});
