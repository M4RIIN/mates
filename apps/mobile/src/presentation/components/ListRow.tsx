import type { ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";
import { ChevronRight } from "lucide-react-native";
import { GlassSurface } from "@/presentation/components/GlassSurface";
import { PressableScale } from "@/presentation/components/PressableScale";
import { colors, radii, spacing } from "@/shared/theme";

type ListRowProps = {
  title: string;
  subtitle?: string;
  right?: ReactNode;
  onPress?: () => void;
};

export function ListRow({ title, subtitle, right, onPress }: ListRowProps) {
  const isInteractive = onPress !== undefined;

  return (
    <PressableScale
      accessibilityRole={isInteractive ? "button" : "text"}
      disabled={!isInteractive}
      haptic="tap"
      pressedScale={0.975}
      onPress={onPress}
    >
      <GlassSurface radius={radii.lg} interactive={isInteractive} style={styles.row}>
        <View style={styles.texts}>
          <Text style={styles.title}>{title}</Text>
          {subtitle !== undefined ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        </View>
        {right ?? (isInteractive ? <ChevronRight size={20} color={colors.muted} strokeWidth={2.4} /> : null)}
      </GlassSurface>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 68,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md
  },
  texts: { flex: 1, gap: spacing.xxs },
  title: { color: colors.text, fontWeight: "700", fontSize: 17, lineHeight: 22, letterSpacing: -0.2 },
  subtitle: { color: colors.muted, fontSize: 14, lineHeight: 19, fontWeight: "500" }
});
