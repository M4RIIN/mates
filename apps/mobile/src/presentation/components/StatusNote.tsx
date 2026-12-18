import type { ReactNode } from "react";
import { StyleSheet, Text } from "react-native";
import Animated, { FadeInDown, FadeOut, LinearTransition } from "react-native-reanimated";
import { GlassSurface } from "@/presentation/components/GlassSurface";
import { colors, radii, spacing } from "@/shared/theme";

type NoteTone = "neutral" | "danger" | "success" | "primary" | "warm";

type StatusNoteProps = {
  children: ReactNode;
  tone?: NoteTone;
  alert?: boolean;
  selectable?: boolean;
};

export function StatusNote({ children, tone = "neutral", alert = false, selectable = false }: StatusNoteProps) {
  return (
    <Animated.View entering={FadeInDown.springify().damping(18)} exiting={FadeOut.duration(140)} layout={LinearTransition.springify()}>
      <GlassSurface tone={tone} radius={radii.md} style={styles.note}>
        <Text
          selectable={selectable}
          accessibilityRole={alert ? "alert" : undefined}
          accessibilityLiveRegion={alert ? "assertive" : "polite"}
          style={styles.text}
        >
          {children}
        </Text>
      </GlassSurface>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  note: { paddingHorizontal: spacing.md, paddingVertical: spacing.sm },
  text: { color: colors.text, fontSize: 15, lineHeight: 21, fontWeight: "500" }
});
