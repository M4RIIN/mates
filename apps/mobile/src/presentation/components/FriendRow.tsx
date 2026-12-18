import type { ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, { FadeInDown, FadeOut, LinearTransition } from "react-native-reanimated";
import { FriendAvatar } from "@/presentation/components/FriendAvatar";
import { GlassSurface } from "@/presentation/components/GlassSurface";
import { PressableScale } from "@/presentation/components/PressableScale";
import { colors, radii, spacing } from "@/shared/theme";

type FriendRowProps = {
  pseudo: string;
  publicTag: string;
  caption?: string;
  right?: ReactNode;
  onPress?: () => void;
  accessibilityState?: { selected?: boolean; checked?: boolean };
  accessibilityRole?: "button" | "checkbox";
  highlighted?: boolean;
  disabled?: boolean;
};

export function FriendRow({ pseudo, publicTag, caption, right, onPress, accessibilityState, accessibilityRole, highlighted = false, disabled = false }: FriendRowProps) {
  const isInteractive = onPress !== undefined;

  return (
    <Animated.View entering={FadeInDown.springify().damping(18)} exiting={FadeOut.duration(140)} layout={LinearTransition.springify()}>
      <PressableScale
        accessibilityRole={isInteractive ? (accessibilityRole ?? "button") : undefined}
        accessibilityLabel={`${pseudo}, ${publicTag}`}
        accessibilityState={{ disabled, ...accessibilityState }}
        disabled={!isInteractive || disabled}
        haptic="selection"
        pressedScale={0.97}
        onPress={onPress}
      >
        <GlassSurface radius={radii.lg} tone={highlighted ? "primary" : "neutral"} interactive={isInteractive} style={styles.row}>
          <FriendAvatar name={pseudo} />
          <View style={styles.texts}>
            <Text numberOfLines={1} style={styles.title}>{pseudo}</Text>
            <Text numberOfLines={1} style={styles.subtitle}>{caption ?? publicTag}</Text>
          </View>
          {right}
        </GlassSurface>
      </PressableScale>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: 72, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, flexDirection: "row", alignItems: "center", gap: spacing.sm },
  texts: { flex: 1, minWidth: 0, gap: 2 },
  title: { color: colors.text, fontWeight: "700", fontSize: 17, lineHeight: 22, letterSpacing: -0.2 },
  subtitle: { color: colors.muted, fontSize: 14, lineHeight: 19, fontWeight: "500" }
});
