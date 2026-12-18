import { useState } from "react";
import { StyleSheet, TextInput, View, type TextInputProps } from "react-native";
import { Txt } from "@/presentation/ui/Txt";
import { colors, fonts, spacing } from "@/shared/theme";

type FieldProps = TextInputProps & { label: string; error?: string | null };

export function Field({ label, error = null, style, onFocus, onBlur, ...rest }: FieldProps) {
  const [focused, setFocused] = useState(false);

  return (
    <View style={styles.wrap}>
      <Txt variant="label" tone="soft">{label}</Txt>
      <TextInput
        {...rest}
        accessibilityLabel={label}
        placeholderTextColor={colors.inkFaint}
        selectionColor={colors.ink}
        onFocus={(event) => { setFocused(true); onFocus?.(event); }}
        onBlur={(event) => { setFocused(false); onBlur?.(event); }}
        style={[styles.input, focused && styles.focused, error !== null && styles.invalid, style]}
      />
      {error !== null ? <Txt accessibilityRole="alert" variant="caption" style={styles.error}>{`! ${error}`}</Txt> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.xs },
  input: { minHeight: 52, paddingVertical: spacing.sm, fontFamily: fonts.sansSemi, fontSize: 20, color: colors.ink, borderBottomWidth: 2, borderBottomColor: colors.line },
  focused: { borderBottomColor: colors.ink },
  invalid: { borderBottomColor: colors.ink, borderBottomWidth: 4 },
  error: { fontWeight: "700" }
});
