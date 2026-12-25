import { router } from "expo-router";
import { StyleSheet, View } from "react-native";
import { Hairline } from "@/presentation/ui/Hairline";
import { Mark, type MarkKind } from "@/presentation/ui/Mark";
import { Tap } from "@/presentation/ui/Tap";
import { Txt } from "@/presentation/ui/Txt";
import type { Plan } from "@/presentation/plan/planModel";
import { describeMomentDay, formatClock } from "@/domain/invitation/plan-day";
import { colors, layout, spacing } from "@/shared/theme";

function markOf(plan: Plan): { kind: MarkKind; label?: string } {
  if (plan.state === "cancelled") return { kind: "off", label: "Annulé" };
  if (plan.state === "ended") return { kind: "off", label: "Terminé" };
  if (plan.role === "organizer") return { kind: "yes", label: `${plan.tally.yes}/${plan.tally.yes + plan.tally.pending + plan.tally.no}` };
  if (plan.myStatus === "pending") return { kind: "pending", label: "À répondre" };
  if (plan.myStatus === "no") return { kind: "no" };
  return plan.myDelayMinutes > 0 ? { kind: "late", label: `+${plan.myDelayMinutes} min` } : { kind: "yes", label: "Tu viens" };
}

export function PlanRow({ plan, now }: { plan: Plan; now: Date }) {
  const mark = markOf(plan);
  const who = plan.role === "organizer" ? "Ton plan" : `De ${plan.organizerName}`;
  const clock = formatClock(plan.scheduledAt);
  const day = describeMomentDay(plan.scheduledAt, now);
  const caption = [day, who].filter((part) => part !== null).join(" · ");

  return (
    <View>
      <Tap
        accessibilityRole="button"
        accessibilityLabel={`${plan.placeName}, ${caption}, ${clock}, ${mark.label ?? ""}`}
        onPress={() => router.push({ pathname: "/plan/[id]", params: { id: plan.id } })}
      >
        {(pressed) => (
          <View style={[styles.row, pressed && styles.pressed]}>
            <Txt variant="timeSmall" style={styles.time}>{clock}</Txt>
            <View style={styles.text}>
              <Txt variant="bodyStrong" numberOfLines={1}>{plan.placeName}</Txt>
              <Txt variant="caption" tone="soft" numberOfLines={1}>{caption}</Txt>
            </View>
            <Mark kind={mark.kind} {...(mark.label !== undefined ? { label: mark.label } : {})} />
          </View>
        )}
      </Tap>
      <Hairline />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: layout.tap + 12, flexDirection: "row", alignItems: "center", gap: spacing.md },
  pressed: { backgroundColor: colors.line },
  time: { width: layout.gutter + 4 },
  text: { flex: 1, gap: 2 }
});
