import { LinearGradient } from "expo-linear-gradient";
import { useEffect, useState } from "react";
import { AccessibilityInfo, ActivityIndicator, Animated as NativeAnimated, Platform, Pressable, StyleSheet, Text, View, type LayoutChangeEvent } from "react-native";
import Animated, { FadeIn, FadeOut, interpolate, useAnimatedStyle, useReducedMotion, useSharedValue, withSpring, ZoomIn, type SharedValue } from "react-native-reanimated";
import { Check, ChevronsRight, LockKeyhole, UnlockKeyhole } from "lucide-react-native";
import { GlassSurface } from "@/presentation/components/GlassSurface";
import { HoldLiquidFill } from "@/presentation/components/HoldLiquidFill";
import { PressableScale } from "@/presentation/components/PressableScale";
import { useScreenReader } from "@/presentation/hooks/useScreenReader";
import { useUnlockGesture } from "@/presentation/hooks/useUnlockGesture";
import { colors, radii, shadows, spacing, springs } from "@/shared/theme";

type Props = {
  actionLabel?: string;
  revision: number;
  armed: boolean;
  ready: boolean;
  holding: boolean;
  sending: boolean;
  succeeded?: boolean;
  compact: boolean;
  error: string | null;
  holdProgress: SharedValue<number>;
  onOpen: () => void;
  onClose: () => void;
  onHold: () => void;
  onRelease: () => void;
  onAccessibleSend: () => void;
};

const knobSize = 60;
const trackPadding = 6;

function describeState({ sending, succeeded, error, holding, armed, ready }: Pick<Props, "sending" | "succeeded" | "error" | "holding" | "armed" | "ready">) {
  if (succeeded) return "Invitations envoyées";
  if (sending) return "Envoi en cours";
  if (error) return "Envoi impossible · capot refermé";
  if (holding) return "Maintien en cours";
  if (armed) return "Capot ouvert · maintiens 1,15 s";
  if (ready) return "Glisse le capot vers la droite";
  return "Complète ta sortie pour ouvrir le capot";
}

