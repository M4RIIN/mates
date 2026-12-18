import { StyleSheet, View } from "react-native";
import { Button } from "@/presentation/ui/Button";
import { Txt } from "@/presentation/ui/Txt";
import { colors, spacing } from "@/shared/theme";

type NoticeProps = { text: string; actionLabel?: string; onAction?: () => void };

export function Notice({ text, actionLabel, onAction }: NoticeProps) {
  return (
    <View accessibilityRole="alert" accessibilityLiveRegion="polite" style={styles.box}>
      <Txt variant="bodyStrong">{`! ${text}`}</Txt>
      {actionLabel !== undefined && onAction !== undefined ? <Button label={actionLabel} variant="link" onPress={onAction} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { borderLeftWidth: 6, borderLeftColor: colors.ink, paddingLeft: spacing.md, paddingVertical: spacing.xs, gap: spacing.xs }
});
