import { StyleSheet, View } from "react-native";
import type { InvitationDetailsDto } from "@mates/shared";
import { describePlaces } from "@/domain/venue/venue-event";
import { getErrorMessage } from "@/presentation/hooks/useErrorMessage";
import { useUpdateVenuePlaces } from "@/presentation/hooks/useVenueEvents";
import { Button } from "@/presentation/ui/Button";
import { Notice } from "@/presentation/ui/Notice";
import { Txt } from "@/presentation/ui/Txt";
import { spacing } from "@/shared/theme";

type VenueReservationPanelProps = {
  invitation: InvitationDetailsDto;
  canEdit: boolean;
};

export function VenueReservationPanel({ invitation, canEdit }: VenueReservationPanelProps) {
  const update = useUpdateVenuePlaces(invitation.id);
  const reservation = invitation.venueReservation;
  if (reservation === null || reservation === undefined) return null;
  const holding = reservation.reservationMode === "hold";

  return (
    <View style={styles.stack}>
      <Txt variant="bodyStrong">{reservation.title}</Txt>
      <Txt variant="caption" tone="soft">
        {holding
          ? `${describePlaces(reservation.places)} réservées pour le groupe, toi compris. Un « oui » de plus que ce nombre est refusé.`
          : `${describePlaces(reservation.places)} annoncées à l’établissement, toi compris.`}
      </Txt>
      {canEdit ? (
        <View style={styles.steps}>
          <View style={styles.step}><Button label="− 1 place" variant="outline" compact disabled={reservation.places <= 1 || update.isPending} onPress={() => update.mutate(reservation.places - 1)} /></View>
          <View style={styles.step}><Button label="+ 1 place" variant="outline" compact loading={update.isPending} onPress={() => update.mutate(reservation.places + 1)} /></View>
        </View>
      ) : null}
      {update.isError ? <Notice text={getErrorMessage(update.error)} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: spacing.md },
  steps: { flexDirection: "row", gap: spacing.sm },
  step: { flex: 1 }
});
