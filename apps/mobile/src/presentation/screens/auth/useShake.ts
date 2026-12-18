import { useAnimatedStyle, useSharedValue, withSequence, withSpring, withTiming } from "react-native-reanimated";
import { haptics } from "@/shared/haptics";
import { springs } from "@/shared/theme";

const AMPLITUDE = 10;
const STEP_MS = 55;

export function useShake() {
  const offset = useSharedValue(0);
  const style = useAnimatedStyle(() => ({ transform: [{ translateX: offset.value }] }));

  function shake() {
    haptics.error();
    offset.value = withSequence(
      withTiming(-AMPLITUDE, { duration: STEP_MS }),
      withTiming(AMPLITUDE, { duration: STEP_MS * 2 }),
      withTiming(-AMPLITUDE / 2, { duration: STEP_MS * 2 }),
      withSpring(0, springs.snappy)
    );
  }

  return { style, shake };
}
