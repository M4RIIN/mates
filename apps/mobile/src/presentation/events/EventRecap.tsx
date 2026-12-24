import { X } from "lucide-react-native";
import { StyleSheet, View } from "react-native";
import type { EstablishmentEventDto } from "@mates/shared";
import { canPlanToday, describeDistance, describeSlot } from "@/domain/event/event-slot";
import { Button } from "@/presentation/ui/Button";
import { Tap } from "@/presentation/ui/Tap";
import { Txt } from "@/presentation/ui/Txt";
import { colors, layout, radii, spacing } from "@/shared/theme";
import { EventPhoto } from "./EventPhoto";

const photoSize = 64;
const shadowOffset = 4;

type EventRecapProps = { event: EstablishmentEventDto; now: Date; onClose: () => void; onPlan: () => void };

function planningHint(event: EstablishmentEventDto, now: Date): string | null {
  return canPlanToday(event, now) ? null : "Rendez-vous possible le jour de l’événement.";
}

export function EventRecap({ event, now, onClose, onPlan }: EventRecapProps) {
  const distance = describeDistance(event.distanceKm);
  const hint = planningHint(event, now);

  return (
    <View style={styles.anchor} accessibilityViewIsModal={false}>
      <View pointerEvents="none" style={styles.shadow} />
      <View style={styles.card}>
        <View style={styles.head}>
          <EventPhoto url={event.establishment.photoUrl} name={event.establishment.name} size={photoSize} />
          <View style={styles.headText}>
            <Txt variant="label" tone="soft" numberOfLines={2}>{[describeSlot(event, now), distance].filter((part) => part !== null).join(" · ")}</Txt>
            <Txt variant="title" numberOfLines={2}>{event.title}</Txt>
            <Txt variant="caption" tone="soft" numberOfLines={2}>
              {[event.establishment.name, event.establishment.address].filter((part) => part !== null).join(" · ")}
            </Txt>
          </View>
          <Tap accessibilityRole="button" accessibilityLabel="Fermer le récapitulatif" onPress={onClose} style={styles.close}>
            {(pressed) => <X size={22} color={pressed ? colors.inkSoft : colors.ink} strokeWidth={2.6} />}
          </Tap>
        </View>
        <Txt variant="caption" numberOfLines={2}>{event.description}</Txt>
        {hint !== null ? <Txt variant="caption" tone="soft">{hint}</Txt> : null}
        <Button label="Proposer un rendez-vous" compact disabled={hint !== null} onPress={onPlan} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  anchor: { position: "absolute", left: layout.margin, right: layout.margin + shadowOffset, bottom: layout.margin + shadowOffset },
  shadow: { position: "absolute", top: shadowOffset, left: shadowOffset, right: -shadowOffset, bottom: -shadowOffset, backgroundColor: colors.ink, borderRadius: radii.control },
  card: { gap: spacing.sm, padding: spacing.md, borderWidth: 2, borderColor: colors.ink, borderRadius: radii.control, backgroundColor: colors.paperRaised },
  head: { flexDirection: "row", gap: spacing.md, alignItems: "flex-start" },
  headText: { flex: 1, gap: 2 },
  close: { width: layout.tap - 8, height: layout.tap - 8, alignItems: "center", justifyContent: "center", marginTop: -spacing.xs, marginRight: -spacing.xs }
});
