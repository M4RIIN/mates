import { ChevronRight, MapPin } from "lucide-react-native";
import { StyleSheet, Text, View } from "react-native";
import Animated, { FadeInDown, LinearTransition } from "react-native-reanimated";
import { GlassSurface } from "@/presentation/components/GlassSurface";
import { PressableScale } from "@/presentation/components/PressableScale";
import { colors, radii, spacing } from "@/shared/theme";

type PlaceResultRowProps = {
  title: string;
  subtitle?: string;
  index?: number;
  onPress: () => void;
};

export function PlaceResultRow({ title, subtitle, index = 0, onPress }: PlaceResultRowProps) {
  return (
    <Animated.View entering={FadeInDown.delay(Math.min(index, 6) * 45).springify().damping(18)} layout={LinearTransition.springify()}>
      <PressableScale
        accessibilityRole="button"
        accessibilityLabel={[title, subtitle].filter(Boolean).join(", ")}
        haptic="selection"
        pressedScale={0.97}
        onPress={onPress}
      >
        <GlassSurface radius={radii.md} interactive style={styles.row}>
          <View style={styles.iconBox}>
            <MapPin size={18} color={colors.primary} strokeWidth={2.4} />
          </View>
          <View style={styles.texts}>
            <Text numberOfLines={1} style={styles.title}>{title}</Text>
            {subtitle !== undefined ? <Text numberOfLines={1} style={styles.subtitle}>{subtitle}</Text> : null}
          </View>
          <ChevronRight size={18} color={colors.muted} strokeWidth={2.4} />
        </GlassSurface>
      </PressableScale>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 60,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: radii.pill,
    backgroundColor: colors.accentSoft,
    alignItems: "center",
    justifyContent: "center"
  },
  texts: { flex: 1, minWidth: 0 },
  title: { color: colors.text, fontWeight: "700", fontSize: 16, lineHeight: 21, letterSpacing: -0.2 },
  subtitle: { color: colors.muted, fontSize: 13, lineHeight: 18, fontWeight: "500" }
});
