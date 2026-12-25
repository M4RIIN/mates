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
import { groupEventSeries, groupSeriesByPlace } from "@/domain/event/event-series";
import { EventRecapSlider } from "./EventRecapSlider";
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
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [listExpanded, setListExpanded] = useState(false);
  const [stageHeight, setStageHeight] = useState(0);
  const list = events.data ?? [];
  const places = useMemo(() => groupSeriesByPlace(groupEventSeries(list)), [list]);
  const selectedPlace = places.find((place) => place.series.some((series) => series.key === selectedKey)) ?? null;
  const pins = useMemo(
    () => places.map((place) => {
      const { first } = place.series[0]!;
      const extra = place.series.length - 1;
      const label = extra > 0 ? `${pinLabel(first.startsAt)} +${extra}` : pinLabel(first.startsAt);
      return { id: place.establishmentId, latitude: first.establishment.latitude, longitude: first.establishment.longitude, label };
    }),
    [places]
  );

  function selectPlace(establishmentId: string | null) {
    const place = places.find((candidate) => candidate.establishmentId === establishmentId);
    setSelectedKey(place?.series[0]!.key ?? null);
  }

  function selectFromList(seriesKey: string) {
    setSelectedKey(seriesKey);
    setListExpanded(false);
  }

  return (
    <Screen label="Mates" actions={<HomeActions />} header={header} fixed>
      <View style={styles.stage} onLayout={(event) => setStageHeight(event.nativeEvent.layout.height)}>
        <View style={[styles.map, { height: stageHeight * mapShare }]}>
          <EventsMap pins={pins} here={here} selectedId={selectedPlace?.establishmentId ?? null} onSelect={selectPlace} />
          {selectedPlace !== null && selectedKey !== null ? (
            <EventRecapSlider
              key={selectedPlace.establishmentId}
              series={selectedPlace.series}
              selectedKey={selectedKey}
              now={now}
              onChange={setSelectedKey}
              onClose={() => setSelectedKey(null)}
              onPlan={(eventId) => router.push({ pathname: "/propose", params: { eventId } })}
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
              <EventsList events={list} selectedKey={selectedKey} onSelect={selectFromList} />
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
