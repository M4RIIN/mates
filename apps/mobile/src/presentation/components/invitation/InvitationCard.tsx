import { ChevronRight } from "lucide-react-native";
import type { ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, { FadeInDown, FadeOut, LinearTransition } from "react-native-reanimated";
import { GlassSurface } from "@/presentation/components/GlassSurface";
import { PressableScale } from "@/presentation/components/PressableScale";
import { colors, radii, spacing } from "@/shared/theme";
import { StatusPill } from "./StatusPill";
import type { StatusBadge } from "./invitationLabels";

type InvitationCardProps = {
  title: string;
  dateLabel: string;
  subtitle: string;
  badge?: StatusBadge | undefined;
  index?: number;
  actions?: ReactNode;
  onPress: () => void;
};

const maxStaggeredItems = 8;
const staggerStepMs = 45;

export function InvitationCard({ title, dateLabel, subtitle, badge, index = 0, actions, onPress }: InvitationCardProps) {
  const delay = Math.min(index, maxStaggeredItems) * staggerStepMs;
  const badgeText = badge === undefined ? "" : `, ${badge.label}`;

  return (
    <Animated.View
      entering={FadeInDown.delay(delay).springify().damping(18)}
      exiting={FadeOut.duration(160)}
      layout={LinearTransition.springify().damping(20)}
    >
      <PressableScale
        accessibilityRole="button"
        accessibilityLabel={`${title}, ${dateLabel}, ${subtitle}${badgeText}`}
        pressedScale={0.97}
        onPress={onPress}
      >
        <GlassSurface radius={radii.lg} interactive style={styles.card}>
          <View style={styles.texts}>
            <Text style={styles.date}>{dateLabel}</Text>
            <Text style={styles.title} numberOfLines={2}>{title}</Text>
            <Text style={styles.subtitle} numberOfLines={2}>{subtitle}</Text>
            {badge !== undefined ? <StatusPill label={badge.label} tone={badge.tone} /> : null}
          </View>
          <ChevronRight size={20} color={colors.muted} strokeWidth={2.4} />
        </GlassSurface>
      </PressableScale>
      {actions !== undefined ? <View style={styles.actions}>{actions}</View> : null}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    minHeight: 88,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md
  },
  actions: { paddingTop: spacing.xs },
  texts: { flex: 1, gap: spacing.xxs },
  date: { color: "#FFB066", fontSize: 13, lineHeight: 17, fontWeight: "800", letterSpacing: 0.2 },
  title: { color: colors.text, fontSize: 18, lineHeight: 23, fontWeight: "800", letterSpacing: -0.3 },
  subtitle: { color: colors.muted, fontSize: 14, lineHeight: 19, fontWeight: "500", marginBottom: spacing.xxs }
});
