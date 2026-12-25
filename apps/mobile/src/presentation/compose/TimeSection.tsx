import { StyleSheet, View } from "react-native";
import { clampMinute, earliestMinute, formatMinute, isMinuteAllowed, presetMinute, shiftMinute, timePresets, type MinuteSlot } from "@/domain/invitation/clock-steps";
import { Button } from "@/presentation/ui/Button";
import { Selector } from "@/presentation/ui/Selector";
import { Txt } from "@/presentation/ui/Txt";
import { spacing } from "@/shared/theme";

type TimeSectionProps = { minute: number; now: Date; dayLabel: string; offersPresets: boolean; slot?: MinuteSlot; onChange: (minute: number) => void };

const stepsMinutes = { fine: 15, coarse: 60 } as const;

export function TimeSection({ minute, now, dayLabel, offersPresets, slot, onChange }: TimeSectionProps) {
  const clock = formatMinute(minute);
  const presets = !offersPresets ? [] : timePresets.flatMap((preset) => {
    const target = presetMinute(preset, now);
    return target === null || !isMinuteAllowed(target, now, slot) ? [] : [{ value: target, label: preset.label, accessibilityLabel: `Dans ${preset.label}, ${formatMinute(target)}` }];
  });
  const canGoBack = minute > earliestMinute(now, slot);

  function adjust(action: string) {
    if (action === "increment") onChange(shiftMinute(minute, stepsMinutes.fine, now, slot));
    if (action === "decrement") onChange(shiftMinute(minute, -stepsMinutes.fine, now, slot));
  }

  return (
    <View style={styles.stack}>
      <View
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel="Heure du rendez-vous"
        accessibilityValue={{ text: clock.replace(":", " heures ") }}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={(event) => adjust(event.nativeEvent.actionName)}
      >
        <Txt variant="time" adjustsFontSizeToFit numberOfLines={1}>{clock}</Txt>
        <Txt variant="caption" tone="soft">{slot === undefined ? dayLabel : `${dayLabel} · créneau de ${formatMinute(slot.start)} à ${formatMinute(slot.end)}`}</Txt>
      </View>
      <View style={styles.steps}>
        <View style={styles.step}><Button label="−15 min" variant="outline" compact disabled={!canGoBack} onPress={() => onChange(shiftMinute(minute, -stepsMinutes.fine, now, slot))} /></View>
        <View style={styles.step}><Button label="+15 min" variant="outline" compact onPress={() => onChange(shiftMinute(minute, stepsMinutes.fine, now, slot))} /></View>
        <View style={styles.step}><Button label="+1 h" variant="outline" compact onPress={() => onChange(shiftMinute(minute, stepsMinutes.coarse, now, slot))} /></View>
      </View>
      {presets.length > 0 ? (
        <View style={styles.stack}>
          <Txt variant="label" tone="soft">Dans…</Txt>
          <Selector
            accessibilityLabel="Heures rapides"
            options={presets}
            value={presets.find((preset) => preset.value === clampMinute(minute, now, slot))?.value ?? null}
            onChange={onChange}
          />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: spacing.md },
  steps: { flexDirection: "row", gap: spacing.sm },
  step: { flex: 1 }
});
