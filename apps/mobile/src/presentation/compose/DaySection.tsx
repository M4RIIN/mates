import { StyleSheet, View } from "react-native";
import { describeDay, isToday, lastPlanningDay, shiftDay } from "@/domain/invitation/plan-day";
import { Button } from "@/presentation/ui/Button";
import { Txt } from "@/presentation/ui/Txt";
import { spacing } from "@/shared/theme";

type DaySectionProps = { day: Date; now: Date; onChange: (day: Date) => void };

const daysPerWeek = 7;

export function DaySection({ day, now, onChange }: DaySectionProps) {
  const label = describeDay(day, now);
  const canGoBack = !isToday(day, now);
  const canGoForward = day.getTime() < lastPlanningDay(now).getTime();

  function adjust(action: string) {
    if (action === "increment") onChange(shiftDay(day, 1, now));
    if (action === "decrement") onChange(shiftDay(day, -1, now));
  }

  return (
    <View style={styles.stack}>
      <View
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel="Jour du rendez-vous"
        accessibilityValue={{ text: label }}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={(event) => adjust(event.nativeEvent.actionName)}
      >
        <Txt variant="label" tone="soft">Jour</Txt>
        <Txt variant="title">{label}</Txt>
      </View>
      <View style={styles.steps}>
        <View style={styles.step}><Button label="−1 jour" variant="outline" compact disabled={!canGoBack} onPress={() => onChange(shiftDay(day, -1, now))} /></View>
        <View style={styles.step}><Button label="+1 jour" variant="outline" compact disabled={!canGoForward} onPress={() => onChange(shiftDay(day, 1, now))} /></View>
        <View style={styles.step}><Button label="+1 sem." variant="outline" compact disabled={!canGoForward} onPress={() => onChange(shiftDay(day, daysPerWeek, now))} /></View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: spacing.md },
  steps: { flexDirection: "row", gap: spacing.sm },
  step: { flex: 1 }
});
