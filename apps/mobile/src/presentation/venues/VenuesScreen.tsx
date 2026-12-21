import { StyleSheet, View } from "react-native";
import { describeDistance } from "@/domain/venue/venue-event";
import { useCurrentPosition } from "@/presentation/hooks/useCurrentPosition";
import { useTrackVenueImpressions, useVenueEvents } from "@/presentation/hooks/useVenueEvents";
import { Button } from "@/presentation/ui/Button";
import { Gutter } from "@/presentation/ui/Gutter";
import { Hairline } from "@/presentation/ui/Hairline";
import { Notice } from "@/presentation/ui/Notice";
import { Screen } from "@/presentation/ui/Screen";
import { Txt } from "@/presentation/ui/Txt";
import { spacing } from "@/shared/theme";
import { HomeTabs } from "./HomeTabs";
import { VenueEventRow } from "./VenueEventRow";

export function VenuesScreen() {
  const position = useCurrentPosition();
  const coordinates = position.data ?? null;
  const positionSettled = !position.isLoading;
  const events = useVenueEvents(coordinates, positionSettled);
  const list = events.data?.pages.flatMap((page) => page.events) ?? [];
  const sortedByDistance = coordinates !== null && list.some((event) => describeDistance(event.distanceKm) !== null);

  useTrackVenueImpressions(list.map((event) => event.id));

  function refresh() {
    void position.refetch();
    void events.refetch();
  }

  return (
    <Screen label="Mates" refreshing={events.isRefetching} onRefresh={refresh}>
      <HomeTabs active="venues" />
      <Gutter label="Ce soir">
        <Txt variant="headline" accessibilityRole="header">Près de toi.</Txt>
        <Txt variant="body" tone="soft">
          Les événements des établissements partenaires. Tu choisis ton heure dans leur plage, tes amis répondent comme d’habitude.
        </Txt>
      </Gutter>

      {positionSettled && coordinates === null ? (
        <Notice text="Position indisponible : les événements sont classés par heure, pas par distance." actionLabel="Autoriser la localisation" onAction={() => { void position.refetch(); }} />
      ) : null}

      {events.isError ? <Notice text="Les événements n’ont pas pu être chargés." actionLabel="Réessayer" onAction={refresh} /> : null}
      {events.isLoading || position.isLoading ? <Txt variant="label" tone="soft" accessibilityLiveRegion="polite">Chargement…</Txt> : null}

      {list.length > 0 ? (
        <View style={styles.list}>
          <Txt variant="label" tone="soft">{sortedByDistance ? "Du plus proche au plus loin" : "Par heure de début"}</Txt>
          <Hairline strong />
          {list.map((event) => <VenueEventRow key={event.id} event={event} />)}
        </View>
      ) : null}

      {events.hasNextPage ? <Button label="Voir plus" variant="outline" loading={events.isFetchingNextPage} onPress={() => { void events.fetchNextPage(); }} /> : null}

      {events.isSuccess && list.length === 0 ? (
        <Gutter>
          <Txt variant="bodyStrong">Aucun événement ce soir.</Txt>
          <Txt variant="caption" tone="soft">Les établissements partenaires publient leurs soirées ici. Reviens plus tard, ou propose ta propre sortie depuis « Mes sorties ».</Txt>
        </Gutter>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.sm }
});
