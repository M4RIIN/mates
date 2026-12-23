import { useEffect } from "react";
import { StyleSheet, useWindowDimensions, View } from "react-native";
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
  type SharedValue
} from "react-native-reanimated";
import { snow } from "@/shared/theme";

const LOOP_DURATION_MS = 60_000;
const FLAKE_COUNT = 32;

interface Flake {
  column: number;
  size: number;
  phase: number;
  fallCycles: number;
  swayCycles: number;
  swayAmplitude: number;
}

function createFlakes(): Flake[] {
  return Array.from({ length: FLAKE_COUNT }, (_, index) => {
    const spread = (index * 0.618033988749895) % 1;
    const jitter = ((index * 7919) % 97) / 97;
    return {
      column: spread,
      size: 3 + Math.round(jitter * 4),
      phase: jitter,
      fallCycles: 6 + (index % 7),
      swayCycles: 3 + (index % 4),
      swayAmplitude: 6 + (index % 5) * 3
    };
  });
}

const flakes = createFlakes();

export function SnowOverlay() {
  const reducedMotion = useReducedMotion();
  const clock = useLoopingClock();
  const { width, height } = useWindowDimensions();

  if (reducedMotion) return null;

  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={StyleSheet.absoluteFill}
    >
      {flakes.map((flake, index) => (
        <Snowflake key={index} flake={flake} clock={clock} width={width} height={height} />
      ))}
    </View>
  );
}

function useLoopingClock(): SharedValue<number> {
  const clock = useSharedValue(0);

  useEffect(() => {
    clock.value = withRepeat(withTiming(1, { duration: LOOP_DURATION_MS, easing: Easing.linear }), -1, false);
    return () => cancelAnimation(clock);
  }, [clock]);

  return clock;
}

interface SnowflakeProps {
  flake: Flake;
  clock: SharedValue<number>;
  width: number;
  height: number;
}

function Snowflake({ flake, clock, width, height }: SnowflakeProps) {
  const travel = height + flake.size * 2;

  const animatedStyle = useAnimatedStyle(() => {
    const fallProgress = (flake.phase + clock.value * flake.fallCycles) % 1;
    const sway = Math.sin((flake.phase + clock.value * flake.swayCycles) * 2 * Math.PI) * flake.swayAmplitude;
    return {
      transform: [{ translateX: sway }, { translateY: fallProgress * travel - flake.size }]
    };
  });

  const staticStyle = {
    left: flake.column * width,
    width: flake.size,
    height: flake.size,
    borderRadius: flake.size / 2
  };

  return <Animated.View style={[styles.flake, staticStyle, animatedStyle]} />;
}

const styles = StyleSheet.create({
  flake: {
    position: "absolute",
    top: 0,
    backgroundColor: snow.fill,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: snow.edge
  }
});
