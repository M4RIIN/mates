import { useEffect, useState } from "react";
import { StyleSheet, View, type LayoutChangeEvent } from "react-native";
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring } from "react-native-reanimated";
import { Tap } from "@/presentation/ui/Tap";
import { Txt } from "@/presentation/ui/Txt";
import { colors, layout, motion, radii } from "@/shared/theme";

type SelectorOption<Value extends string | number> = { value: Value; label: string; accessibilityLabel?: string };

type SelectorProps<Value extends string | number> = {
  options: readonly SelectorOption<Value>[];
  value: Value | null;
  onChange: (value: Value) => void;
  disabled?: boolean;
  accessibilityLabel: string;
};

export function Selector<Value extends string | number>({ options, value, onChange, disabled = false, accessibilityLabel }: SelectorProps<Value>) {
  const reduceMotion = useReducedMotion();
  const [width, setWidth] = useState(0);
  const index = options.findIndex((option) => option.value === value);
  const position = useSharedValue(Math.max(index, 0));
  const cell = width / options.length;

  useEffect(() => {
    if (index < 0) return;
    position.value = reduceMotion ? index : withSpring(index, motion.spring);
  }, [index, position, reduceMotion]);

  const blockStyle = useAnimatedStyle(() => ({ width: cell, opacity: index < 0 ? 0 : 1, transform: [{ translateX: position.value * cell }] }));

  function measure(event: LayoutChangeEvent) {
    setWidth(event.nativeEvent.layout.width);
  }

  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={accessibilityLabel} onLayout={measure} style={[styles.track, disabled && styles.disabled]}>
      {width > 0 ? <Animated.View pointerEvents="none" style={[styles.block, blockStyle]} /> : null}
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Tap
            key={String(option.value)}
            accessibilityRole="radio"
            accessibilityLabel={option.accessibilityLabel ?? option.label}
            accessibilityState={{ selected, disabled }}
            disabled={disabled}
            haptic="selection"
            onPress={() => onChange(option.value)}
            style={styles.cell}
          >
            {() => <Txt variant="bodyStrong" tone={selected ? "inverse" : "ink"} style={styles.label} numberOfLines={1}>{option.label}</Txt>}
          </Tap>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: { flexDirection: "row", minHeight: layout.control, borderWidth: 2, borderColor: colors.ink, borderRadius: radii.control, overflow: "hidden" },
  block: { position: "absolute", top: 0, bottom: 0, left: 0, backgroundColor: colors.ink },
  cell: { flex: 1, minHeight: layout.control - 4, alignItems: "center", justifyContent: "center" },
  label: { textAlign: "center" },
  disabled: { opacity: 0.38 }
});
