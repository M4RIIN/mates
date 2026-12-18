import type { ReactNode } from "react";
import { StyleSheet, type StyleProp, type ViewStyle } from "react-native";
import Animated, { FadeInDown, LinearTransition } from "react-native-reanimated";
import { GlassSurface } from "@/presentation/components/GlassSurface";
import { radii, spacing } from "@/shared/theme";

type GlassPanelProps = {
  children: ReactNode;
  tone?: "neutral" | "primary" | "danger" | "warm" | "success";
  style?: StyleProp<ViewStyle>;
  delay?: number;
};

export function GlassPanel({ children, tone = "neutral", style, delay = 0 }: GlassPanelProps) {
  return (
    <Animated.View
      entering={FadeInDown.delay(delay).springify().damping(18)}
      layout={LinearTransition.springify().damping(20)}
    >
      <GlassSurface tone={tone} radius={radii.lg} style={[styles.panel, style]}>
        {children}
      </GlassSurface>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  panel: { padding: spacing.md, gap: spacing.sm }
});
