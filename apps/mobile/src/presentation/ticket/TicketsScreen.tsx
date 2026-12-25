import { router } from "expo-router";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { describeSlot } from "@/domain/event/event-slot";
import { EventPhoto } from "@/presentation/events/EventPhoto";
import { useMyReservedEvents } from "@/presentation/hooks/useEstablishmentEvents";
import { getErrorMessage } from "@/presentation/hooks/useErrorMessage";
import { useInvitationClock } from "@/presentation/hooks/useInvitationClock";
import { Gutter } from "@/presentation/ui/Gutter";
import { Notice } from "@/presentation/ui/Notice";
import { Screen } from "@/presentation/ui/Screen";
import { Tap } from "@/presentation/ui/Tap";
import { Txt } from "@/presentation/ui/Txt";
import { colors, radii, spacing } from "@/shared/theme";

const photoSize = 56;

export function TicketsScreen() {
  const reserved = useMyReservedEvents();
  const now = useInvitationClock();

  return (
    <Screen back label="Mes places" refreshing={reserved.isRefetching} onRefresh={() => { void reserved.refetch(); }}>
      {reserved.isPending ? <ActivityIndicator color={colors.ink} /> : null}
      {reserved.isError ? <Notice text={getErrorMessage(reserved.error)} actionLabel="Réessayer" onAction={() => { void reserved.refetch(); }} /> : null}
      {reserved.data?.length === 0 ? <Gutter><Txt variant="body" tone="soft">Aucune place réservée pour le moment.</Txt></Gutter> : null}
      <Gutter>
        {reserved.data?.map((event) => (
          <Tap
            key={event.id}
            accessibilityRole="button"
            accessibilityLabel={`${event.title}, ${event.establishment.name}, ${describeSlot(event, now)}`}
            onPress={() => router.push({ pathname: "/ticket/[eventId]", params: { eventId: event.id } })}
          >
            {(pressed) => (
              <View style={[styles.card, pressed && styles.pressed]}>
                <EventPhoto url={event.photoUrl} name={event.establishment.name} size={photoSize} />
                <View style={styles.text}>
                  <Txt variant="label" tone="soft">{describeSlot(event, now)}</Txt>
                  <Txt variant="bodyStrong">{event.title}</Txt>
                  <Txt variant="caption" tone="soft">{event.establishment.name}</Txt>
                  <Txt variant="label">{event.myReservation?.checkedInAt != null ? "✓ Validée à l’entrée" : "Place réservée"}</Txt>
                </View>
              </View>
            )}
          </Tap>
        ))}
      </Gutter>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: "row", gap: spacing.md, padding: spacing.md, borderWidth: 2, borderColor: colors.ink, borderRadius: radii.control, backgroundColor: colors.paperRaised },
  pressed: { backgroundColor: colors.line },
  text: { flex: 1, gap: 2 }
});
