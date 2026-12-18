import type { LucideIcon } from "lucide-react-native";
import { StyleSheet, Text } from "react-native";
import { GlassSurface } from "@/presentation/components/GlassSurface";
import { PressableScale } from "@/presentation/components/PressableScale";
import { colors, radii, spacing } from "@/shared/theme";

type QuickActionTileProps = {
  label: string;
  icon: LucideIcon;
  onPress: () => void;
  highlighted?: boolean;
};

export function QuickActionTile({ label, icon: Icon, onPress, highlighted = false }: QuickActionTileProps) {
  return (
    <PressableScale accessibilityRole="button" accessibilityLabel={label} pressedScale={0.94} onPress={onPress} containerStyle={styles.container}>
      <GlassSurface radius={radii.lg} tone={highlighted ? "primary" : "neutral"} interactive style={styles.tile}>
        <Icon size={24} color={highlighted ? colors.onAccent : colors.primary} strokeWidth={2.4} />
        <Text style={styles.label}>{label}</Text>
      </GlassSurface>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  tile: { minHeight: 96, padding: spacing.md, justifyContent: "space-between", gap: spacing.sm },
  label: { color: colors.text, fontSize: 17, lineHeight: 22, fontWeight: "800", letterSpacing: -0.3 }
});
