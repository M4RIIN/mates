import { useMemo } from "react";
import { FlatList, StyleSheet, View } from "react-native";
import type { EstablishmentEventDto } from "@mates/shared";
import { layout, spacing } from "@/shared/theme";
import { groupEventSeries } from "@/domain/event/event-series";
import { EventCell } from "./EventCell";
import { EventSeriesCell } from "./EventSeriesCell";

type EventsListProps = {
  events: EstablishmentEventDto[];
  now: Date;
  selectedId: string | null;
  onSelect: (id: string) => void;
};

export function EventsList({ events, now, selectedId, onSelect }: EventsListProps) {
  const series = useMemo(() => groupEventSeries(events), [events]);

  return (
    <FlatList
      data={series}
      keyExtractor={(item) => item.key}
      numColumns={2}
      columnWrapperStyle={styles.row}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      renderItem={({ item }) => {
        return item.occurrences.length === 1
          ? <EventCell event={item.first} selected={item.first.id === selectedId} onPress={() => onSelect(item.first.id)} />
          : <EventSeriesCell occurrences={item.occurrences} now={now} selectedId={selectedId} onSelect={onSelect} />;
      }}
      ItemSeparatorComponent={() => <View style={styles.separator} />}
    />
  );
}

const styles = StyleSheet.create({
  content: { width: "100%", maxWidth: layout.maxWidth, alignSelf: "center", paddingHorizontal: layout.margin, paddingVertical: spacing.md },
  row: { gap: spacing.sm },
  separator: { height: spacing.sm }
});
