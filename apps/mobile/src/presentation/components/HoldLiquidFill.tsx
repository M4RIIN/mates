import { LinearGradient } from "expo-linear-gradient";
import { StyleSheet, View } from "react-native";
import Animated, { useAnimatedStyle, type SharedValue } from "react-native-reanimated";
import { colors } from "@/shared/theme";

type HoldLiquidFillProps = {
  holdProgress: SharedValue<number>;
  trackWidth: number;
};

export function HoldLiquidFill({ holdProgress, trackWidth }: HoldLiquidFillProps) {
  const fillStyle = useAnimatedStyle(() => ({
    width: holdProgress.value * trackWidth,
    opacity: holdProgress.value > 0 ? 1 : 0
  }));

  return (
    <Animated.View pointerEvents="none" style={[styles.fill, fillStyle]}>
      <LinearGradient colors={["#2F6FEA", colors.primary, "#8FBCFF"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={StyleSheet.absoluteFill} />
      <View style={styles.sheen} />
      <View style={styles.meniscus} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  fill: { position: "absolute", top: 0, bottom: 0, left: 0 },
  sheen: { position: "absolute", top: 0, left: 0, right: 0, height: "46%", backgroundColor: "rgba(255,255,255,0.18)" },
  meniscus: {
    position: "absolute",
    top: 6,
    bottom: 6,
    right: 0,
    width: 6,
    borderRadius: 3,
    backgroundColor: "rgba(255,255,255,0.85)",
    shadowColor: colors.white,
    shadowOpacity: 0.9,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 0 }
  }
});
