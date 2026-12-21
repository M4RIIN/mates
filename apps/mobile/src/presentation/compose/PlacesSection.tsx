import { StyleSheet, View } from "react-native";
import { describePlaces } from "@/domain/venue/venue-event";
import { Button } from "@/presentation/ui/Button";
import { Txt } from "@/presentation/ui/Txt";
import { spacing } from "@/shared/theme";

type PlacesSectionProps = {
  places: number;
  max: number;
  holding: boolean;
  onChange: (places: number) => void;
};

export function PlacesSection({ places, max, holding, onChange }: PlacesSectionProps) {
  const adjustAction = (event: { nativeEvent: { actionName: string } }) => {
    if (event.nativeEvent.actionName === "increment") onChange(Math.min(max, places + 1));
    if (event.nativeEvent.actionName === "decrement") onChange(Math.max(1, places - 1));
  };

  return (
    <View style={styles.stack}>
      <View
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel="Nombre de personnes, toi compris"
        accessibilityValue={{ text: describePlaces(places) }}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={adjustAction}
      >
        <Txt variant="timeMedium">{String(places)}</Txt>
        <Txt variant="caption" tone="soft">{`${describePlaces(places)}, toi compris`}</Txt>
      </View>
      <View style={styles.steps}>
        <View style={styles.step}><Button label="− 1" variant="outline" compact disabled={places <= 1} onPress={() => onChange(places - 1)} /></View>
        <View style={styles.step}><Button label="+ 1" variant="outline" compact disabled={places >= max} onPress={() => onChange(places + 1)} /></View>
      </View>
      <Txt variant="caption" tone="soft">
        {holding
          ? `Ces places sont bloquées pour ton groupe. Maximum ${max}. Tes invités ne peuvent pas dépasser ce nombre en répondant oui.`
          : `L’établissement est prévenu de la taille de ton groupe. Maximum ${max}.`}
      </Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: spacing.md },
  steps: { flexDirection: "row", gap: spacing.sm },
  step: { flex: 1 }
});
