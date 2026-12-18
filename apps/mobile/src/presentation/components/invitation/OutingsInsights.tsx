import { StyleSheet, Text, View } from "react-native";
import { GlassSurface } from "@/presentation/components/GlassSurface";
import { GlowBars } from "@/presentation/components/invitation/GlowBars";
import { colors, fonts, radii, spacing } from "@/shared/theme";
import type { DayActivity } from "@/presentation/screens/outings/weekActivity";

type OutingsInsightsProps = {
  pendingCount: number;
  upcomingCount: number;
  week: DayActivity[];
};

export function OutingsInsights({ pendingCount, upcomingCount, week }: OutingsInsightsProps) {
  return (
    <View style={styles.grid}>
      <GlassSurface radius={radii.lg} tone={pendingCount > 0 ? "primary" : "neutral"} style={styles.tile}>
        <Text style={styles.value}>{pendingCount}</Text>
        <Text style={styles.caption}>À répondre</Text>
      </GlassSurface>
      <GlassSurface radius={radii.lg} style={styles.tile}>
        <Text style={styles.value}>{upcomingCount}</Text>
        <Text style={styles.caption}>À venir</Text>
      </GlassSurface>
      <GlassSurface radius={radii.lg} elevated style={styles.wide}>
        <Text style={styles.caption}>7 prochains jours</Text>
        <GlowBars values={week} />
      </GlassSurface>
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  tile: { flexGrow: 1, flexBasis: "45%", padding: spacing.md, gap: spacing.xxs, minHeight: 96, justifyContent: "space-between" },
  wide: { width: "100%", padding: spacing.md, gap: spacing.sm },
  value: { color: colors.text, fontFamily: fonts.display, fontSize: 40, lineHeight: 44, letterSpacing: -1.2 },
  caption: { color: colors.muted, fontSize: 13, fontWeight: "700", letterSpacing: 0.3 }
});
