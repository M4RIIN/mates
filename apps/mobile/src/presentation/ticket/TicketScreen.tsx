import { router, useLocalSearchParams } from "expo-router";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import QRCode from "react-native-qrcode-svg";
import { ticketQrValue } from "@/domain/event/event-seats";
import { describeSlot } from "@/domain/event/event-slot";
import { useEstablishmentEvent } from "@/presentation/hooks/useEstablishmentEvents";
import { getErrorMessage } from "@/presentation/hooks/useErrorMessage";
import { useCancelSeat } from "@/presentation/hooks/useEventSeat";
import { Button } from "@/presentation/ui/Button";
import { Gutter } from "@/presentation/ui/Gutter";
import { Notice } from "@/presentation/ui/Notice";
import { Screen } from "@/presentation/ui/Screen";
import { Txt } from "@/presentation/ui/Txt";
import { colors, radii, spacing } from "@/shared/theme";

export function TicketScreen() {
  const { eventId } = useLocalSearchParams<{ eventId: string }>();
  const event = useEstablishmentEvent(eventId);
  const cancel = useCancelSeat();
  const reservation = event.data?.myReservation ?? null;

  function cancelSeat() {
    if (eventId === undefined) return;
    cancel.mutate(eventId, { onSuccess: () => router.back() });
  }

  if (event.isPending) return <Screen back label="Ma place"><ActivityIndicator color={colors.ink} /></Screen>;
  if (event.data === undefined) return <Screen back label="Ma place"><Notice text={getErrorMessage(event.error)} actionLabel="Réessayer" onAction={() => { void event.refetch(); }} /></Screen>;
  if (reservation === null) return <Screen back label="Ma place"><Txt variant="body" tone="soft">Tu n’as pas de place pour cet événement.</Txt></Screen>;

  const validated = reservation.checkedInAt !== null;

  return (
    <Screen back label="Ma place">
      <Gutter>
        <Txt variant="headline" accessibilityRole="header">{event.data.title}</Txt>
        <Txt variant="caption" tone="soft">{[event.data.establishment.name, describeSlot(event.data, new Date())].join(" · ")}</Txt>
      </Gutter>
      <View style={styles.qrZone}>
        <View accessible accessibilityRole="image" accessibilityLabel="QR code de ta place, à présenter à l’accueil" style={styles.qr}>
          <QRCode value={ticketQrValue(reservation.code)} size={220} quietZone={10} ecl="M" color={colors.ink} backgroundColor={colors.paperRaised} />
        </View>
        <Txt variant="bodyStrong" accessibilityLiveRegion="polite">{validated ? "Place validée à l’entrée" : "Présente ce QR code à l’accueil"}</Txt>
      </View>
      {cancel.isError ? <Notice text={getErrorMessage(cancel.error)} /> : null}
      {validated ? null : <Button label="Annuler ma place" variant="outline" loading={cancel.isPending} onPress={cancelSeat} />}
    </Screen>
  );
}

const styles = StyleSheet.create({
  qrZone: { alignItems: "center", gap: spacing.md, paddingVertical: spacing.md },
  qr: { padding: spacing.sm, borderWidth: 2, borderColor: colors.ink, borderRadius: radii.control, backgroundColor: colors.paperRaised }
});
