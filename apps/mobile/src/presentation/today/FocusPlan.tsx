import { router } from "expo-router";
import { StyleSheet, View } from "react-native";
import { Hairline } from "@/presentation/ui/Hairline";
import { Button } from "@/presentation/ui/Button";
import { Mark } from "@/presentation/ui/Mark";
import { Txt } from "@/presentation/ui/Txt";
import { AnswerPanel } from "@/presentation/plan/AnswerPanel";
import { describeTally, describeTiming, type Plan } from "@/presentation/plan/planModel";
import { describeMomentDay, formatClock } from "@/domain/invitation/plan-day";
import { spacing } from "@/shared/theme";

function describeKind(plan: Plan): string {
  if (plan.role === "organizer") return "Ton plan";
  if (plan.myStatus === "pending") return `Invitation de ${plan.organizerName}`;
  if (plan.myStatus === "yes") return `Tu viens · avec ${plan.organizerName}`;
  return `Plan de ${plan.organizerName}`;
}

export function FocusPlan({ plan, now }: { plan: Plan; now: Date }) {
  const clock = formatClock(plan.scheduledAt);
  const day = describeMomentDay(plan.scheduledAt, now);
  const spokenClock = clock.replace(":", " heures ");

  return (
    <View style={styles.block}>
      <Hairline strong />
      <View style={styles.head}>
        <Txt variant="label" tone="soft">{describeKind(plan)}</Txt>
        <Txt variant="label">{describeTiming(plan, now)}</Txt>
      </View>
      {day !== null ? <Txt variant="label">{day}</Txt> : null}
      <Txt variant="time" accessibilityLabel={`Rendez-vous ${day === null ? "" : `${day} `}à ${spokenClock}`} adjustsFontSizeToFit numberOfLines={1}>{clock}</Txt>
      <View style={styles.where}>
        <Txt variant="title">{plan.placeName}</Txt>
        {plan.placeAddress !== null ? <Txt variant="caption" tone="soft">{plan.placeAddress}</Txt> : null}
      </View>
      {plan.role === "organizer" ? (
        <View style={styles.tally}>
          <Txt variant="bodyStrong">{describeTally(plan.tally)}</Txt>
          <View style={styles.marks}>
            <Mark kind="yes" label={String(plan.tally.yes)} />
            <Mark kind="pending" label={String(plan.tally.pending)} />
            <Mark kind="no" label={String(plan.tally.no)} />
          </View>
        </View>
      ) : (
        <AnswerPanel plan={plan} />
      )}
      <Button label="Ouvrir le plan" variant="link" onPress={() => router.push({ pathname: "/plan/[id]", params: { id: plan.id } })} />
    </View>
  );
}

const styles = StyleSheet.create({
  block: { gap: spacing.md },
  head: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingTop: spacing.xs },
  where: { gap: spacing.xs },
  tally: { gap: spacing.sm },
  marks: { flexDirection: "row", gap: spacing.lg }
});
