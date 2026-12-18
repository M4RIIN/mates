import { StyleSheet, Text, View } from "react-native";
import Animated, { LinearTransition, ZoomIn, ZoomOut } from "react-native-reanimated";
import { X } from "lucide-react-native";
import { GlassSurface } from "@/presentation/components/GlassSurface";
import { PressableScale } from "@/presentation/components/PressableScale";
import { colors, radii, spacing } from "@/shared/theme";

type SelectedFriendChipProps = {
  label: string;
  onClear: () => void;
};

export function SelectedFriendChip({ label, onClear }: SelectedFriendChipProps) {
  return (
    <Animated.View entering={ZoomIn.springify().damping(14)} exiting={ZoomOut.duration(140)} layout={LinearTransition.springify()} style={styles.wrapper}>
      <PressableScale accessibilityRole="button" accessibilityLabel={`Retirer ${label}`} haptic="selection" pressedScale={0.92} onPress={onClear} style={styles.target}>
        <GlassSurface tone="primary" radius={radii.pill} interactive style={styles.chip}>
          <View style={styles.avatar}>
            <Text style={styles.initial}>{label.slice(0, 1).toUpperCase()}</Text>
          </View>
          <Text numberOfLines={1} style={styles.text}>{label}</Text>
          <X size={16} color={colors.muted} strokeWidth={2.6} />
        </GlassSurface>
      </PressableScale>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: { maxWidth: "100%" },
  target: { minHeight: 44, justifyContent: "center" },
  chip: { minHeight: 40, flexDirection: "row", alignItems: "center", gap: spacing.xs, paddingLeft: spacing.xxs + 2, paddingRight: spacing.sm },
  avatar: { width: 30, height: 30, borderRadius: radii.pill, backgroundColor: "rgba(255,255,255,0.16)", alignItems: "center", justifyContent: "center" },
  initial: { color: colors.text, fontSize: 14, fontWeight: "800" },
  text: { flexShrink: 1, color: colors.text, fontSize: 15, fontWeight: "700" }
});
