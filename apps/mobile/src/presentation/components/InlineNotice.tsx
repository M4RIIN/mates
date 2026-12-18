import { StyleSheet, Text, View } from "react-native";
import Animated, { FadeInDown, FadeOut, LinearTransition } from "react-native-reanimated";
import { AppButton } from "./AppButton";
import { colors, radii, spacing } from "@/shared/theme";

type InlineNoticeProps = {
  text: string;
  tone?: "info" | "error";
  actionLabel?: string;
  onAction?: () => void;
};

export function InlineNotice({ text, tone = "info", actionLabel, onAction }: InlineNoticeProps) {
  const isError = tone === "error";

  return (
    <Animated.View entering={FadeInDown.springify().damping(18)} exiting={FadeOut.duration(140)} layout={LinearTransition.springify()} style={[styles.notice, isError ? styles.error : null]}>
      <View style={[styles.marker, isError ? styles.markerError : null]} />
      <View style={styles.body}>
        <Text accessibilityRole={isError ? "alert" : undefined} accessibilityLiveRegion="polite" style={[styles.text, isError ? styles.textError : null]}>{text}</Text>
        {actionLabel !== undefined && onAction !== undefined ? <AppButton title={actionLabel} variant="secondary" onPress={onAction} /> : null}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  notice: { flexDirection: "row", gap: spacing.sm, padding: spacing.sm, borderRadius: radii.md, backgroundColor: colors.navyWash },
  error: { backgroundColor: colors.redSoft },
  marker: { width: 3, borderRadius: 2, backgroundColor: colors.primary },
  markerError: { backgroundColor: colors.red },
  body: { flex: 1, gap: spacing.sm },
  text: { color: colors.muted, fontSize: 14, lineHeight: 20, fontWeight: "500" },
  textError: { color: "#FFB3B3" }
});
