import type { ReactNode } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { Tap } from "@/presentation/ui/Tap";
import { Txt } from "@/presentation/ui/Txt";
import { colors, layout, radii, spacing } from "@/shared/theme";

type ButtonVariant = "solid" | "outline" | "link";

type ButtonProps = {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  loading?: boolean;
  icon?: ReactNode;
  accessibilityHint?: string;
  compact?: boolean;
};

export function Button({ label, onPress, variant = "solid", disabled = false, loading = false, icon, accessibilityHint, compact = false }: ButtonProps) {
  const inactive = disabled || loading;
  const hint = accessibilityHint === undefined ? {} : { accessibilityHint };

  return (
    <Tap
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: inactive, busy: loading }}
      disabled={inactive}
      onPress={onPress}
      {...hint}
    >
      {(pressed) => {
        const inverted = variant === "solid" ? !pressed : pressed;
        const textTone = variant === "link" ? "ink" : inverted ? "inverse" : "ink";
        return (
          <View style={[styles.base, variant === "link" ? styles.link : compact ? styles.compact : styles.block, variant !== "link" && (inverted ? styles.filled : styles.outlined), inactive && styles.inactive]}>
            {loading ? <ActivityIndicator color={inverted && variant !== "link" ? colors.onInk : colors.ink} /> : icon}
            <Txt variant="bodyStrong" tone={textTone} style={variant === "link" ? styles.underlined : undefined}>{label}</Txt>
          </View>
        );
      }}
    </Tap>
  );
}

const styles = StyleSheet.create({
  base: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: spacing.sm },
  block: { minHeight: layout.control, paddingHorizontal: spacing.xl, borderRadius: radii.control, borderWidth: 2, borderColor: colors.ink },
  compact: { minHeight: layout.tap - 4, paddingHorizontal: spacing.lg, borderRadius: radii.control, borderWidth: 2, borderColor: colors.ink },
  link: { minHeight: layout.tap, paddingHorizontal: spacing.xs },
  filled: { backgroundColor: colors.ink },
  outlined: { backgroundColor: "transparent" },
  inactive: { opacity: 0.38 },
  underlined: { textDecorationLine: "underline" }
});
