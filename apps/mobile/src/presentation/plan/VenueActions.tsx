import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { validCoordinates } from "@/domain/place/coordinates";
import { Button } from "@/presentation/ui/Button";
import { useApiClient } from "@/presentation/hooks/useApiClient";
import { openDirectionsChooser, openTheFork, openUber } from "@/presentation/utils/place-links";
import { spacing } from "@/shared/theme";
import type { InvitationDetailsDto } from "@mates/shared";

type VenueActionsProps = { invitation: InvitationDetailsDto; canReserve: boolean };

export function VenueActions({ invitation, canReserve }: VenueActionsProps) {
  const api = useApiClient();
  const [opening, setOpening] = useState<"uber" | "reserve" | null>(null);
  const hasCoordinates = invitation.latitude != null && invitation.longitude != null && validCoordinates({ latitude: invitation.latitude, longitude: invitation.longitude }) !== null;
  const place = {
    name: invitation.placeName,
    address: invitation.placeAddress,
    latitude: invitation.latitude,
    longitude: invitation.longitude
  };

  async function open(kind: "uber" | "reserve") {
    setOpening(kind);
    try {
      await api.trackInvitationAuditEvent(invitation.id, kind === "uber" ? "uber_requested" : "reservation_requested").catch((error: unknown) => {
        console.warn("Failed to track audit event", error);
      });
      await (kind === "uber" ? openUber(place) : openTheFork(place));
    } finally {
      setOpening(null);
    }
  }

  return (
    <View style={styles.stack}>
      <View style={styles.pair}>
        <View style={styles.half}><Button label="Itinéraire" variant="outline" onPress={() => openDirectionsChooser(place)} /></View>
        <View style={styles.half}><Button label="Uber" variant="outline" disabled={!hasCoordinates} loading={opening === "uber"} onPress={() => { void open("uber"); }} /></View>
      </View>
      {canReserve ? <Button label="Chercher une réservation" variant="link" loading={opening === "reserve"} onPress={() => { void open("reserve"); }} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: spacing.sm },
  pair: { flexDirection: "row", gap: spacing.md },
  half: { flex: 1 }
});
