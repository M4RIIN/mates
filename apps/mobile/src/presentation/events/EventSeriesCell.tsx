import { useEffect, useRef, useState, type ComponentRef } from "react";
import { FlatList, StyleSheet, View, type NativeScrollEvent, type NativeSyntheticEvent } from "react-native";
import type { EstablishmentEventDto } from "@mates/shared";
import { dayLabel } from "@/domain/event/event-slot";
import { colors, spacing } from "@/shared/theme";
import { EventCell } from "./EventCell";

type EventSeriesCellProps = {
  occurrences: EstablishmentEventDto[];
  now: Date;
  selectedId: string | null;
  onSelect: (id: string) => void;
};

const dotSize = 6;

export function EventSeriesCell({ occurrences, now, selectedId, onSelect }: EventSeriesCellProps) {
  const slider = useRef<ComponentRef<typeof FlatList<EstablishmentEventDto>>>(null);
  const [width, setWidth] = useState(0);
  const [page, setPage] = useState(0);
  const selectedIndex = occurrences.findIndex((event) => event.id === selectedId);

  useEffect(() => {
    if (selectedIndex < 0 || width === 0) return;
    slider.current?.scrollToIndex({ index: selectedIndex, animated: true });
    setPage(selectedIndex);
  }, [selectedIndex, width]);

  function followScroll(event: NativeSyntheticEvent<NativeScrollEvent>) {
    setPage(Math.round(event.nativeEvent.contentOffset.x / width));
  }

  return (
    <View style={styles.series} onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
      {width > 0 ? (
        <FlatList
          ref={slider}
          data={occurrences}
          keyExtractor={(event) => event.id}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          getItemLayout={(_, index) => ({ length: width, offset: width * index, index })}
          onMomentumScrollEnd={followScroll}
          renderItem={({ item }) => (
            <View style={{ width }}>
              <EventCell event={item} selected={item.id === selectedId} onPress={() => onSelect(item.id)} dayCaption={dayLabel(new Date(item.startsAt), now)} />
            </View>
          )}
        />
      ) : null}
      <View style={styles.dots} accessible accessibilityLabel={`Date ${page + 1} sur ${occurrences.length}`}>
        {occurrences.map((event, index) => (
          <View key={event.id} style={[styles.dot, index === page && styles.dotActive]} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  series: { flex: 1, gap: spacing.xs },
  dots: { flexDirection: "row", justifyContent: "center", gap: spacing.xs },
  dot: { width: dotSize, height: dotSize, backgroundColor: colors.line },
  dotActive: { backgroundColor: colors.ink }
});
