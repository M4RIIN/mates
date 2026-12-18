import { Check } from "lucide-react-native";
import { StyleSheet } from "react-native";
import Animated, { interpolateColor, useAnimatedStyle, useDerivedValue, withSpring } from "react-native-reanimated";
import { colors, springs } from "@/shared/theme";

export function SelectionCheck({ selected }: { selected: boolean }) {
  const progress = useDerivedValue(() => withSpring(selected ? 1 : 0, springs.morph), [selected]);
  const badgeStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(progress.value, [0, 1], ["rgba(255,255,255,0.06)", colors.primary]),
    borderColor: interpolateColor(progress.value, [0, 1], [colors.borderStrong, "rgba(255,255,255,0.7)"]),
    transform: [{ scale: 1 + progress.value * 0.08 }]
  }));
  const checkStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [{ scale: 0.4 + progress.value * 0.6 }]
  }));

  return (
    <Animated.View style={[styles.badge, badgeStyle]}>
      <Animated.View style={checkStyle}>
        <Check size={16} color={colors.onAccent} strokeWidth={3.4} />
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  badge: { width: 30, height: 30, borderRadius: 15, borderWidth: 1.5, alignItems: "center", justifyContent: "center" }
});
