import { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, { Easing, FadeInDown, FadeOutUp, LinearTransition, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from "react-native-reanimated";
import { ChevronRight, MapPin } from "lucide-react-native";
import { getInvitationState, type InvitationDetailsDto } from "@mates/shared";
import { GlassSurface } from "@/presentation/components/GlassSurface";
import { PressableScale } from "@/presentation/components/PressableScale";
import { useInvitationClock } from "@/presentation/hooks/useInvitationClock";
import { formatTime } from "@/shared/date-format";
import { colors, radii, spacing } from "@/shared/theme";

type ActiveInvitationBannerProps = {
  invitation: InvitationDetailsDto;
  onPress: () => void;
};

export function ActiveInvitationBanner({ invitation, onPress }: ActiveInvitationBannerProps) {
  const now = useInvitationClock();
  const state = getInvitationState(invitation, now);
  if (state === "ended" || state === "cancelled") return null;
  const isOngoing = state === "ongoing";
  const stateLabel = isOngoing ? "Sortie en cours" : "Sortie à venir";
  const confirmedCount = invitation.recipients.filter((recipient) => recipient.responseStatus === "yes").length + (invitation.guestResponses ?? []).filter((guest) => guest.responseStatus === "yes").length;
  const totalCount = invitation.recipients.length + (invitation.guestResponses?.length ?? 0);
  const time = formatTime(invitation.scheduledAt);

  return (
    <Animated.View entering={FadeInDown.springify().damping(18)} exiting={FadeOutUp} layout={LinearTransition.springify()}>
      <PressableScale
        accessibilityRole="button"
        accessibilityLabel={`${stateLabel} : ${invitation.placeName}, ${time}`}
        accessibilityHint="Ouvrir le détail de la sortie"
        haptic="tap"
        pressedScale={0.97}
        onPress={onPress}
      >
        <GlassSurface tone={isOngoing ? "success" : "primary"} radius={radii.lg} interactive elevated style={styles.banner}>
          <View style={styles.icon}>
            <MapPin size={22} color={colors.text} strokeWidth={2.4} />
            {isOngoing ? <LiveDot /> : null}
          </View>
          <View style={styles.copy}>
            <Text style={styles.label}>{stateLabel}</Text>
            <Text numberOfLines={1} style={styles.place}>{invitation.placeName}</Text>
            <Text style={styles.details}>{time} · {confirmedCount}/{totalCount} confirmations</Text>
          </View>
          <ChevronRight size={22} color={colors.text} strokeWidth={2.4} />
        </GlassSurface>
      </PressableScale>
    </Animated.View>
  );
}

function LiveDot() {
  const pulse = useSharedValue(0);

  useEffect(() => {
    pulse.value = withRepeat(withTiming(1, { duration: 1100, easing: Easing.inOut(Easing.sin) }), -1, true);
  }, [pulse]);

  const style = useAnimatedStyle(() => ({ opacity: 0.55 + pulse.value * 0.45, transform: [{ scale: 0.85 + pulse.value * 0.4 }] }));

  return <Animated.View style={[styles.liveDot, style]} />;
}

const styles = StyleSheet.create({
  banner: {
    minHeight: 76,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm
  },
  icon: {
    width: 44,
    height: 44,
    borderRadius: radii.pill,
    backgroundColor: "rgba(255,255,255,0.14)",
    alignItems: "center",
    justifyContent: "center"
  },
  liveDot: {
    position: "absolute",
    top: 2,
    right: 2,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.green,
    shadowColor: colors.green,
    shadowOpacity: 0.9,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 0 }
  },
  copy: { flex: 1, minWidth: 0, gap: 2 },
  label: { color: colors.muted, fontSize: 12, lineHeight: 15, fontWeight: "700", letterSpacing: 0.5, textTransform: "uppercase" },
  place: { color: colors.text, fontSize: 18, lineHeight: 23, fontWeight: "800", letterSpacing: -0.3 },
  details: { color: colors.muted, fontSize: 14, lineHeight: 19, fontWeight: "500" }
});
