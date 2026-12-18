import { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, { FadeInDown, interpolateColor, LinearTransition, useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";
import { Check } from "lucide-react-native";
import { PressableScale } from "@/presentation/components/PressableScale";
import { colors, radii, spacing, springs } from "@/shared/theme";

type FriendSelectRowProps = {
  pseudo: string;
  publicTag: string;
  checked: boolean;
  index: number;
  onToggle: () => void;
};

export function FriendSelectRow({ pseudo, publicTag, checked, index, onToggle }: FriendSelectRowProps) {
  const selection = useSharedValue(checked ? 1 : 0);

  useEffect(() => {
    selection.value = withSpring(checked ? 1 : 0, springs.morph);
  }, [checked, selection]);

  const rowStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(selection.value, [0, 1], ["rgba(255,255,255,0.06)", "rgba(255,106,0,0.22)"]),
    borderColor: interpolateColor(selection.value, [0, 1], [colors.hairline, colors.primary])
  }));
  const badgeStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(selection.value, [0, 1], ["rgba(255,255,255,0.10)", colors.primary]),
    transform: [{ scale: 1 + selection.value * 0.08 }]
  }));
  const checkStyle = useAnimatedStyle(() => ({
    opacity: selection.value,
    transform: [{ scale: 0.3 + selection.value * 0.7 }]
  }));

  return (
    <Animated.View entering={FadeInDown.delay(Math.min(index, 8) * 30).springify().damping(18)} layout={LinearTransition.springify()}>
      <PressableScale
        accessibilityRole="checkbox"
        accessibilityState={{ checked }}
        accessibilityLabel={`${pseudo}, ${publicTag}`}
        haptic="selection"
        pressedScale={0.97}
        onPress={onToggle}
      >
        <Animated.View style={[styles.row, rowStyle]}>
          <View style={styles.avatar}>
            <Text style={styles.initial}>{pseudo.slice(0, 1).toUpperCase()}</Text>
          </View>
          <View style={styles.identity}>
            <Text numberOfLines={1} style={styles.name}>{pseudo}</Text>
            <Text numberOfLines={1} style={styles.tag}>{publicTag}</Text>
          </View>
          <Animated.View style={[styles.badge, badgeStyle]}>
            <Animated.View style={checkStyle}>
              <Check size={18} color={colors.onAccent} strokeWidth={3} />
            </Animated.View>
          </Animated.View>
        </Animated.View>
      </PressableScale>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 64,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radii.lg,
    borderWidth: 1
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: radii.pill,
    backgroundColor: colors.accentSoft,
    alignItems: "center",
    justifyContent: "center"
  },
  initial: { color: colors.text, fontSize: 18, fontWeight: "800" },
  identity: { flex: 1, minWidth: 0 },
  name: { color: colors.text, fontSize: 17, lineHeight: 22, fontWeight: "700" },
  tag: { color: colors.muted, fontSize: 14, lineHeight: 19, fontWeight: "500" },
  badge: { width: 30, height: 30, borderRadius: radii.pill, borderWidth: 1.5, borderColor: colors.borderStrong, alignItems: "center", justifyContent: "center" }
});
