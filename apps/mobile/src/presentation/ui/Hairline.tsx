import { View, type StyleProp, type ViewStyle } from "react-native";
import { colors } from "@/shared/theme";

type HairlineProps = { strong?: boolean; style?: StyleProp<ViewStyle> };

export function Hairline({ strong = false, style }: HairlineProps) {
  return <View accessibilityElementsHidden importantForAccessibility="no" style={[{ height: strong ? 2 : 1, backgroundColor: strong ? colors.ink : colors.line }, style]} />;
}
