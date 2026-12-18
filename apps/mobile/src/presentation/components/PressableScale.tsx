import type { ReactNode } from "react";
import { Pressable, type PressableProps, type StyleProp, type ViewStyle } from "react-native";
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring } from "react-native-reanimated";
import { haptics } from "@/shared/haptics";
import { springs } from "@/shared/theme";

type PressableScaleProps = Omit<PressableProps, "style" | "children"> & {
  children: ReactNode;
  pressedScale?: number;
  haptic?: "tap" | "press" | "selection" | "none";
  style?: StyleProp<ViewStyle>;
  containerStyle?: StyleProp<ViewStyle>;
};

export function PressableScale({
  children,
  pressedScale = 0.96,
  haptic = "tap",
  style,
  containerStyle,
  onPress,
  onPressIn,
  onPressOut,
  disabled,
  ...rest
}: PressableScaleProps) {
  const scale = useSharedValue(1);
  const reduceMotion = useReducedMotion();
  const restingScale = reduceMotion ? 1 : pressedScale;
  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <Pressable
      {...rest}
      disabled={disabled}
      onPressIn={(event) => {
        scale.value = withSpring(restingScale, springs.press);
        onPressIn?.(event);
      }}
      onPressOut={(event) => {
        scale.value = withSpring(1, springs.snappy);
        onPressOut?.(event);
      }}
      onPress={(event) => {
        if (haptic !== "none") {
          haptics[haptic]();
        }
        onPress?.(event);
      }}
      style={containerStyle}
    >
      <Animated.View style={[animatedStyle, style]}>{children}</Animated.View>
    </Pressable>
  );
}
