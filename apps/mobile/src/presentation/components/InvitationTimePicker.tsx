import { useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import Animated, { FadeIn, FadeOut, LinearTransition } from "react-native-reanimated";
import { AppButton } from "./AppButton";
import { GlassSheetModal } from "./GlassSheetModal";
import { SelectableChip } from "./SelectableChip";
import { TimeWheel, wheelHeight, wheelItemHeight } from "./TimeWheel";
import { getQuickTimes } from "@/domain/invitation/quick-times";
import { getInvitationTimeError } from "@/domain/invitation/schedule";
import { useInvitationClock } from "@/presentation/hooks/useInvitationClock";
import { colors, radii, spacing } from "@/shared/theme";

type InvitationTimePickerProps = {
  hour: string;
  minute: string;
  onClose: () => void;
  onConfirm: (hour: string, minute: string) => void;
};

export function InvitationTimePicker({ hour, minute, onClose, onConfirm }: InvitationTimePickerProps) {
  const [draftHour, setHour] = useState(hour);
  const [draftMinute, setMinute] = useState(minute);
  const now = useInvitationClock();
  const error = getInvitationTimeError(draftHour, draftMinute, now);
  const quickTimes = getQuickTimes(now);

  return (
    <GlassSheetModal title={`Aujourd’hui · ${draftHour}:${draftMinute}`} closeLabel="Annuler le choix de l’heure" onDismiss={onClose} maxWidth={460}>
      {(dismiss) => (
        <>
          {quickTimes.length > 0 ? (
            <ScrollView horizontal keyboardShouldPersistTaps="handled" showsHorizontalScrollIndicator={false} contentContainerStyle={styles.quickRow}>
              {quickTimes.map((quick) => (
                <SelectableChip
                  key={quick.label}
                  label={quick.label}
                  accessibilityLabel={`${quick.label}, ${quick.hour}:${quick.minute}`}
                  selected={quick.hour === draftHour && quick.minute === draftMinute}
                  onPress={() => { setHour(quick.hour); setMinute(quick.minute); }}
                />
              ))}
            </ScrollView>
          ) : null}
          <View style={styles.wheels}>
            <View pointerEvents="none" style={styles.band} />
            <TimeWheel label="Heure" count={24} value={draftHour} onChange={setHour} />
            <Text style={styles.colon}>:</Text>
            <TimeWheel label="Minute" count={60} value={draftMinute} onChange={setMinute} />
          </View>
          {error ? <Animated.Text entering={FadeIn} exiting={FadeOut} layout={LinearTransition} accessibilityRole="alert" style={styles.error}>{error}</Animated.Text> : null}
          <AppButton
            title="Valider l’heure"
            disabled={error !== null}
            onPress={() => dismiss(() => { if (getInvitationTimeError(draftHour, draftMinute) === null) onConfirm(draftHour, draftMinute); })}
          />
        </>
      )}
    </GlassSheetModal>
  );
}

const styles = StyleSheet.create({
  quickRow: { gap: spacing.xs, paddingVertical: spacing.xxs },
  wheels: { flexDirection: "row", alignItems: "center", gap: spacing.xs },
  band: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: (wheelHeight - wheelItemHeight) / 2,
    height: wheelItemHeight,
    borderRadius: radii.md,
    backgroundColor: colors.accentSoft,
    borderWidth: 1,
    borderColor: "rgba(255,106,0,0.5)"
  },
  colon: { color: colors.muted, fontSize: 30, fontWeight: "700", paddingTop: spacing.lg },
  error: { color: colors.red, fontSize: 14, lineHeight: 20, fontWeight: "600" }
});
