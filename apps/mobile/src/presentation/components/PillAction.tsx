import type { ReactNode } from "react";
import { ActivityIndicator, StyleSheet, Text } from "react-native";
import { PressableScale } from "@/presentation/components/PressableScale";
import { colors, radii, shadows, spacing } from "@/shared/theme";

type PillTone = "primary" | "glass";

type PillActionProps = {
  label: string;
  onPress: () => void;
  icon?: ReactNode;
  tone?: PillTone;
  loading?: boolean;
  disabled?: boolean;
  accessibilityLabel?: string;
};

export function PillAction({ label, onPress, icon, tone = "primary", loading = false, disabled = false, accessibilityLabel }: PillActionProps) {
  const inactive = disabled || loading;
  const isPrimary = tone === "primary";

  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: inactive, busy: loading }}
      disabled={inactive}
      pressedScale={0.92}
      onPress={onPress}
      style={[styles.pill, isPrimary ? styles.primary : styles.glass, isPrimary && !inactive ? shadows.glow : null, inactive ? styles.inactive : null]}
    >
      {loading ? (
        <ActivityIndicator color={isPrimary ? colors.onAccent : colors.text} />
      ) : (
        <>
          {icon}
          <Text style={[styles.label, { color: isPrimary ? colors.onAccent : colors.text }]}>{label}</Text>
        </>
      )}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  pill: {
    minHeight: 44,
    minWidth: 44,
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.xs
  },
  primary: { backgroundColor: colors.primary },
  glass: { backgroundColor: colors.surfaceStrong, borderWidth: StyleSheet.hairlineWidth * 2, borderColor: colors.borderStrong },
  inactive: { opacity: 0.5 },
  label: { fontSize: 15, fontWeight: "800" }
});
