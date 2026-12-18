import { BlurView } from "expo-blur";
import { GlassView, isLiquidGlassAvailable } from "expo-glass-effect";
import { LinearGradient } from "expo-linear-gradient";
import type { ReactNode } from "react";
import { Platform, StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import { useReduceTransparency } from "@/presentation/hooks/useReduceTransparency";
import { colors, radii, shadows } from "@/shared/theme";

type GlassTone = "neutral" | "primary" | "danger" | "warm" | "success";

type GlassSurfaceProps = {
  children?: ReactNode;
  tone?: GlassTone;
  radius?: number;
  intensity?: number;
  elevated?: boolean;
  interactive?: boolean;
  style?: StyleProp<ViewStyle>;
};

const toneTints: Record<GlassTone, string> = {
  neutral: "rgba(255, 255, 255, 0.07)",
  primary: "rgba(255,106,0,0.26)",
  danger: "rgba(255, 92, 92, 0.24)",
  warm: "rgba(255, 214, 10, 0.18)",
  success: "rgba(52, 211, 153, 0.22)"
};

const hasNativeLiquidGlass = Platform.OS === "ios" && isLiquidGlassAvailable();

export function GlassSurface({
  children,
  tone = "neutral",
  radius = radii.lg,
  intensity = 40,
  elevated = false,
  interactive = false,
  style
}: GlassSurfaceProps) {
  const reduceTransparency = useReduceTransparency();
  const shape = { borderRadius: radius };
  const outer = [styles.base, shape, elevated ? shadows.glass : null, style];

  if (reduceTransparency) {
    return <View style={[styles.base, shape, styles.opaque, elevated ? shadows.glass : null, style]}>{children}</View>;
  }

  if (hasNativeLiquidGlass) {
    return (
      <GlassView
        glassEffectStyle="regular"
        isInteractive={interactive}
        colorScheme="dark"
        tintColor={toneTints[tone]}
        style={outer}
      >
        {children}
      </GlassView>
    );
  }

  return (
    <View style={outer}>
      <BlurView
        intensity={intensity}
        tint="dark"
        experimentalBlurMethod="dimezisBlurView"
        style={[StyleSheet.absoluteFill, shape]}
        pointerEvents="none"
      />
      <View style={[StyleSheet.absoluteFill, shape, { backgroundColor: toneTints[tone] }]} pointerEvents="none" />
      <LinearGradient
        colors={["rgba(255,255,255,0.20)", "rgba(255,255,255,0.02)", "rgba(255,255,255,0.06)"]}
        locations={[0, 0.5, 1]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[StyleSheet.absoluteFill, shape]}
        pointerEvents="none"
      />
      <View style={[StyleSheet.absoluteFill, shape, styles.rim]} pointerEvents="none" />
      <View style={[styles.topLight, { left: radius * 0.6, right: radius * 0.6 }]} pointerEvents="none" />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    overflow: "hidden",
    backgroundColor: Platform.OS === "android" ? "rgba(22, 22, 26, 0.86)" : "transparent"
  },
  opaque: { backgroundColor: colors.surfaceSolid, borderWidth: StyleSheet.hairlineWidth * 1.5, borderColor: colors.borderStrong },
  topLight: {
    position: "absolute",
    top: 0,
    height: 1,
    backgroundColor: colors.highlight
  },
  rim: {
    borderWidth: StyleSheet.hairlineWidth * 1.5,
    borderColor: colors.borderStrong
  }
});
