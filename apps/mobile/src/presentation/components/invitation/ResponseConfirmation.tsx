import { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, { Easing, FadeInDown, useAnimatedStyle, useSharedValue, withDelay, withSpring, withTiming } from "react-native-reanimated";
import { Check, Clock3, X } from "lucide-react-native";
import { GlassSurface } from "@/presentation/components/GlassSurface";
import { colors, radii, spacing } from "@/shared/theme";

type ResponseKind = "yes" | "late" | "no";

type ResponseConfirmationProps = {
  kind: ResponseKind;
  headline: string;
  value: string;
  detail?: string | undefined;
  celebrate: boolean;
};

const kindStyles: Record<ResponseKind, { tone: "success" | "warm" | "danger"; accent: string }> = {
  yes: { tone: "success", accent: colors.green },
  late: { tone: "warm", accent: colors.yellow },
  no: { tone: "danger", accent: "#FF8A8A" }
};

function KindIcon({ kind }: { kind: ResponseKind }) {
  const color = kindStyles[kind].accent;
  if (kind === "yes") return <Check size={30} color={color} strokeWidth={3.2} />;
  if (kind === "late") return <Clock3 size={30} color={color} strokeWidth={2.8} />;
  return <X size={30} color={color} strokeWidth={3.2} />;
}

function ConfirmationBadge({ kind, celebrate }: { kind: ResponseKind; celebrate: boolean }) {
  const pop = useSharedValue(celebrate ? 0 : 1);
  const ring = useSharedValue(0);

  useEffect(() => {
    if (!celebrate) return;
    pop.value = withSpring(1, { damping: 8, stiffness: 180, mass: 0.8 });
    ring.value = withDelay(80, withTiming(1, { duration: 900, easing: Easing.out(Easing.cubic) }));
  }, [celebrate, pop, ring]);

  const badgeStyle = useAnimatedStyle(() => ({ transform: [{ scale: pop.value }], opacity: pop.value }));
  const ringStyle = useAnimatedStyle(() => ({
    opacity: celebrate ? 0.7 * (1 - ring.value) : 0,
    transform: [{ scale: 1 + ring.value * 1.1 }]
  }));
  const accent = kindStyles[kind].accent;

  return (
    <View style={styles.badgeBox}>
      <Animated.View style={[styles.ring, { borderColor: accent }, ringStyle]} />
      <Animated.View style={[styles.badge, { borderColor: accent, shadowColor: accent }, badgeStyle]}>
        <KindIcon kind={kind} />
      </Animated.View>
    </View>
  );
}

export function ResponseConfirmation({ kind, headline, value, detail, celebrate }: ResponseConfirmationProps) {
  return (
    <Animated.View entering={FadeInDown.springify().damping(14)} accessibilityLiveRegion="polite">
      <GlassSurface tone={kindStyles[kind].tone} radius={radii.xl} elevated style={styles.card}>
        <ConfirmationBadge key={`${kind}-${celebrate}`} kind={kind} celebrate={celebrate} />
        <View style={styles.texts}>
          <Text style={styles.headline}>{headline}</Text>
          <Text style={styles.value}>{value}</Text>
          {detail !== undefined ? <Text style={styles.detail}>{detail}</Text> : null}
        </View>
      </GlassSurface>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: "row", alignItems: "center", gap: spacing.md, padding: spacing.lg },
  badgeBox: { width: 64, height: 64, alignItems: "center", justifyContent: "center" },
  badge: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    backgroundColor: "rgba(4, 16, 31, 0.45)",
    shadowOpacity: 0.7,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 0 }
  },
  ring: { position: "absolute", width: 60, height: 60, borderRadius: 30, borderWidth: 2 },
  texts: { flex: 1, gap: 2 },
  headline: { color: colors.muted, fontSize: 13, lineHeight: 17, fontWeight: "800", letterSpacing: 0.5, textTransform: "uppercase" },
  value: { color: colors.text, fontSize: 22, lineHeight: 28, fontWeight: "800", letterSpacing: -0.4 },
  detail: { color: colors.muted, fontSize: 14, lineHeight: 19, fontWeight: "600" }
});
