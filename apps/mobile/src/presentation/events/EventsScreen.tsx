import { router } from "expo-router";
import { useMemo, useState, type ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { HomeActions } from "@/presentation/home/HomeActions";
import { useCurrentPosition } from "@/presentation/hooks/useCurrentPosition";
import { useNearbyEvents } from "@/presentation/hooks/useEstablishmentEvents";
import { getErrorMessage } from "@/presentation/hooks/useErrorMessage";
import { useInvitationClock } from "@/presentation/hooks/useInvitationClock";
import { Hairline } from "@/presentation/ui/Hairline";
import { Notice } from "@/presentation/ui/Notice";
import { Screen } from "@/presentation/ui/Screen";
import { Txt } from "@/presentation/ui/Txt";
import { layout, spacing } from "@/shared/theme";
import { EventRecap } from "./EventRecap";
import { EventsList } from "./EventsList";
import { EventsMap } from "./EventsMap";
import { pinLabel } from "./eventsMapHtml";

const mapWeight = 7;
const listWeight = 3;

export function EventsScreen({ header }: { header: ReactNode }) {
  const now = useInvitationClock();
  const position = useCurrentPosition();
  const here = position.data ?? null;
  const events = useNearbyEvents(here, position.isSuccess || position.isError);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const list = events.data ?? [];
  const selected = list.find((event) => event.id === selectedId) ?? null;
  const pins = useMemo(
    () => list.map((event) => ({ id: event.id, latitude: event.establishment.latitude, longitude: event.establishment.longitude, label: pinLabel(event.startsAt) })),
    [list]
  );

  return (
    <Screen label="Mates" actions={<HomeActions />} header={header} fixed>
      <View style={[styles.map, { flex: mapWeight }]}>
        <EventsMap pins={pins} here={here} selectedId={selected?.id ?? null} onSelect={setSelectedId} />
        {selected !== null ? (
          <EventRecap
            event={selected}
            now={now}
            onClose={() => setSelectedId(null)}
            onPlan={() => router.push({ pathname: "/propose", params: { eventId: selected.id } })}
          />
        ) : null}
      </View>
      <Hairline strong />
      <View style={[styles.list, { flex: listWeight }]}>
        {events.isError ? (
          <View style={styles.message}><Notice text={`Les événements n’ont pas pu être chargés : ${getErrorMessage(events.error)}`} actionLabel="Réessayer" onAction={() => { void events.refetch(); }} /></View>
        ) : events.isSuccess && list.length === 0 ? (
          <View style={styles.message}><Txt variant="body" tone="soft">Aucun événement près de toi pour le moment.</Txt></View>
        ) : (
          <EventsList events={list} selectedId={selected?.id ?? null} onSelect={setSelectedId} />
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  map: { overflow: "hidden" },
  list: { alignItems: "stretch" },
  message: { width: "100%", maxWidth: layout.maxWidth, alignSelf: "center", padding: layout.margin, gap: spacing.md }
});