export function ProtectedInvitationButton(props: Props) {
  const { actionLabel = "inviter mes amis", armed, ready, holding, sending, succeeded = false, compact, holdProgress, onOpen, onClose, onHold, onRelease, onAccessibleSend } = props;
  const reduceMotion = useReducedMotion();
  const screenReader = useScreenReader();
  const [keyboardAccess, setKeyboardAccess] = useState(false);
  const [trackWidth, setTrackWidth] = useState(0);
  const travel = Math.max(0, trackWidth - knobSize - trackPadding * 2);
  const { cover, panHandlers } = useUnlockGesture({ revision: props.revision, armed, ready, sending, travel, reduceMotion, onOpen });
  const armedLevel = useSharedValue(armed ? 1 : 0);
  const stateLabel = describeState(props);
  const trackHeight = compact ? 68 : 76;

  useEffect(() => {
    armedLevel.value = reduceMotion ? (armed ? 1 : 0) : withSpring(armed ? 1 : 0, springs.morph);
  }, [armed, armedLevel, reduceMotion]);

  useEffect(() => {
    if (screenReader) AccessibilityInfo.announceForAccessibility(stateLabel);
  }, [screenReader, stateLabel]);

  const frameStyle = useAnimatedStyle(() => ({
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowRadius: 22,
    shadowOpacity: armedLevel.value * 0.35 + holdProgress.value * 0.4,
    opacity: ready || armed ? 1 : 0.62,
    transform: [{ scale: interpolate(holdProgress.value, [0, 1], [1, 1.03]) }]
  }));
  const armedTintStyle = useAnimatedStyle(() => ({ opacity: armedLevel.value }));
  const knobStyle = {
    opacity: cover.interpolate({ inputRange: [0, 0.85, 1], outputRange: [1, 1, 0] }),
    transform: [{ translateX: cover.interpolate({ inputRange: [0, 1], outputRange: [0, travel] }) }]
  };

  function measure(event: LayoutChangeEvent) {
    setTrackWidth(event.nativeEvent.layout.width);
  }

  return (
    <View style={styles.console}>
      <Text accessibilityLiveRegion="polite" style={styles.instruction}>{stateLabel}</Text>
      <Animated.View style={[styles.frame, { height: trackHeight }, frameStyle]}>
        <PressableScale
          accessibilityRole="button"
          accessibilityLabel={screenReader ? "Envoyer la sortie avec confirmation" : `Maintenir 1,15 seconde pour ${actionLabel}`}
          accessibilityState={{ disabled: !armed || !ready || sending, busy: sending }}
          disabled={!armed || !ready || sending}
          haptic="none"
          pressedScale={0.985}
          onPressIn={screenReader ? undefined : onHold}
          onPressOut={screenReader ? undefined : onRelease}
          onTouchCancel={onRelease}
          onPress={(event) => {
            const nativeEvent = event.nativeEvent;
            const keyboard = Platform.OS === "web" && (("type" in nativeEvent && typeof nativeEvent.type === "string" && nativeEvent.type.startsWith("key")) || ("detail" in nativeEvent && nativeEvent.detail === 0));
            if (screenReader || keyboard) onAccessibleSend();
          }}
          containerStyle={styles.fill}
          style={styles.fill}
        >
          <GlassSurface radius={radii.pill} style={styles.fill}>
            <View onLayout={measure} style={styles.fill}>
              <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, armedTintStyle]}>
                <LinearGradient colors={["rgba(61,139,255,0.34)", "rgba(61,139,255,0.12)"]} style={StyleSheet.absoluteFill} />
              </Animated.View>
              <HoldLiquidFill holdProgress={holdProgress} trackWidth={trackWidth} />
              <TrackLabel armed={armed} ready={ready} holding={holding} sending={sending} actionLabel={actionLabel} />
              {armed ? null : (
                <NativeAnimated.View {...panHandlers} style={[styles.knob, knobStyle]}>
                  <LinearGradient colors={ready ? ["#6AA6FF", "#2F6FEA"] : ["rgba(255,255,255,0.22)", "rgba(255,255,255,0.12)"]} style={styles.knobFill}>
                    {ready ? <UnlockKeyhole size={24} color={colors.white} strokeWidth={2.4} /> : <LockKeyhole size={24} color={colors.muted} strokeWidth={2.4} />}
                  </LinearGradient>
                </NativeAnimated.View>
              )}
              {succeeded ? <SuccessLayer /> : null}
            </View>
          </GlassSurface>
        </PressableScale>
      </Animated.View>
      {armed || screenReader || Platform.OS === "web" ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={armed ? "Refermer le capot" : "Ouvrir le capot sans glisser"}
          accessibilityState={{ disabled: !ready || sending }}
          disabled={!ready || sending}
          onFocus={() => setKeyboardAccess(true)}
          onBlur={() => setKeyboardAccess(false)}
          onPress={armed ? onClose : onOpen}
          style={[styles.accessibleAction, !armed && !screenReader && !keyboardAccess && styles.keyboardOnly]}
        >
          {armed ? <LockKeyhole size={16} color={colors.text} /> : <UnlockKeyhole size={16} color={colors.text} />}
          <Text style={styles.actionLabel}>{armed ? "Refermer le capot" : "Ouvrir sans glisser"}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

type TrackLabelProps = { armed: boolean; ready: boolean; holding: boolean; sending: boolean; actionLabel: string };

function TrackLabel({ armed, ready, holding, sending, actionLabel }: TrackLabelProps) {
  const text = sending ? "Envoi…" : holding ? "Continue de maintenir…" : armed ? `Maintiens pour ${actionLabel}` : ready ? "Glisse pour déverrouiller" : "Complète ta sortie";
  const textKey = `${sending}-${holding}-${armed}-${ready}`;

  return (
    <View pointerEvents="none" style={[styles.labelBox, armed ? null : styles.labelBoxLocked]}>
      {sending ? <ActivityIndicator color={colors.white} /> : null}
      <Animated.Text key={textKey} entering={FadeIn.duration(220)} exiting={FadeOut.duration(120)} style={[styles.label, armed ? styles.labelArmed : null]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8}>
        {text}
      </Animated.Text>
      {!armed && ready ? <ChevronsRight size={20} color={colors.muted} strokeWidth={2.4} /> : null}
    </View>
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
  console: { alignItems: "stretch", gap: spacing.xs },
  instruction: { color: colors.muted, fontSize: 14, lineHeight: 19, fontWeight: "600", textAlign: "center" },
  frame: { width: "100%", ...shadows.glow },
  fill: { flex: 1, width: "100%" },
  knob: { position: "absolute", top: trackPadding, left: trackPadding, width: knobSize, height: knobSize, borderRadius: radii.pill, overflow: "hidden" },
  knobFill: { flex: 1, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: "rgba(255,255,255,0.4)", borderRadius: radii.pill },
  labelBox: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: spacing.xs, paddingHorizontal: spacing.md },
  labelBoxLocked: { paddingLeft: knobSize + trackPadding * 2 },
  label: { color: colors.muted, fontSize: 17, lineHeight: 22, fontWeight: "700", letterSpacing: -0.2, flexShrink: 1 },
  labelArmed: { color: colors.white, fontSize: 19, fontWeight: "800" },
  success: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0, alignItems: "center", justifyContent: "center" },
  successContent: { flexDirection: "row", alignItems: "center", gap: spacing.xs },
  successText: { color: colors.onAccent, fontSize: 18, fontWeight: "800" },
  accessibleAction: { minHeight: 44, flexDirection: "row", gap: spacing.xs, alignItems: "center", justifyContent: "center", paddingHorizontal: spacing.sm },
  actionLabel: { fontSize: 14, color: colors.text, fontWeight: "700" },
  keyboardOnly: { position: "absolute", width: 1, height: 1, minHeight: 0, paddingHorizontal: 0, overflow: "hidden", opacity: 0 }
});
