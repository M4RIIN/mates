import { useEffect, useState } from "react";
import { StyleSheet, View, type LayoutChangeEvent } from "react-native";
import Animated, { Easing, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from "react-native-reanimated";
import { colors, radii } from "@/shared/theme";

const TRAVEL_MS = 1100;
const SEGMENT_RATIO = 0.35;
const RESTING_OFFSET_RATIO = (1 - SEGMENT_RATIO) / 2;

export function ThinProgress({ active }: { active: boolean }) {
  const [trackWidth, setTrackWidth] = useState(0);
  const travel = useSharedValue(0);

  useEffect(() => {
    travel.value = 0;
    if (active) {
      travel.value = withRepeat(withTiming(1, { duration: TRAVEL_MS, easing: Easing.inOut(Easing.quad) }), -1, false);
    }
  }, [active, travel]);

  const segmentWidth = trackWidth * SEGMENT_RATIO;
  const segmentStyle = useAnimatedStyle(() => ({
    width: segmentWidth,
    opacity: active ? 1 : 0.4,
    transform: [
      { translateX: active ? -segmentWidth + travel.value * (trackWidth + segmentWidth) : trackWidth * RESTING_OFFSET_RATIO }
    ]
  }));

  function measure(event: LayoutChangeEvent) {
    setTrackWidth(event.nativeEvent.layout.width);
  }

  return (
    <View onLayout={measure} style={styles.track} accessibilityRole="progressbar" accessibilityState={{ busy: active }}>
      <Animated.View style={[styles.segment, segmentStyle]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    width: "56%",
    height: 3,
    borderRadius: radii.pill,
    overflow: "hidden",
    backgroundColor: colors.hairline
  },
  segment: { height: 3, borderRadius: radii.pill, backgroundColor: colors.primary }
});
