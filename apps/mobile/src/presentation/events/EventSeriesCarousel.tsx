import { useEffect, useRef, useState } from "react";
import { FlatList, StyleSheet, View, type LayoutChangeEvent, type NativeScrollEvent, type NativeSyntheticEvent } from "react-native";
import type { EstablishmentEventDto } from "@mates/shared";
import { describeSlot } from "@/domain/event/event-slot";
import { Txt } from "@/presentation/ui/Txt";
import { colors, radii, spacing } from "@/shared/theme";
import { EventCell } from "./EventCell";

const pageWidthRatio = 0.88;

type EventSeriesCarouselProps = {
  events: EstablishmentEventDto[];
  selectedId: string | null;
  onSelect: (id: string) => void;
};

export function EventSeriesCarousel({ events, selectedId, onSelect }: EventSeriesCarouselProps) {
  const listRef = useRef<FlatList<EstablishmentEventDto>>(null);
  const [containerWidth, setContainerWidth] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const pageWidth = containerWidth * pageWidthRatio;
  const pageStride = pageWidth + spacing.sm;
  const now = new Date();

  useEffect(() => {
    const selectedIndex = events.findIndex((event) => event.id === selectedId);
    if (selectedIndex < 0 || pageStride === 0) return;
    listRef.current?.scrollToIndex({ index: selectedIndex, animated: true });
    setActiveIndex(selectedIndex);
  }, [events, selectedId, pageStride]);

  function onLayout(layoutEvent: LayoutChangeEvent) {
    setContainerWidth(layoutEvent.nativeEvent.layout.width);
  }

  function onScrollEnd(scrollEvent: NativeSyntheticEvent<NativeScrollEvent>) {
    setActiveIndex(Math.round(scrollEvent.nativeEvent.contentOffset.x / pageStride));
  }

  return (
    <View onLayout={onLayout} style={styles.series}>
      <Txt variant="label" tone="soft" accessibilityLiveRegion="polite">{`${events.length} dates · ${activeIndex + 1}/${events.length}`}</Txt>
      {containerWidth > 0 ? (
        <FlatList
          ref={listRef}
          data={events}
          keyExtractor={(event) => event.id}
          horizontal
          showsHorizontalScrollIndicator={false}
          snapToInterval={pageStride}
          snapToAlignment="start"
          decelerationRate="fast"
          getItemLayout={(_, index) => ({ length: pageStride, offset: pageStride * index, index })}
          onMomentumScrollEnd={onScrollEnd}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          renderItem={({ item }) => (
            <View style={{ width: pageWidth }}>
              <EventCell event={item} selected={item.id === selectedId} onPress={() => onSelect(item.id)} dayText={describeSlot(item, now)} />
            </View>
          )}
        />
      ) : null}
      <View style={styles.dots} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {events.map((event, index) => <View key={event.id} style={[styles.dot, index === activeIndex && styles.dotActive]} />)}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  series: { gap: spacing.xs },
  separator: { width: spacing.sm },
  dots: { flexDirection: "row", justifyContent: "center", gap: spacing.xs },
  dot: { width: 8, height: 8, borderRadius: radii.control, backgroundColor: colors.line },
  dotActive: { backgroundColor: colors.ink }
});
