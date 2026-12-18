import { StyleSheet, View } from "react-native";
import { Check, Minus, X } from "lucide-react-native";
import { Txt } from "@/presentation/ui/Txt";
import { colors, spacing } from "@/shared/theme";

export type MarkKind = "yes" | "late" | "pending" | "no" | "off";

const labels: Record<MarkKind, string> = { yes: "Vient", late: "En retard", pending: "Attend", no: "Ne vient pas", off: "Fermé" };

type MarkProps = { kind: MarkKind; label?: string };

export function Mark({ kind, label }: MarkProps) {
  const text = label ?? labels[kind];
  const filled = kind === "yes" || kind === "late";

  return (
    <View accessible accessibilityLabel={text} style={styles.row}>
      <View style={[styles.box, filled && styles.boxFilled, kind === "off" && styles.boxDashed]}>
        {kind === "yes" ? <Check size={13} color={colors.onInk} strokeWidth={3.4} /> : null}
        {kind === "late" ? <Minus size={13} color={colors.onInk} strokeWidth={3.4} /> : null}
        {kind === "no" ? <X size={13} color={colors.ink} strokeWidth={3.4} /> : null}
      </View>
      <Txt variant="caption" style={styles.text}>{text}</Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  box: { width: 20, height: 20, borderWidth: 2, borderColor: colors.ink, alignItems: "center", justifyContent: "center" },
  boxFilled: { backgroundColor: colors.ink },
  boxDashed: { borderStyle: "dashed", borderColor: colors.inkFaint },
  text: { fontWeight: "600" }
});
