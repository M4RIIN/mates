import { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming
} from "react-native-reanimated";
import { GlassSurface } from "@/presentation/components/GlassSurface";
import { colors, radii, spacing } from "@/shared/theme";

type EmptyStateProps = {
  title: string;
  subtitle?: string;
};

type FloatingOrbProps = {
  color: string;
  size: number;
  left: number;
  top: number;
  delay: number;
  travel: number;
};

function FloatingOrb({ color, size, left, top, delay, travel }: FloatingOrbProps) {
  const lift = useSharedValue(0);

  useEffect(() => {
    lift.value = withDelay(delay, withRepeat(withTiming(1, { duration: 2400, easing: Easing.inOut(Easing.sin) }), -1, true));
  }, [delay, lift]);

  const floatStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: -lift.value * travel }, { scale: 1 + lift.value * 0.08 }]
  }));

  return (
    <Animated.View
      style={[
        styles.orb,
        { backgroundColor: color, shadowColor: color, width: size, height: size, borderRadius: size / 2, left, top },
        floatStyle
      ]}
    />
  );
}

function Illustration() {
  return (
    <View style={styles.art} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
      <FloatingOrb color={colors.primary} size={40} left={6} top={14} delay={0} travel={8} />
      <FloatingOrb color={colors.yellow} size={22} left={50} top={4} delay={500} travel={6} />
      <FloatingOrb color={colors.red} size={28} left={44} top={38} delay={1000} travel={10} />
    </View>
  );
}

export function EmptyState({ title, subtitle }: EmptyStateProps) {
  return (
    <Animated.View entering={FadeInDown.springify().damping(18)}>
      <GlassSurface radius={radii.lg} style={styles.wrapper}>
        <Illustration />
        <View style={styles.copy}>
          <Text style={styles.title}>{title}</Text>
          {subtitle !== undefined ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        </View>
      </GlassSurface>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    padding: spacing.lg,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md
  },
  art: { width: 80, height: 70 },
  orb: {
    position: "absolute",
    shadowOpacity: 0.7,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 0 }
  },
  copy: { flex: 1, gap: spacing.xs },
  title: { color: colors.text, fontWeight: "800", fontSize: 18, lineHeight: 23, letterSpacing: -0.3 },
  subtitle: { color: colors.muted, fontSize: 14, lineHeight: 20, fontWeight: "500" }
});
