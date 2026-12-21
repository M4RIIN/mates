import { StyleSheet, View } from "react-native";
import { Check } from "lucide-react-native";
import { Tap } from "@/presentation/ui/Tap";
import { Txt } from "@/presentation/ui/Txt";
import { colors, spacing } from "@/shared/theme";

type PublicSectionProps = {
  open: boolean;
  placeLocated: boolean;
  onToggle: () => void;
};

export function PublicSection({ open, placeLocated, onToggle }: PublicSectionProps) {
  return (
    <View style={styles.stack}>
      <Tap
        accessibilityRole="checkbox"
        accessibilityLabel="Ouvrir à d’autres Mates"
        accessibilityState={{ checked: open, disabled: !placeLocated }}
        disabled={!placeLocated}
        haptic="selection"
        onPress={onToggle}
      >
        {() => (
          <View style={[styles.row, !placeLocated && styles.inactive]}>
            <Txt variant="bodyStrong" style={styles.title}>Ouvrir à d’autres Mates</Txt>
            <View style={[styles.box, open && styles.boxOn]}>{open ? <Check size={16} color={colors.onInk} strokeWidth={3.4} /> : null}</View>
          </View>
        )}
      </Tap>
      <Txt variant="caption" tone="soft">
        {placeLocated
          ? "Les Mates près de ce lieu voient le lieu, l’heure et ton pseudo, et peuvent dire qu’ils veulent y aller."
          : "Choisis un lieu dans la liste pour pouvoir l’ouvrir à d’autres Mates."}
      </Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: spacing.sm },
  row: { minHeight: 52, flexDirection: "row", alignItems: "center", gap: spacing.md },
  inactive: { opacity: 0.38 },
  title: { flex: 1 },
  box: { width: 26, height: 26, borderWidth: 2, borderColor: colors.ink, alignItems: "center", justifyContent: "center" },
  boxOn: { backgroundColor: colors.ink }
});
