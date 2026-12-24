import { FlatList, StyleSheet, View } from "react-native";
import type { EstablishmentEventDto } from "@mates/shared";
import { layout, spacing } from "@/shared/theme";
import { EventCell } from "./EventCell";

type EventsListProps = {
  events: EstablishmentEventDto[];
  selectedId: string | null;
  onSelect: (id: string) => void;
};

export function EventsList({ events, selectedId, onSelect }: EventsListProps) {
  return (
    <FlatList
      data={events}
      keyExtractor={(event) => event.id}
      numColumns={2}
      columnWrapperStyle={styles.row}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      renderItem={({ item }) => <EventCell event={item} selected={item.id === selectedId} onPress={() => onSelect(item.id)} />}
      ItemSeparatorComponent={() => <View style={styles.separator} />}
    />
  );
}

const styles = StyleSheet.create({
  content: { width: "100%", maxWidth: layout.maxWidth, alignSelf: "center", paddingHorizontal: layout.margin, paddingVertical: spacing.md },
  row: { gap: spacing.sm },
  separator: { height: spacing.sm }
});
