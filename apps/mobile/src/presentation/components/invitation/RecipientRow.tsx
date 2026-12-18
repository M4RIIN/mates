import { StyleSheet, Text, View } from "react-native";
import Animated, { FadeInDown, LinearTransition } from "react-native-reanimated";
import { GlassSurface } from "@/presentation/components/GlassSurface";
import { colors, radii, spacing } from "@/shared/theme";
import { StatusPill, type StatusTone } from "./StatusPill";

type RecipientRowProps = {
  name: string;
  statusLabel: string;
  tone: StatusTone;
  note?: string | undefined;
  index: number;
};

export function RecipientRow({ name, statusLabel, tone, note, index }: RecipientRowProps) {
  return (
    <Animated.View entering={FadeInDown.delay(Math.min(index, 8) * 40).springify().damping(18)} layout={LinearTransition.springify().damping(20)}>
      <GlassSurface radius={radii.lg} style={styles.row}>
        <View style={styles.avatar} accessibilityElementsHidden importantForAccessibility="no">
          <Text style={styles.initial}>{name.trim().charAt(0).toUpperCase()}</Text>
        </View>
        <View style={styles.texts}>
          <Text style={styles.name}>{name}</Text>
          <StatusPill label={statusLabel} tone={tone} />
          {note !== undefined ? <Text style={styles.note}>{note}</Text> : null}
        </View>
      </GlassSurface>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: 68, flexDirection: "row", alignItems: "center", gap: spacing.md, paddingHorizontal: spacing.md, paddingVertical: spacing.sm },
  avatar: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center", backgroundColor: colors.accentSoft },
  initial: { color: "#FFB066", fontSize: 18, fontWeight: "800" },
  texts: { flex: 1, gap: spacing.xxs },
  name: { color: colors.text, fontSize: 17, lineHeight: 22, fontWeight: "700", letterSpacing: -0.2 },
  note: { color: colors.muted, fontSize: 14, lineHeight: 19, fontWeight: "500" }
});
