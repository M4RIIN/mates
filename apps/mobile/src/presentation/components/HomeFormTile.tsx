import type { LucideIcon } from "lucide-react-native";
import { Check, ChevronRight } from "lucide-react-native";
import { StyleSheet, Text, View } from "react-native";
import Animated, { FadeIn, FadeOut, ZoomIn, ZoomOut } from "react-native-reanimated";
import { GlassSurface } from "@/presentation/components/GlassSurface";
import { PressableScale } from "@/presentation/components/PressableScale";
import { colors, radii, spacing } from "@/shared/theme";

type HomeFormTileProps = {
  icon: LucideIcon;
  label: string;
  value: string;
  complete: boolean;
  accessibilityLabel: string;
  onPress: () => void;
};

export function HomeFormTile({ icon: Icon, label, value, complete, accessibilityLabel, onPress }: HomeFormTileProps) {
  return (
    <PressableScale accessibilityRole="button" accessibilityLabel={accessibilityLabel} haptic="tap" pressedScale={0.975} onPress={onPress}>
      <GlassSurface radius={radii.lg} interactive style={styles.tile}>
        <View style={[styles.badge, complete ? styles.badgeComplete : null]}>
          {complete ? (
            <Animated.View key="done" entering={ZoomIn.springify().damping(12)} exiting={ZoomOut.duration(120)}>
              <Check size={20} color={colors.green} strokeWidth={3} />
            </Animated.View>
          ) : (
            <Animated.View key="todo" entering={FadeIn} exiting={FadeOut.duration(120)}>
              <Icon size={20} color={colors.primary} strokeWidth={2.4} />
            </Animated.View>
          )}
        </View>
        <View style={styles.texts}>
          <Text style={styles.label}>{label}</Text>
          <Text numberOfLines={1} style={styles.value}>{value}</Text>
        </View>
        <ChevronRight size={20} color={colors.muted} strokeWidth={2.4} />
      </GlassSurface>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  tile: { minHeight: 68, flexDirection: "row", alignItems: "center", gap: spacing.sm, paddingHorizontal: spacing.md, paddingVertical: spacing.sm },
  badge: { width: 40, height: 40, borderRadius: radii.pill, backgroundColor: colors.accentSoft, alignItems: "center", justifyContent: "center" },
  badgeComplete: { backgroundColor: colors.greenSoft },
  texts: { flex: 1, minWidth: 0, gap: 2 },
  label: { color: colors.muted, fontSize: 12, lineHeight: 15, fontWeight: "700", letterSpacing: 0.5, textTransform: "uppercase" },
  value: { color: colors.text, fontSize: 17, lineHeight: 22, fontWeight: "700", letterSpacing: -0.2 }
});
