import type { ReactNode } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import Animated, { useAnimatedStyle, withSpring } from "react-native-reanimated";
import { GlassSurface } from "@/presentation/components/GlassSurface";
import { PressableScale } from "@/presentation/components/PressableScale";
import { colors, radii, shadows, spacing, springs } from "@/shared/theme";

export type ChoiceTone = "yes" | "late" | "no";

type ResponseChoiceProps = {
  label: string;
  hint?: string;
  tone: ChoiceTone;
  icon: ReactNode;
  selected?: boolean;
  disabled?: boolean;
  loading?: boolean;
  featured?: boolean;
  onPress: () => void;
};

const toneColors: Record<ChoiceTone, { fill: string; accent: string }> = {
  yes: { fill: "rgba(52, 211, 153, 0.34)", accent: colors.green },
  late: { fill: "rgba(255, 214, 10, 0.28)", accent: colors.yellow },
  no: { fill: "rgba(255, 92, 92, 0.30)", accent: "#FF8A8A" }
};

export function ResponseChoice({ label, hint, tone, icon, selected = false, disabled = false, loading = false, featured = false, onPress }: ResponseChoiceProps) {
  const palette = toneColors[tone];
  const fillStyle = useAnimatedStyle(() => ({ opacity: withSpring(selected ? 1 : 0.55, springs.morph) }));
  const bubbleStyle = useAnimatedStyle(() => ({ transform: [{ scale: withSpring(selected ? 1.12 : 1, springs.morph) }] }));

  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={hint === undefined ? label : `${label}, ${hint}`}
      accessibilityState={{ disabled: disabled || loading, selected }}
      disabled={disabled || loading}
      haptic="press"
      pressedScale={0.93}
      containerStyle={featured ? styles.featuredContainer : styles.container}
      style={[disabled ? styles.disabled : null, selected ? { ...shadows.glow, shadowColor: palette.accent, shadowOpacity: 0.45 } : null]}
      onPress={onPress}
    >
      <GlassSurface radius={radii.xl} interactive style={[styles.tile, featured ? styles.featuredTile : null]}>
        <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: palette.fill }, fillStyle]} pointerEvents="none" />
        <Animated.View style={[styles.bubble, { borderColor: palette.accent }, bubbleStyle]}>
          {loading ? <ActivityIndicator color={palette.accent} /> : icon}
        </Animated.View>
        <View style={styles.texts}>
          <Text style={[styles.label, featured ? styles.featuredLabel : null]}>{label}</Text>
          {hint !== undefined ? <Text style={styles.hint}>{hint}</Text> : null}
        </View>
      </GlassSurface>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  featuredContainer: { width: "100%" },
  tile: { minHeight: 132, padding: spacing.md, justifyContent: "space-between" },
  featuredTile: { minHeight: 112, flexDirection: "row", alignItems: "center", justifyContent: "flex-start", gap: spacing.md },
  bubble: { width: 48, height: 48, borderRadius: 24, alignItems: "center", justifyContent: "center", borderWidth: 1.5, backgroundColor: "rgba(4, 16, 31, 0.35)" },
  texts: { gap: 2, flexShrink: 1 },
  label: { color: colors.text, fontSize: 18, lineHeight: 22, fontWeight: "800", letterSpacing: -0.3 },
  featuredLabel: { fontSize: 24, lineHeight: 28, letterSpacing: -0.5 },
  hint: { color: colors.muted, fontSize: 13, lineHeight: 17, fontWeight: "600" },
  disabled: { opacity: 0.45 }
});
