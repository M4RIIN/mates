import { Keyboard, StyleSheet, Text, View } from "react-native";
import Animated, { FadeIn, FadeOut, LinearTransition } from "react-native-reanimated";
import { MapPin, MapPinPlus, Pencil } from "lucide-react-native";
import type { Place } from "@/domain/place/place";
import { GlassSurface } from "@/presentation/components/GlassSurface";
import { InlineNotice } from "@/presentation/components/InlineNotice";
import { PressableScale } from "@/presentation/components/PressableScale";
import { TextField } from "@/presentation/components/TextField";
import { colors, radii, spacing } from "@/shared/theme";

type PlaceSearchFieldProps = {
  selectedPlace: Place | null;
  query: string;
  address: string;
  addressEditing: boolean;
  placeError: string | null;
  addressError: string | null;
  coordinatesOutdated: boolean;
  onQueryChange: (value: string) => void;
  onClearPlace: () => void;
  onAddressChange: (value: string) => void;
  onToggleAddressEditing: () => void;
  onInteract: () => void;
};

export function PlaceSearchField(props: PlaceSearchFieldProps) {
  const { selectedPlace, query, address, addressEditing, placeError, addressError, coordinatesOutdated } = props;
  const addressActionLabel = addressEditing ? "Terminer" : address ? "Modifier l’adresse" : "Ajouter une adresse";
  const addressActionA11y = addressEditing ? "Terminer la modification de l’adresse" : addressActionLabel;

  return (
    <Animated.View layout={LinearTransition.springify()} style={styles.column}>
      {selectedPlace === null ? (
        <TextField
          compact
          label="Lieu"
          value={query}
          onChangeText={props.onQueryChange}
          placeholder="bar, restaurant, adresse..."
          accessibilityLabel="Lieu de la sortie"
          onFocus={props.onInteract}
        />
      ) : (
        <Animated.View entering={FadeIn} style={styles.summary}>
          <View style={styles.pin}>
            <MapPin size={20} color={colors.primary} strokeWidth={2.4} />
          </View>
          <View style={styles.summaryTexts}>
            <Text numberOfLines={2} style={styles.placeName}>{selectedPlace.name}</Text>
            {!addressEditing ? <Text style={styles.address}>{address || "Adresse non renseignée"}</Text> : null}
          </View>
          <PillAction icon={Pencil} label="Modifier" accessibilityLabel="Modifier le lieu" onPress={props.onClearPlace} />
        </Animated.View>
      )}
      {placeError !== null ? <Animated.Text entering={FadeIn} exiting={FadeOut} style={styles.hint}>{placeError}</Animated.Text> : null}
      {addressEditing ? (
        <Animated.View entering={FadeIn} exiting={FadeOut}>
          <TextField compact label="Adresse (optionnelle)" accessibilityLabel="Adresse de la sortie" value={address} onFocus={props.onInteract} onChangeText={props.onAddressChange} placeholder="Numéro, rue, ville" />
        </Animated.View>
      ) : null}
      {selectedPlace === null && !addressEditing && address ? <Text style={styles.hint}>{address}</Text> : null}
      <View style={styles.actionRow}>
        <PillAction icon={MapPinPlus} label={addressActionLabel} accessibilityLabel={addressActionA11y} onPress={() => { Keyboard.dismiss(); props.onToggleAddressEditing(); }} />
      </View>
      {addressError !== null ? <InlineNotice tone="error" text={addressError} /> : null}
      {coordinatesOutdated ? <InlineNotice text="Adresse modifiée : l’ancienne position sur la carte ne sera pas envoyée." /> : null}
    </Animated.View>
  );
}

type PillActionProps = {
  icon: typeof Pencil;
  label: string;
  accessibilityLabel: string;
  onPress: () => void;
};

function PillAction({ icon: Icon, label, accessibilityLabel, onPress }: PillActionProps) {
  return (
    <PressableScale accessibilityRole="button" accessibilityLabel={accessibilityLabel} haptic="tap" pressedScale={0.93} onPress={onPress}>
      <GlassSurface radius={radii.pill} interactive style={styles.pill}>
        <Icon size={16} color={colors.text} strokeWidth={2.4} />
        <Text style={styles.pillText}>{label}</Text>
      </GlassSurface>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  column: { gap: spacing.sm },
  summary: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  pin: { width: 44, height: 44, borderRadius: radii.pill, backgroundColor: colors.accentSoft, alignItems: "center", justifyContent: "center" },
  summaryTexts: { flex: 1, minWidth: 0, gap: 2 },
  placeName: { color: colors.text, fontSize: 20, lineHeight: 25, fontWeight: "800", letterSpacing: -0.4 },
  address: { color: colors.muted, fontSize: 14, lineHeight: 19, fontWeight: "500" },
  hint: { color: colors.muted, fontSize: 14, lineHeight: 19, fontWeight: "500" },
  actionRow: { flexDirection: "row" },
  pill: { minHeight: 44, flexDirection: "row", alignItems: "center", gap: spacing.xs, paddingHorizontal: spacing.md },
  pillText: { color: colors.text, fontSize: 14, fontWeight: "700" }
});
