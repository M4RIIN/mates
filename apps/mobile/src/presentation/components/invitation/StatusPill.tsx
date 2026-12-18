import { StyleSheet, Text, View } from "react-native";
import Animated, { FadeIn, LinearTransition } from "react-native-reanimated";
import { colors, radii, spacing } from "@/shared/theme";

export type StatusTone = "success" | "warning" | "danger" | "neutral" | "info";

type StatusPillProps = {
  label: string;
  tone: StatusTone;
};

const toneStyles: Record<StatusTone, { background: string; text: string }> = {
  success: { background: colors.greenSoft, text: colors.green },
  warning: { background: colors.yellowSoft, text: colors.yellow },
  danger: { background: colors.redSoft, text: "#FF8A8A" },
  info: { background: colors.accentSoft, text: "#FFB066" },
  neutral: { background: colors.surface, text: colors.muted }
};

export function StatusPill({ label, tone }: StatusPillProps) {
  const palette = toneStyles[tone];

  return (
    <Animated.View entering={FadeIn.duration(260)} layout={LinearTransition.springify().damping(18)}>
      <View style={[styles.pill, { backgroundColor: palette.background }]}>
        <View style={[styles.dot, { backgroundColor: palette.text }]} />
        <Text style={[styles.label, { color: palette.text }]}>{label}</Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    alignSelf: "flex-start",
    paddingHorizontal: spacing.sm,
    paddingVertical: 5,
    borderRadius: radii.pill
  },
  dot: { width: 6, height: 6, borderRadius: 3 },
  label: { fontSize: 12, lineHeight: 16, fontWeight: "800", letterSpacing: 0.2 }
});
