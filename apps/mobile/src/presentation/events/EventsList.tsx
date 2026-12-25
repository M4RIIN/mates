import { useMemo } from "react";
import { FlatList, StyleSheet, View } from "react-native";
import type { EstablishmentEventDto } from "@mates/shared";
import { layout, spacing } from "@/shared/theme";
import { describeSeriesRange, groupEventSeries } from "@/domain/event/event-series";
import { EventCell } from "./EventCell";

type EventsListProps = {
  events: EstablishmentEventDto[];
  selectedKey: string | null;
  onSelect: (seriesKey: string) => void;
};

export function EventsList({ events, selectedKey, onSelect }: EventsListProps) {
  const series = useMemo(() => groupEventSeries(events), [events]);

  return (
    <FlatList
      data={series}
      keyExtractor={(item) => item.key}
      numColumns={2}
      columnWrapperStyle={styles.row}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      renderItem={({ item }) => (
        <EventCell event={item.first} rangeTag={describeSeriesRange(item)} selected={item.key === selectedKey} onPress={() => onSelect(item.key)} />
      )}
      ItemSeparatorComponent={() => <View style={styles.separator} />}
    />
  );
}

const styles = StyleSheet.create({
  content: { width: "100%", maxWidth: layout.maxWidth, alignSelf: "center", paddingHorizontal: layout.margin, paddingVertical: spacing.md },
  row: { gap: spacing.sm },
  separator: { height: spacing.sm }
});
