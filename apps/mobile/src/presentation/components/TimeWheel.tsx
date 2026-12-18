import { useEffect, useRef } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedRef,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  type SharedValue
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { PressableScale } from "@/presentation/components/PressableScale";
import { haptics } from "@/shared/haptics";
import { colors, spacing } from "@/shared/theme";

export const wheelItemHeight = 48;
const visibleItems = 5;
export const wheelHeight = wheelItemHeight * visibleItems;
const edgePadding = (wheelHeight - wheelItemHeight) / 2;

type TimeWheelProps = {
  label: string;
  count: number;
  value: string;
  onChange: (value: string) => void;
};

function formatOption(index: number) {
  return String(index).padStart(2, "0");
}

export function TimeWheel({ label, count, value, onChange }: TimeWheelProps) {
  const scrollRef = useAnimatedRef<Animated.ScrollView>();
  const scrollY = useSharedValue(Number(value) * wheelItemHeight);
  const lastIndex = useSharedValue(Number(value));
  const settledValue = useRef(value);
  const isPositioned = useRef(false);

  function handleIndex(index: number) {
    const next = formatOption(index);
    if (next === settledValue.current) {
      return;
    }
    settledValue.current = next;
    haptics.selection();
    onChange(next);
  }

  const onScroll = useAnimatedScrollHandler((event) => {
    scrollY.value = event.contentOffset.y;
    const index = Math.max(0, Math.min(count - 1, Math.round(event.contentOffset.y / wheelItemHeight)));
    if (index !== lastIndex.value) {
      lastIndex.value = index;
      scheduleOnRN(handleIndex, index);
    }
  });

  function scrollToIndex(index: number, animated: boolean) {
    scrollRef.current?.scrollTo({ y: index * wheelItemHeight, animated });
  }

  useEffect(() => {
    if (value !== settledValue.current) {
      settledValue.current = value;
      scrollToIndex(Number(value), true);
    }
  }, [value]);

  return (
    <View style={styles.column}>
      <Text style={styles.label}>{label}</Text>
      <Animated.ScrollView
        ref={scrollRef}
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={label}
        accessibilityValue={{ text: value }}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={(event) => {
          const step = event.nativeEvent.actionName === "increment" ? 1 : -1;
          scrollToIndex(Math.max(0, Math.min(count - 1, Number(settledValue.current) + step)), true);
        }}
        decelerationRate="fast"
        scrollEventThrottle={16}
        snapToInterval={wheelItemHeight}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingVertical: edgePadding }}
        onContentSizeChange={() => {
          if (!isPositioned.current) {
            isPositioned.current = true;
            scrollToIndex(Number(value), false);
          }
        }}
        onScroll={onScroll}
        style={styles.wheel}
      >
        {Array.from({ length: count }, (_, index) => (
          <WheelItem key={index} index={index} text={formatOption(index)} scrollY={scrollY} onPress={() => scrollToIndex(index, true)} />
        ))}
      </Animated.ScrollView>
    </View>
  );
}

type WheelItemProps = {
  index: number;
  text: string;
  scrollY: SharedValue<number>;
  onPress: () => void;
};

function WheelItem({ index, text, scrollY, onPress }: WheelItemProps) {
  const animatedStyle = useAnimatedStyle(() => {
    const distance = Math.abs(scrollY.value - index * wheelItemHeight) / wheelItemHeight;
    return {
      opacity: interpolate(distance, [0, 1, 2.5], [1, 0.5, 0.15], Extrapolation.CLAMP),
      transform: [{ scale: interpolate(distance, [0, 2], [1.12, 0.8], Extrapolation.CLAMP) }]
    };
  });

  return (
    <PressableScale accessible={false} haptic="none" pressedScale={0.9} onPress={onPress} style={styles.item}>
      <Animated.Text style={[styles.value, animatedStyle]}>{text}</Animated.Text>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  column: { flex: 1, gap: spacing.xs },
  label: { color: colors.muted, fontSize: 13, lineHeight: 16, fontWeight: "700", letterSpacing: 0.4, textTransform: "uppercase", textAlign: "center" },
  wheel: { height: wheelHeight },
  item: { height: wheelItemHeight, alignItems: "center", justifyContent: "center" },
  value: { color: colors.text, fontSize: 30, fontWeight: "700", fontVariant: ["tabular-nums"] }
});
