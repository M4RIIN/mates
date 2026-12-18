import { CalendarHeart, type LucideIcon } from "lucide-react-native";
import { StyleSheet, Text, View } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";
import { AppButton } from "@/presentation/components/AppButton";
import { GlassSurface } from "@/presentation/components/GlassSurface";
import { colors, radii, spacing } from "@/shared/theme";

type EmptyStateProps = {
  title: string;
  subtitle?: string;
  icon?: LucideIcon;
  actionLabel?: string;
  onAction?: () => void;
};

export function EmptyState({ title, subtitle, icon: Icon = CalendarHeart, actionLabel, onAction }: EmptyStateProps) {
  return (
    <Animated.View entering={FadeIn.duration(260)}>
      <GlassSurface radius={radii.lg} style={styles.wrapper}>
        <View style={styles.badge} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
          <Icon size={26} color={colors.primary} strokeWidth={2.2} />
        </View>
        <View style={styles.copy}>
          <Text accessibilityRole="header" style={styles.title}>{title}</Text>
          {subtitle !== undefined ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        </View>
        {actionLabel !== undefined && onAction !== undefined ? <AppButton title={actionLabel} onPress={onAction} /> : null}
      </GlassSurface>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: { padding: spacing.lg, alignItems: "flex-start", gap: spacing.md },
  badge: { width: 52, height: 52, borderRadius: radii.pill, alignItems: "center", justifyContent: "center", backgroundColor: colors.accentSoft },
  copy: { gap: spacing.xs },
  title: { color: colors.text, fontWeight: "800", fontSize: 20, lineHeight: 25, letterSpacing: -0.3 },
  subtitle: { color: colors.muted, fontSize: 15, lineHeight: 21, fontWeight: "500" }
});
