import { StyleSheet, View } from "react-native";
import { Txt } from "@/presentation/ui/Txt";
import { colors, radii } from "@/shared/theme";

type InitialProps = { name: string; size?: number; filled?: boolean };

export function Initial({ name, size = 40, filled = false }: InitialProps) {
  const letter = name.trim().charAt(0).toUpperCase() || "?";
  return (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={[styles.box, { width: size, height: size }, filled && styles.filled]}>
      <Txt variant="title" tone={filled ? "inverse" : "ink"} style={{ fontSize: size * 0.5, lineHeight: size * 0.6 }}>{letter}</Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { borderWidth: 2, borderColor: colors.ink, borderRadius: radii.control, alignItems: "center", justifyContent: "center" },
  filled: { backgroundColor: colors.ink }
});
