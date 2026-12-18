import { useEffect } from "react";
import { StyleSheet } from "react-native";
import Animated, { interpolateColor, useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";
import { Check } from "lucide-react-native";
import { PressableScale } from "@/presentation/components/PressableScale";
import { colors, radii, spacing, springs } from "@/shared/theme";

type SelectableChipProps = {
  label: string;
  selected: boolean;
  onPress: () => void;
  accessibilityLabel?: string;
};

export function SelectableChip({ label, selected, onPress, accessibilityLabel }: SelectableChipProps) {
  const selection = useSharedValue(selected ? 1 : 0);

  useEffect(() => {
    selection.value = withSpring(selected ? 1 : 0, springs.morph);
  }, [selected, selection]);

  const frameStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(selection.value, [0, 1], ["rgba(255,255,255,0.08)", colors.primary]),
    borderColor: interpolateColor(selection.value, [0, 1], [colors.border, "rgba(255,255,255,0.55)"]),
    shadowOpacity: selection.value * 0.6
  }));
  const labelStyle = useAnimatedStyle(() => ({
    color: interpolateColor(selection.value, [0, 1], [colors.text, colors.onAccent])
  }));
  const checkStyle = useAnimatedStyle(() => ({
    width: selection.value * 18,
    opacity: selection.value,
    transform: [{ scale: 0.4 + selection.value * 0.6 }]
  }));

  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ selected }}
      haptic="selection"
      pressedScale={0.92}
      onPress={onPress}
    >
      <Animated.View style={[styles.chip, frameStyle]}>
        <Animated.View style={[styles.check, checkStyle]}>
          <Check size={16} color={colors.onAccent} strokeWidth={3} />
        </Animated.View>
        <Animated.Text style={[styles.label, labelStyle]}>{label}</Animated.Text>
      </Animated.View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  chip: {
    minHeight: 44,
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: colors.primary,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 }
  },
  check: { overflow: "hidden", alignItems: "flex-start", justifyContent: "center" },
  label: { fontSize: 15, fontWeight: "700" }
});
