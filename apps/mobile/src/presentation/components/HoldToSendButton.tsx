import { LinearGradient } from "expo-linear-gradient";
import { useEffect, useState } from "react";
import { AccessibilityInfo, ActivityIndicator, Platform, StyleSheet, Text, View, type LayoutChangeEvent } from "react-native";
import Animated, { FadeIn, FadeOut, interpolate, useAnimatedStyle, ZoomIn, type SharedValue } from "react-native-reanimated";
import { Check } from "lucide-react-native";
import { GlassSurface } from "@/presentation/components/GlassSurface";
import { HoldLiquidFill } from "@/presentation/components/HoldLiquidFill";
import { PressableScale } from "@/presentation/components/PressableScale";
import { useScreenReader } from "@/presentation/hooks/useScreenReader";
import { accentGradient, colors, radii, shadows, spacing } from "@/shared/theme";

type HoldToSendButtonProps = {
  actionLabel: string;
  missingReason: string | null;
  holding: boolean;
  sending: boolean;
  succeeded: boolean;
  holdProgress: SharedValue<number>;
  onHold: () => void;
  onRelease: () => void;
  onAccessibleSend: () => void;
};

const height = 68;

function describeState({ missingReason, holding, sending, succeeded, actionLabel }: Pick<HoldToSendButtonProps, "missingReason" | "holding" | "sending" | "succeeded" | "actionLabel">) {
  if (succeeded) return "Invitations envoyées";
  if (sending) return "Envoi…";
  if (holding) return "Continue de maintenir…";
  if (missingReason !== null) return missingReason;
  return `Maintiens pour ${actionLabel}`;
}

export function HoldToSendButton(props: HoldToSendButtonProps) {
  const { actionLabel, missingReason, sending, succeeded, holdProgress, onHold, onRelease, onAccessibleSend } = props;
  const screenReader = useScreenReader();
  const [trackWidth, setTrackWidth] = useState(0);
  const ready = missingReason === null;
  const label = describeState(props);

  useEffect(() => {
    if (screenReader) AccessibilityInfo.announceForAccessibility(label);
  }, [screenReader, label]);

  const frameStyle = useAnimatedStyle(() => ({
    shadowColor: colors.primary,
    shadowOpacity: ready ? 0.25 + holdProgress.value * 0.4 : 0,
    transform: [{ scale: interpolate(holdProgress.value, [0, 1], [1, 1.03]) }]
  }));

  function measure(event: LayoutChangeEvent) {
    setTrackWidth(event.nativeEvent.layout.width);
  }

  function pressedByKeyboard(nativeEvent: object) {
    return Platform.OS === "web" && "detail" in nativeEvent && nativeEvent.detail === 0;
  }

  return (
    <Animated.View style={[styles.frame, shadows.glow, frameStyle]}>
      <PressableScale
        accessibilityRole="button"
        accessibilityLabel={screenReader ? "Envoyer la sortie avec confirmation" : `Maintenir pour ${actionLabel}`}
        accessibilityHint={ready ? undefined : missingReason ?? undefined}
        accessibilityState={{ disabled: !ready || sending, busy: sending }}
        disabled={!ready || sending}
        haptic="none"
        pressedScale={0.985}
        onPressIn={screenReader ? undefined : onHold}
        onPressOut={screenReader ? undefined : onRelease}
        onTouchCancel={onRelease}
        onPress={(event) => { if (screenReader || pressedByKeyboard(event.nativeEvent)) onAccessibleSend(); }}
        containerStyle={styles.fill}
        style={styles.fill}
      >
        <GlassSurface radius={radii.pill} tone={ready ? "primary" : "neutral"} style={styles.fill}>
          <View onLayout={measure} style={styles.fill}>
            {ready ? <LinearGradient colors={accentGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} /> : null}
            <HoldLiquidFill holdProgress={holdProgress} trackWidth={trackWidth} />
            <View pointerEvents="none" style={styles.labelBox}>
              {sending ? <ActivityIndicator color={colors.onAccent} /> : null}
              <Animated.Text key={label} entering={FadeIn.duration(200)} exiting={FadeOut.duration(100)} style={[styles.label, ready ? styles.labelReady : null]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8}>
                {label}
              </Animated.Text>
            </View>
            {succeeded ? <SuccessLayer /> : null}
          </View>
        </GlassSurface>
      </PressableScale>
    </Animated.View>
  );
}

function SuccessLayer() {
  return (
    <Animated.View entering={FadeIn.duration(200)} style={styles.success}>
      <LinearGradient colors={["#34D399", "#1AA37A"]} style={StyleSheet.absoluteFill} />
      <Animated.View entering={ZoomIn.springify().damping(12)} style={styles.successContent}>
        <Check size={26} color={colors.onAccent} strokeWidth={3.2} />
        <Text style={styles.successText}>Invitations envoyées</Text>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  frame: { width: "100%", height },
  fill: { flex: 1, width: "100%" },
  labelBox: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: spacing.xs, paddingHorizontal: spacing.md },
  label: { color: colors.muted, fontSize: 17, lineHeight: 22, fontWeight: "700", letterSpacing: -0.2, flexShrink: 1 },
  labelReady: { color: colors.onAccent, fontSize: 19, fontWeight: "800" },
  success: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0, alignItems: "center", justifyContent: "center" },
  successContent: { flexDirection: "row", alignItems: "center", gap: spacing.xs },
  successText: { color: colors.onAccent, fontSize: 18, fontWeight: "800" }
});
