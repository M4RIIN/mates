import { router } from "expo-router";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { describeArrivals } from "@/domain/event/event-arrivals";
import { describeSlot } from "@/domain/event/event-slot";
import { useLogout } from "@/presentation/hooks/useAuth";
import { getErrorMessage } from "@/presentation/hooks/useErrorMessage";
import { useStaffEvents } from "@/presentation/hooks/useStaff";
import { Button } from "@/presentation/ui/Button";
import { Gutter } from "@/presentation/ui/Gutter";
import { Notice } from "@/presentation/ui/Notice";
import { Screen } from "@/presentation/ui/Screen";
import { Tap } from "@/presentation/ui/Tap";
import { Txt } from "@/presentation/ui/Txt";
import { colors, radii, spacing } from "@/shared/theme";

export function StaffHomeScreen({ establishmentName }: { establishmentName: string }) {
  const events = useStaffEvents();
  const logout = useLogout();
  const now = new Date();

  async function signOut() {
    await logout();
    router.replace("/auth/login");
  }

  return (
    <Screen
      label="Accueil"
      refreshing={events.isRefetching}
      onRefresh={() => { void events.refetch(); }}
      actions={<Button label="Se déconnecter" variant="link" compact onPress={() => { void signOut(); }} />}
    >
      <Gutter>
        <Txt variant="headline" accessibilityRole="header">{establishmentName}</Txt>
        <Button label="Scanner une place" onPress={() => router.push("/scan")} />
      </Gutter>
      <Gutter label="Événements">
        {events.isPending ? <ActivityIndicator color={colors.ink} /> : null}
        {events.isError ? <Notice text={getErrorMessage(events.error)} actionLabel="Réessayer" onAction={() => { void events.refetch(); }} /> : null}
        {events.data?.length === 0 ? <Txt variant="body" tone="soft">Aucun événement à venir.</Txt> : null}
        {events.data?.map((event) => (
          <Tap
            key={event.id}
            accessibilityRole="button"
            accessibilityLabel={`${event.title}, ${describeArrivals(event)}`}
            onPress={() => router.push({ pathname: "/staff/[eventId]", params: { eventId: event.id } })}
          >
            {(pressed) => (
              <View style={[styles.card, pressed && styles.pressed]}>
                <Txt variant="label" tone="soft">{describeSlot(event, now)}</Txt>
                <Txt variant="bodyStrong">{event.title}</Txt>
                <Txt variant="caption" tone="soft">{event.capacity === null ? "Sans réservation" : `${describeArrivals(event)} · ${event.reservedCount} / ${event.capacity} places`}</Txt>
              </View>
            )}
          </Tap>
        ))}
      </Gutter>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { gap: 2, padding: spacing.md, borderWidth: 2, borderColor: colors.ink, borderRadius: radii.control, backgroundColor: colors.paperRaised },
  pressed: { backgroundColor: colors.line }
});
