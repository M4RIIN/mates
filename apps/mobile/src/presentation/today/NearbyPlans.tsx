import { StyleSheet, View } from "react-native";
import type { NearbyInvitationDto } from "@mates/shared";
import { useJoinInvitation } from "@/presentation/hooks/useInvitations";
import { Button } from "@/presentation/ui/Button";
import { Hairline } from "@/presentation/ui/Hairline";
import { Txt } from "@/presentation/ui/Txt";
import { formatTime } from "@/shared/date-format";
import { layout, spacing } from "@/shared/theme";

function distanceLabel(distanceKm: number) {
  return distanceKm < 1 ? "à moins d’1 km" : `à ${distanceKm.toLocaleString("fr-FR")} km`;
}

function goingLabel(goingCount: number) {
  if (goingCount === 0) return "Personne encore";
  return goingCount === 1 ? "1 y va" : `${goingCount} y vont`;
}

function NearbyRow({ plan }: { plan: NearbyInvitationDto }) {
  const join = useJoinInvitation();
  const details = `${plan.organizerPseudo} · ${distanceLabel(plan.distanceKm)} · ${goingLabel(plan.goingCount)}`;

  return (
    <View>
      <View style={styles.row}>
        <Txt variant="timeSmall" style={styles.time}>{formatTime(plan.scheduledAt)}</Txt>
        <View style={styles.text}>
          <Txt variant="bodyStrong" numberOfLines={1}>{plan.placeName}</Txt>
          <Txt variant="caption" tone="soft" numberOfLines={2}>{details}</Txt>
        </View>
        <Button label="Je veux y aller" compact loading={join.isPending} onPress={() => join.mutate(plan.id)} />
      </View>
      <Hairline />
    </View>
  );
}

export function NearbyPlans({ plans }: { plans: NearbyInvitationDto[] }) {
  if (plans.length === 0) return null;

  return (
    <View style={styles.list}>
      <Txt variant="label" tone="soft">Près de chez toi</Txt>
      <Hairline strong />
      {plans.map((plan) => <NearbyRow key={plan.id} plan={plan} />)}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.sm },
  row: { minHeight: layout.tap + 12, flexDirection: "row", alignItems: "center", gap: spacing.md, paddingVertical: spacing.sm },
  time: { width: layout.gutter + 4 },
  text: { flex: 1, gap: 2 }
});
