import { router } from "expo-router";
import { X } from "lucide-react-native";
import { StyleSheet, View } from "react-native";
import { describeSeriesRange, featuredOccurrence, type EventSeries } from "@/domain/event/event-series";
import { describeSeats, hasLimitedSeats, seatsLeft } from "@/domain/event/event-seats";
import { describeDistance, describeSlot, isSlotOver } from "@/domain/event/event-slot";
import { getErrorMessage } from "@/presentation/hooks/useErrorMessage";
import { useReserveSeat } from "@/presentation/hooks/useEventSeat";
import { Button } from "@/presentation/ui/Button";
import { Notice } from "@/presentation/ui/Notice";
import { Tap } from "@/presentation/ui/Tap";
import { Txt } from "@/presentation/ui/Txt";
import { colors, layout, radii, spacing } from "@/shared/theme";
import { EventPhoto } from "./EventPhoto";

const photoSize = 64;
export const recapShadowOffset = 4;

type EventRecapProps = { series: EventSeries; now: Date; onClose: () => void; onPlan: (eventId: string) => void };

export function EventRecap({ series, now, onClose, onPlan }: EventRecapProps) {
  const event = featuredOccurrence(series, now);
  const rangeTag = describeSeriesRange(series);
  const distance = describeDistance(event.distanceKm);
  const reserve = useReserveSeat();
  const seats = describeSeats(event);

  return (
    <View>
      <View pointerEvents="none" style={styles.shadow} />
      <View style={styles.card}>
        <View style={styles.head}>
          <EventPhoto url={event.photoUrl} name={event.establishment.name} size={photoSize} />
          <View style={styles.headText}>
            <Txt variant="label" tone="soft">{[rangeTag, describeSlot(event, now), distance, seats].filter((part) => part !== null).join(" · ")}</Txt>
            <Txt variant="title">{event.title}</Txt>
            <Txt variant="caption" tone="soft">
              {[event.establishment.name, event.establishment.address].filter((part) => part !== null).join(" · ")}
            </Txt>
          </View>
          <Tap accessibilityRole="button" accessibilityLabel="Fermer le récapitulatif" onPress={onClose} style={styles.close}>
            {(pressed) => <X size={22} color={pressed ? colors.inkSoft : colors.ink} strokeWidth={2.6} />}
          </Tap>
        </View>
        <Txt variant="caption">{event.description}</Txt>
        {reserve.isError ? <Notice text={getErrorMessage(reserve.error)} /> : null}
        {isSlotOver(event, now) ? null : <Button label="Proposer un rendez-vous" compact onPress={() => onPlan(event.id)} />}
        {hasLimitedSeats(event) && !isSlotOver(event, now) ? (
          event.myReservation !== null
            ? <Button label="Voir ma place" variant="outline" compact onPress={() => router.push({ pathname: "/ticket/[eventId]", params: { eventId: event.id } })} />
            : <Button label={seatsLeft(event) === 0 ? "Complet" : "Réserver ma place"} variant="outline" compact disabled={seatsLeft(event) === 0} loading={reserve.isPending} onPress={() => reserve.mutate(event.id)} />
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  shadow: { position: "absolute", top: recapShadowOffset, left: recapShadowOffset, right: -recapShadowOffset, bottom: -recapShadowOffset, backgroundColor: colors.ink, borderRadius: radii.control },
  card: { gap: spacing.sm, padding: spacing.md, borderWidth: 2, borderColor: colors.ink, borderRadius: radii.control, backgroundColor: colors.paperRaised },
  head: { flexDirection: "row", gap: spacing.md, alignItems: "flex-start" },
  headText: { flex: 1, gap: 2 },
  close: { width: layout.tap - 8, height: layout.tap - 8, alignItems: "center", justifyContent: "center", marginTop: -spacing.xs, marginRight: -spacing.xs }
});
