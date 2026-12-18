import { StyleSheet, Text, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { colors, radii, spacing } from "@/shared/theme";

type SectionHeaderProps = {
  title: string;
  count?: number;
};

export function SectionHeader({ title, count }: SectionHeaderProps) {
  return (
    <Animated.View entering={FadeInDown.duration(300)} style={styles.row}>
      <Text accessibilityRole="header" style={styles.title}>{title}</Text>
      {count !== undefined ? (
        <View style={styles.badge}>
          <Text style={styles.count}>{count}</Text>
        </View>
      ) : null}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: spacing.xs, paddingHorizontal: spacing.xs, paddingTop: spacing.xs },
  title: { color: colors.muted, fontSize: 13, lineHeight: 16, fontWeight: "800", letterSpacing: 0.6, textTransform: "uppercase" },
  badge: { minWidth: 24, alignItems: "center", paddingHorizontal: spacing.xs, paddingVertical: 2, borderRadius: radii.pill, backgroundColor: colors.accentSoft },
  count: { color: "#FFB066", fontSize: 12, lineHeight: 16, fontWeight: "800" }
});
