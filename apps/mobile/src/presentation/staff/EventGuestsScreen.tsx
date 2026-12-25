import { router, useLocalSearchParams } from "expo-router";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { splitGuests } from "@/domain/event/event-arrivals";
import { getErrorMessage } from "@/presentation/hooks/useErrorMessage";
import { useEventGuests } from "@/presentation/hooks/useStaff";
import { Button } from "@/presentation/ui/Button";
import { Gutter } from "@/presentation/ui/Gutter";
import { Notice } from "@/presentation/ui/Notice";
import { Screen } from "@/presentation/ui/Screen";
import { Txt } from "@/presentation/ui/Txt";
import { formatTime } from "@/shared/date-format";
import { colors, spacing } from "@/shared/theme";

export function EventGuestsScreen() {
  const { eventId } = useLocalSearchParams<{ eventId: string }>();
  const guests = useEventGuests(eventId);
  const { arrived, expected } = splitGuests(guests.data ?? []);

  return (
    <Screen back label="Invités" refreshing={guests.isRefetching} onRefresh={() => { void guests.refetch(); }}>
      <Gutter><Button label="Scanner une place" onPress={() => router.push("/scan")} /></Gutter>
      {guests.isPending ? <ActivityIndicator color={colors.ink} /> : null}
      {guests.isError ? <Notice text={getErrorMessage(guests.error)} actionLabel="Réessayer" onAction={() => { void guests.refetch(); }} /> : null}
      {guests.data?.length === 0 ? <Txt variant="body" tone="soft">Personne n’a encore réservé.</Txt> : null}
      <Gutter label={`Attendus ${expected.length}`}>
        {expected.map((guest) => <Txt key={`${guest.name}-expected`} variant="body" style={styles.row}>{guest.name}</Txt>)}
      </Gutter>
      <Gutter label={`Entrés ${arrived.length}`}>
        {arrived.map((guest) => (
          <View key={`${guest.name}-arrived`} style={styles.arrived}>
            <Txt variant="bodyStrong">{`✓ ${guest.name}`}</Txt>
            <Txt variant="caption" tone="soft">{guest.checkedInAt === null ? "" : formatTime(guest.checkedInAt)}</Txt>
          </View>
        ))}
      </Gutter>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { paddingVertical: spacing.xs },
  arrived: { flexDirection: "row", justifyContent: "space-between", gap: spacing.md, paddingVertical: spacing.xs }
});
