import { StyleSheet, Text, View } from "react-native";
import Animated, { FadeInDown, ZoomIn } from "react-native-reanimated";
import { GlassSurface } from "@/presentation/components/GlassSurface";
import { colors, radii, spacing } from "@/shared/theme";

type ResponseStatsProps = {
  yesCount: number;
  pendingCount: number;
  noCount: number;
  awaitingResponse: boolean;
};

type StatTileProps = {
  value: number;
  label: string;
  tone: "success" | "primary" | "neutral";
  valueColor: string;
  delay: number;
};

function StatTile({ value, label, tone, valueColor, delay }: StatTileProps) {
  return (
    <Animated.View entering={FadeInDown.delay(delay).springify().damping(16)} style={styles.tileWrapper}>
      <GlassSurface tone={tone} radius={radii.md} style={styles.tile}>
        <Animated.Text key={value} entering={ZoomIn.springify().damping(12)} style={[styles.number, { color: valueColor }]}>{value}</Animated.Text>
        <Text style={styles.label}>{label}</Text>
      </GlassSurface>
    </Animated.View>
  );
}

export function ResponseStats({ yesCount, pendingCount, noCount, awaitingResponse }: ResponseStatsProps) {
  return (
    <View accessibilityLiveRegion="polite" style={styles.row}>
      <StatTile value={yesCount} label="Viennent" tone="success" valueColor={colors.green} delay={0} />
      <StatTile value={pendingCount} label={awaitingResponse ? "À répondre" : "Sans réponse"} tone="primary" valueColor="#FFB066" delay={60} />
      <StatTile value={noCount} label="Ne viennent pas" tone="neutral" valueColor={colors.text} delay={120} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: spacing.sm },
  tileWrapper: { flex: 1 },
  tile: { minHeight: 96, padding: spacing.sm, justifyContent: "space-between" },
  number: { fontSize: 34, lineHeight: 38, fontWeight: "800", letterSpacing: -1 },
  label: { color: colors.muted, fontSize: 12, lineHeight: 16, fontWeight: "700" }
});
