import { useEffect, useState } from "react";
import { FlatList, StyleSheet, View, type NativeScrollEvent, type NativeSyntheticEvent } from "react-native";
import type { EventSeries } from "@/domain/event/event-series";
import { colors, layout, spacing } from "@/shared/theme";
import { EventRecap, recapShadowOffset } from "./EventRecap";

type EventRecapSliderProps = {
  series: EventSeries[];
  selectedKey: string;
  now: Date;
  onChange: (seriesKey: string) => void;
  onClose: () => void;
  onPlan: (eventId: string) => void;
};

const dotSize = 6;

export function EventRecapSlider({ series, selectedKey, now, onChange, onClose, onPlan }: EventRecapSliderProps) {
  const [width, setWidth] = useState(0);
  const [slider, setSlider] = useState<FlatList<EventSeries> | null>(null);
  const selectedIndex = Math.max(0, series.findIndex((item) => item.key === selectedKey));

  useEffect(() => {
    if (width > 0) slider?.scrollToIndex({ index: selectedIndex, animated: true });
  }, [slider, selectedIndex, width]);

  function followScroll(event: NativeSyntheticEvent<NativeScrollEvent>) {
    const index = Math.round(event.nativeEvent.contentOffset.x / width);
    const reached = series[index];
    if (reached !== undefined && reached.key !== selectedKey) onChange(reached.key);
  }

  return (
    <View style={styles.anchor} onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
      {width > 0 ? (
        <FlatList
          ref={setSlider}
          data={series}
          keyExtractor={(item) => item.key}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          initialScrollIndex={selectedIndex}
          getItemLayout={(_, index) => ({ length: width, offset: width * index, index })}
          onMomentumScrollEnd={followScroll}
          renderItem={({ item }) => (
            <View style={[styles.page, { width }]}>
              <EventRecap series={item} now={now} onClose={onClose} onPlan={onPlan} />
            </View>
          )}
        />
      ) : null}
      {series.length > 1 ? (
        <View style={styles.dots} accessible accessibilityLabel={`Événement ${selectedIndex + 1} sur ${series.length}`}>
          {series.map((item, index) => (
            <View key={item.key} style={[styles.dot, index === selectedIndex && styles.dotActive]} />
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  anchor: { position: "absolute", left: layout.margin, right: layout.margin, bottom: layout.margin, gap: spacing.xs },
  page: { paddingRight: recapShadowOffset, paddingBottom: recapShadowOffset },
  dots: { flexDirection: "row", justifyContent: "center", gap: spacing.xs },
  dot: { width: dotSize, height: dotSize, backgroundColor: colors.ink, opacity: 0.25 },
  dotActive: { opacity: 1 }
});
