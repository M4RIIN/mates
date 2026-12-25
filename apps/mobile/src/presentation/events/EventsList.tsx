import { useMemo } from "react";
import { FlatList, StyleSheet, View } from "react-native";
import type { EstablishmentEventDto } from "@mates/shared";
import { arrangeEventRows, type EventRow } from "@/domain/event/event-series";
import { layout, spacing } from "@/shared/theme";
import { EventCell } from "./EventCell";
import { EventSeriesCarousel } from "./EventSeriesCarousel";

type EventsListProps = {
  events: EstablishmentEventDto[];
  selectedId: string | null;
  onSelect: (id: string) => void;
};

export function EventsList({ events, selectedId, onSelect }: EventsListProps) {
  const rows = useMemo(() => arrangeEventRows(events), [events]);

  function renderRow(row: EventRow) {
    if (row.kind === "series") return <EventSeriesCarousel events={row.events} selectedId={selectedId} onSelect={onSelect} />;
    return (
      <View style={styles.pair}>
        {row.events.map((event) => <EventCell key={event.id} event={event} selected={event.id === selectedId} onPress={() => onSelect(event.id)} />)}
        {row.events.length === 1 ? <View style={styles.emptySlot} /> : null}
      </View>
    );
  }

  return (
    <FlatList
      data={rows}
      keyExtractor={(row) => row.key}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      renderItem={({ item }) => renderRow(item)}
      ItemSeparatorComponent={() => <View style={styles.separator} />}
    />
  );
}

const styles = StyleSheet.create({
  content: { width: "100%", maxWidth: layout.maxWidth, alignSelf: "center", paddingHorizontal: layout.margin, paddingVertical: spacing.md },
  pair: { flexDirection: "row", gap: spacing.sm },
  emptySlot: { flex: 1 },
  separator: { height: spacing.sm }
});
