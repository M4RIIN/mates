import type { LucideIcon } from "lucide-react-native";
import { StyleSheet, Text, View } from "react-native";
import Animated, { FadeInDown, LinearTransition } from "react-native-reanimated";
import { GlassSurface } from "@/presentation/components/GlassSurface";
import { colors, radii, spacing } from "@/shared/theme";

type GlassEmptyStateProps = {
  icon: LucideIcon;
  title: string;
  subtitle?: string;
};

export function GlassEmptyState({ icon: Icon, title, subtitle }: GlassEmptyStateProps) {
  return (
    <Animated.View entering={FadeInDown.springify().damping(18)} layout={LinearTransition.springify()}>
      <GlassSurface radius={radii.xl} style={styles.card}>
        <View style={styles.orb}>
          <Icon size={28} color={colors.primary} strokeWidth={2.2} />
        </View>
        <Text accessibilityRole="header" style={styles.title}>{title}</Text>
        {subtitle !== undefined ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </GlassSurface>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: { padding: spacing.lg, alignItems: "center", gap: spacing.sm },
  orb: { width: 64, height: 64, borderRadius: 32, alignItems: "center", justifyContent: "center", backgroundColor: colors.accentSoft, borderWidth: StyleSheet.hairlineWidth * 2, borderColor: colors.borderStrong },
  title: { color: colors.text, fontSize: 20, lineHeight: 25, fontWeight: "800", textAlign: "center", letterSpacing: -0.3 },
  subtitle: { color: colors.muted, fontSize: 15, lineHeight: 21, fontWeight: "500", textAlign: "center" }
});
