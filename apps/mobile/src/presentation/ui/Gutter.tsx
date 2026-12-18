import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { Txt } from "@/presentation/ui/Txt";
import { layout, spacing } from "@/shared/theme";

type GutterProps = { label?: string; children: ReactNode; align?: "start" | "center" };

export function Gutter({ label, children, align = "start" }: GutterProps) {
  return (
    <View style={[styles.row, align === "center" && styles.center]}>
      <View style={styles.side}>{label !== undefined ? <Txt variant="label" tone="soft">{label}</Txt> : null}</View>
      <View style={styles.main}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: spacing.md },
  center: { alignItems: "center" },
  side: { width: layout.gutter - spacing.md, paddingTop: spacing.xs },
  main: { flex: 1, gap: spacing.md }
});
