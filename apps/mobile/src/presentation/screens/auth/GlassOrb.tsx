import { LinearGradient } from "expo-linear-gradient";
import { useEffect } from "react";
import { Image, StyleSheet, View } from "react-native";
import Animated, { Easing, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from "react-native-reanimated";
import { GlassSurface } from "@/presentation/components/GlassSurface";
import { colors } from "@/shared/theme";

const ORB_SIZE = 120;
const BREATH_MS = 2600;
const logo = require("../../../../assets/icon.png");

export function GlassOrb() {
  const breath = useSharedValue(0);

  useEffect(() => {
    breath.value = withRepeat(withTiming(1, { duration: BREATH_MS, easing: Easing.inOut(Easing.sin) }), -1, true);
  }, [breath]);

  const orbStyle = useAnimatedStyle(() => ({ transform: [{ scale: 1 + breath.value * 0.05 }] }));
  const haloStyle = useAnimatedStyle(() => ({
    opacity: 0.3 + breath.value * 0.4,
    transform: [{ scale: 1.1 + breath.value * 0.22 }]
  }));

  return (
    <View style={styles.stage} accessibilityRole="image" accessibilityLabel="Logo Mates">
      <Animated.View style={[styles.halo, haloStyle]} pointerEvents="none" />
      <Animated.View style={orbStyle}>
        <GlassSurface tone="primary" radius={ORB_SIZE / 2} intensity={55} elevated style={styles.orb}>
          <LinearGradient colors={["rgba(255,255,255,0.34)", "rgba(255,255,255,0)"]} style={styles.gloss} pointerEvents="none" />
          <Image source={logo} style={styles.logo} resizeMode="contain" />
        </GlassSurface>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  stage: { width: ORB_SIZE * 1.5, height: ORB_SIZE * 1.5, alignItems: "center", justifyContent: "center" },
  halo: {
    position: "absolute",
    width: ORB_SIZE,
    height: ORB_SIZE,
    borderRadius: ORB_SIZE / 2,
    backgroundColor: colors.primaryGlow
  },
  orb: { width: ORB_SIZE, height: ORB_SIZE, alignItems: "center", justifyContent: "center" },
  gloss: { position: "absolute", top: 0, left: 0, right: 0, height: "55%" },
  logo: { width: ORB_SIZE * 0.52, height: ORB_SIZE * 0.52, borderRadius: ORB_SIZE * 0.12 }
});
