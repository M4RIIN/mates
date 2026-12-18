import { StyleSheet, Text, View } from "react-native";
import { colors, radii, spacing } from "@/shared/theme";

type SectionHeadingProps = {
  title: string;
  count?: number | undefined;
};

export function SectionHeading({ title, count }: SectionHeadingProps) {
  return (
    <View style={styles.row} accessibilityRole="header">
      <Text style={styles.title}>{title}</Text>
      {count !== undefined ? (
        <View style={styles.badge}>
          <Text style={styles.count}>{count}</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: spacing.xs, paddingTop: spacing.xs },
  title: { color: colors.muted, fontSize: 13, lineHeight: 16, fontWeight: "700", letterSpacing: 0.6, textTransform: "uppercase" },
  badge: { minWidth: 22, paddingHorizontal: spacing.xs, paddingVertical: 2, borderRadius: radii.pill, backgroundColor: colors.accentSoft, alignItems: "center" },
  count: { color: colors.text, fontSize: 12, lineHeight: 16, fontWeight: "800" }
});
