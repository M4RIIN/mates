import { StyleSheet, View } from "react-native";
import { Txt } from "@/presentation/ui/Txt";
import { colors, layout } from "@/shared/theme";

export function BootScreen() {
  return (
    <View accessibilityLabel="Chargement de Mates" accessibilityLiveRegion="polite" style={styles.root}>
      <Txt variant="label" tone="soft">Mates</Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.paper, justifyContent: "flex-end", padding: layout.margin }
});
