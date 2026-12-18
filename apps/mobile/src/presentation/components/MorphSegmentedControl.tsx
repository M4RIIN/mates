import { useState } from "react";
import { StyleSheet, Text, View, type LayoutChangeEvent } from "react-native";
import Animated, { interpolate, useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";
import { GlassSurface } from "@/presentation/components/GlassSurface";
import { PressableScale } from "@/presentation/components/PressableScale";
import { haptics } from "@/shared/haptics";
import { colors, radii, springs } from "@/shared/theme";

type SegmentOption<Value extends string> = {
  value: Value;
  label: string;
};

type MorphSegmentedControlProps<Value extends string> = {
  options: readonly SegmentOption<Value>[];
  value: Value;
  onChange: (value: Value) => void;
};

const inset = 4;

export function MorphSegmentedControl<Value extends string>({ options, value, onChange }: MorphSegmentedControlProps<Value>) {
  const [trackWidth, setTrackWidth] = useState(0);
  const position = useSharedValue(Math.max(0, options.findIndex((option) => option.value === value)));
  const stretch = useSharedValue(0);
  const segmentWidth = trackWidth > 0 ? (trackWidth - inset * 2) / options.length : 0;

  const pillStyle = useAnimatedStyle(() => ({
    width: segmentWidth,
    transform: [
      { translateX: position.value * segmentWidth },
      { scaleX: interpolate(stretch.value, [0, 1], [1, 1.14]) },
      { scaleY: interpolate(stretch.value, [0, 1], [1, 0.9]) }
    ]
  }));

  function select(next: Value, index: number) {
    if (next === value) {
      return;
    }
    haptics.selection();
    stretch.value = withSpring(1, springs.press, () => {
      stretch.value = withSpring(0, springs.morph);
    });
    position.value = withSpring(index, springs.morph);
    onChange(next);
  }

  function measure(event: LayoutChangeEvent) {
    setTrackWidth(event.nativeEvent.layout.width);
  }

  return (
    <GlassSurface radius={radii.pill} style={styles.track}>
      <View onLayout={measure} style={styles.inner} accessibilityRole="tablist">
        {segmentWidth > 0 ? <Animated.View style={[styles.pill, pillStyle]} pointerEvents="none" /> : null}
        {options.map((option, index) => {
          const selected = option.value === value;
          return (
            <PressableScale
              key={option.value}
              accessibilityRole="tab"
              accessibilityState={{ selected }}
              haptic="none"
              pressedScale={0.94}
              onPress={() => select(option.value, index)}
              containerStyle={styles.segment}
              style={styles.segmentLabelBox}
            >
              <Text style={[styles.label, selected ? styles.labelSelected : null]}>{option.label}</Text>
            </PressableScale>
          );
        })}
      </View>
    </GlassSurface>
  );
}

const styles = StyleSheet.create({
  track: {
    minHeight: 52
  },
  inner: {
    flexDirection: "row",
    padding: inset,
    position: "relative"
  },
  pill: {
    position: "absolute",
    top: inset,
    bottom: inset,
    left: inset,
    borderRadius: radii.pill,
    backgroundColor: colors.primary,
    shadowColor: colors.primary,
    shadowOpacity: 0.6,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 4 }
  },
  segment: {
    flex: 1
  },
  segmentLabelBox: {
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center"
  },
  label: {
    color: colors.muted,
    fontWeight: "700",
    fontSize: 15
  },
  labelSelected: {
    color: colors.onAccent
  }
});
