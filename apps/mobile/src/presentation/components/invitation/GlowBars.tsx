import { LinearGradient } from "expo-linear-gradient";
import { StyleSheet, Text, View } from "react-native";
import Animated, { FadeInUp } from "react-native-reanimated";
import { accentGradient, colors, radii, spacing } from "@/shared/theme";

type GlowBarsProps = {
  values: { label: string; count: number }[];
};

const maxBarHeight = 56;
const minBarHeight = 6;

export function GlowBars({ values }: GlowBarsProps) {
  const peak = Math.max(1, ...values.map((value) => value.count));

  return (
    <View style={styles.row} accessibilityRole="image" accessibilityLabel={`Sorties des sept prochains jours : ${values.map((value) => value.count).join(", ")}`}>
      {values.map((value, index) => {
        const height = value.count === 0 ? minBarHeight : minBarHeight + ((maxBarHeight - minBarHeight) * value.count) / peak;
        return (
          <View key={index} style={styles.column}>
            <Animated.View entering={FadeInUp.delay(index * 50).springify().damping(14)} style={[styles.barShell, { height }]}>
              {value.count > 0 ? (
                <LinearGradient colors={accentGradient} style={[styles.bar, styles.barActive]} />
              ) : (
                <View style={[styles.bar, styles.barIdle]} />
              )}
            </Animated.View>
            <Text style={styles.label}>{value.label}</Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", gap: spacing.xs },
  column: { flex: 1, alignItems: "center", justifyContent: "flex-end", gap: spacing.xxs, height: maxBarHeight + 22 },
  barShell: { width: "100%", maxWidth: 22 },
  bar: { flex: 1, borderRadius: radii.pill },
  barActive: { shadowColor: colors.primary, shadowOpacity: 0.7, shadowRadius: 10, shadowOffset: { width: 0, height: 0 } },
  barIdle: { backgroundColor: colors.surfaceStrong },
  label: { color: colors.muted, fontSize: 11, fontWeight: "700" }
});
