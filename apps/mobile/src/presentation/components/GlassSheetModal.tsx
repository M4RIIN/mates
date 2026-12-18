import { useEffect, type ReactNode } from "react";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import Animated, { Easing, interpolate, useAnimatedStyle, useSharedValue, withSpring, withTiming } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { X } from "lucide-react-native";
import { GlassSurface } from "@/presentation/components/GlassSurface";
import { PressableScale } from "@/presentation/components/PressableScale";
import { colors, radii, spacing, springs } from "@/shared/theme";

type Dismiss = (afterClose?: () => void) => void;

type GlassSheetModalProps = {
  title: string;
  closeLabel: string;
  onDismiss: () => void;
  maxWidth?: number;
  children: (dismiss: Dismiss) => ReactNode;
};

const closeDurationMs = 180;

export function GlassSheetModal({ title, closeLabel, onDismiss, maxWidth = 560, children }: GlassSheetModalProps) {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withSpring(1, springs.snappy);
  }, [progress]);

  const scrimStyle = useAnimatedStyle(() => ({ opacity: Math.min(1, progress.value) }));
  const sheetStyle = useAnimatedStyle(() => ({
    opacity: Math.min(1, progress.value * 1.4),
    transform: [
      { translateY: interpolate(progress.value, [0, 1], [48, 0]) },
      { scale: interpolate(progress.value, [0, 1], [0.94, 1]) }
    ]
  }));

  const dismiss: Dismiss = (afterClose = onDismiss) => {
    progress.value = withTiming(0, { duration: closeDurationMs, easing: Easing.in(Easing.cubic) }, (finished) => {
      if (finished) {
        scheduleOnRN(afterClose);
      }
    });
  };

  return (
    <Modal transparent visible animationType="none" onRequestClose={() => dismiss()}>
      <View style={styles.root}>
        <Animated.View style={[StyleSheet.absoluteFill, styles.scrim, scrimStyle]}>
          <Pressable accessibilityRole="button" accessibilityLabel={closeLabel} style={StyleSheet.absoluteFill} onPress={() => dismiss()} />
        </Animated.View>
        <Animated.View accessibilityViewIsModal style={[styles.sheetFrame, { maxWidth }, sheetStyle]}>
          <GlassSurface radius={radii.xl} intensity={70} elevated style={styles.sheet}>
            <View style={styles.header}>
              <Text accessibilityRole="header" style={styles.title}>{title}</Text>
              <PressableScale accessibilityRole="button" accessibilityLabel={closeLabel} haptic="tap" pressedScale={0.88} onPress={() => dismiss()}>
                <GlassSurface radius={radii.pill} interactive style={styles.close}>
                  <X size={20} color={colors.text} strokeWidth={2.4} />
                </GlassSurface>
              </PressableScale>
            </View>
            {children(dismiss)}
          </GlassSurface>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: "flex-end", alignItems: "center", padding: spacing.sm },
  scrim: { backgroundColor: colors.scrim },
  sheetFrame: { width: "100%", maxHeight: "88%", flexShrink: 1 },
  sheet: { flexShrink: 1, padding: spacing.lg, gap: spacing.md, backgroundColor: "rgba(14, 14, 17, 0.82)" },
  header: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  title: { flex: 1, color: colors.text, fontSize: 26, lineHeight: 30, fontWeight: "800", letterSpacing: -0.6 },
  close: { width: 44, height: 44, alignItems: "center", justifyContent: "center" }
});
