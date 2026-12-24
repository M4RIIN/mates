import { StyleSheet, View } from "react-native";
import { Selector } from "@/presentation/ui/Selector";

export type HomeMode = "plans" | "events";

const options = [
  { value: "plans", label: "Mes plans" },
  { value: "events", label: "Événements" }
] as const;

const toggleWidth = 300;

export function HomeToggle({ mode, onChange }: { mode: HomeMode; onChange: (mode: HomeMode) => void }) {
  return (
    <View style={styles.frame}>
      <Selector accessibilityLabel="Affichage de l’accueil" options={options} value={mode} onChange={onChange} />
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { width: "100%", maxWidth: toggleWidth }
});
