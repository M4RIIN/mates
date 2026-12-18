import { useState } from "react";
import type { TextInputProps } from "react-native";
import { StyleSheet, Text, TextInput, View } from "react-native";
import Animated, { interpolateColor, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { colors, radii, spacing } from "@/shared/theme";

type TextFieldProps = TextInputProps & {
  label: string;
  compact?: boolean;
};

export function TextField({ label, compact = false, style, onBlur, onFocus, ...props }: TextFieldProps) {
  const [focused, setFocused] = useState(false);
  const focus = useSharedValue(0);
  const frameStyle = useAnimatedStyle(() => ({
    borderColor: interpolateColor(focus.value, [0, 1], [colors.border, colors.primary]),
    backgroundColor: interpolateColor(focus.value, [0, 1], ["rgba(255,255,255,0.07)", "rgba(61,139,255,0.14)"]),
    shadowOpacity: focus.value * 0.55,
    transform: [{ scale: 1 + focus.value * 0.008 }]
  }));

  return (
    <View style={[styles.wrapper, compact ? styles.wrapperCompact : null]}>
      <Text style={[styles.label, focused ? styles.labelFocused : null, compact ? styles.labelCompact : null]}>{label}</Text>
      <Animated.View style={[styles.frame, frameStyle]}>
        <TextInput
          placeholderTextColor={colors.muted}
          autoCapitalize="none"
          keyboardAppearance="dark"
          onBlur={(event) => {
            setFocused(false);
            focus.value = withTiming(0, { duration: 180 });
            onBlur?.(event);
          }}
          onFocus={(event) => {
            setFocused(true);
            focus.value = withTiming(1, { duration: 180 });
            onFocus?.(event);
          }}
          selectionColor={colors.primary}
          style={[styles.input, compact ? styles.inputCompact : null, style]}
          {...props}
        />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: spacing.xs },
  wrapperCompact: { gap: spacing.xxs },
  label: { color: colors.muted, fontWeight: "700", fontSize: 13, lineHeight: 16, letterSpacing: 0.2 },
  labelFocused: { color: colors.primary },
  labelCompact: { fontSize: 12, lineHeight: 14 },
  frame: {
    borderWidth: 1,
    borderRadius: radii.md,
    shadowColor: colors.primary,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 0 }
  },
  input: {
    minHeight: 56,
    paddingHorizontal: spacing.md,
    color: colors.text,
    fontSize: 17,
    fontWeight: "600"
  },
  inputCompact: { minHeight: 46, paddingHorizontal: spacing.sm, fontSize: 15 }
});
