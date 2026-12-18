import { useState, type ReactNode } from "react";
import { Pressable, type PressableProps, type StyleProp, type ViewStyle } from "react-native";
import { haptics } from "@/shared/haptics";

type TapProps = Omit<PressableProps, "style" | "children"> & {
  children: (pressed: boolean) => ReactNode;
  style?: StyleProp<ViewStyle>;
  haptic?: "tap" | "selection" | "press" | "none";
};

export function Tap({ children, style, haptic = "tap", onPress, onPressIn, onPressOut, disabled, ...rest }: TapProps) {
  const [pressed, setPressed] = useState(false);

  return (
    <Pressable
      {...rest}
      disabled={disabled}
      hitSlop={6}
      onPressIn={(event) => { setPressed(true); onPressIn?.(event); }}
      onPressOut={(event) => { setPressed(false); onPressOut?.(event); }}
      onPress={(event) => { if (haptic !== "none") haptics[haptic](); onPress?.(event); }}
      style={style}
    >
      {children(pressed && disabled !== true)}
    </Pressable>
  );
}
