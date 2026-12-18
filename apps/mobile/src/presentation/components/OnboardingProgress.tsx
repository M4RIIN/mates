import { StyleSheet, Text, View } from "react-native";
import Animated, { useAnimatedStyle, withSpring } from "react-native-reanimated";
import { colors, radii, springs } from "@/shared/theme";

type OnboardingProgressProps = {
  index: number;
  total: number;
};

function ProgressDot({ active }: { active: boolean }) {
  const style = useAnimatedStyle(() => ({
    width: withSpring(active ? 26 : 8, springs.morph),
    backgroundColor: active ? colors.primary : colors.borderStrong
  }));

  return <Animated.View style={[styles.dot, style]} />;
}

export function OnboardingProgress({ index, total }: OnboardingProgressProps) {
  return (
    <View style={styles.row}>
      <View style={styles.dots} accessibilityLabel={`Étape ${index + 1} sur ${total}`}>
        {Array.from({ length: total }, (_, position) => <ProgressDot key={position} active={position === index} />)}
      </View>
      <Text style={styles.counter}>{index + 1} / {total}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  dots: { flexDirection: "row", gap: 6, alignItems: "center" },
  dot: { height: 8, borderRadius: radii.pill },
  counter: { color: colors.muted, fontSize: 13, fontWeight: "700" }
});
