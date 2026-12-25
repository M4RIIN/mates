import { router } from "expo-router";
import { useMemo, useState, type ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { HomeActions } from "@/presentation/home/HomeActions";
import { useCurrentPosition } from "@/presentation/hooks/useCurrentPosition";
import { useNearbyEvents } from "@/presentation/hooks/useEstablishmentEvents";
import { getErrorMessage } from "@/presentation/hooks/useErrorMessage";
import { useInvitationClock } from "@/presentation/hooks/useInvitationClock";
import { Notice } from "@/presentation/ui/Notice";
import { Screen } from "@/presentation/ui/Screen";
import { Txt } from "@/presentation/ui/Txt";
import { layout, spacing } from "@/shared/theme";
import { EventRecap } from "./EventRecap";
import { EventsList } from "./EventsList";
import { EventsPanel } from "./EventsPanel";
import { EventsMap } from "./EventsMap";
import { pinLabel } from "./eventsMapHtml";

const mapShare = 0.7;

export function EventsScreen({ header }: { header: ReactNode }) {
  const now = useInvitationClock();
  const position = useCurrentPosition();
  const here = position.data ?? null;
  const events = useNearbyEvents(here, position.isSuccess || position.isError);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [listExpanded, setListExpanded] = useState(false);
  const [stageHeight, setStageHeight] = useState(0);
  const list = events.data ?? [];
  const selected = list.find((event) => event.id === selectedId) ?? null;
  const pins = useMemo(
    () => list.map((event) => ({ id: event.id, latitude: event.establishment.latitude, longitude: event.establishment.longitude, label: pinLabel(event.startsAt) })),
    [list]
  );

  function selectFromList(id: string) {
    setSelectedId(id);
    setListExpanded(false);
  }

  return (
    <Screen label="Mates" actions={<HomeActions />} header={header} fixed>
      <View style={styles.stage} onLayout={(event) => setStageHeight(event.nativeEvent.layout.height)}>
        <View style={[styles.map, { height: stageHeight * mapShare }]}>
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
        {stageHeight > 0 ? (
          <EventsPanel containerHeight={stageHeight} collapsedTop={stageHeight * mapShare} expanded={listExpanded} onToggle={() => setListExpanded((value) => !value)}>
            {events.isError ? (
              <View style={styles.message}><Notice text={`Les événements n’ont pas pu être chargés : ${getErrorMessage(events.error)}`} actionLabel="Réessayer" onAction={() => { void events.refetch(); }} /></View>
            ) : events.isSuccess && list.length === 0 ? (
              <View style={styles.message}><Txt variant="body" tone="soft">Aucun événement pour le moment.</Txt></View>
            ) : (
              <EventsList events={list} now={now} selectedId={selected?.id ?? null} onSelect={selectFromList} />
            )}
          </EventsPanel>
        ) : null}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  stage: { flex: 1, overflow: "hidden" },
  map: { overflow: "hidden" },
  message: { width: "100%", maxWidth: layout.maxWidth, alignSelf: "center", padding: layout.margin, gap: spacing.md }
});
