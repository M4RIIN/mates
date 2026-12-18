import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import Animated, { FadeIn, LinearTransition } from "react-native-reanimated";
import type { Place } from "@/domain/place/place";
import { InlineNotice } from "@/presentation/components/InlineNotice";
import { PlaceResultRow } from "@/presentation/components/PlaceResultRow";
import { colors, spacing } from "@/shared/theme";

type PlaceSuggestionsProps = {
  featured: Place[];
  results: Place[];
  loading: boolean;
  failed: boolean;
  onSelect: (place: Place) => void;
};

export function PlaceSuggestions({ featured, results, loading, failed, onSelect }: PlaceSuggestionsProps) {
  return (
    <Animated.View layout={LinearTransition.springify()} style={styles.column}>
      {featured.length > 0 ? (
        <View style={styles.column}>
          <Text accessibilityRole="header" style={styles.header}>Mis en avant près de toi</Text>
          {featured.map((place, index) => <PlaceResultRow key={place.id} index={index} title={place.name} subtitle={place.address ?? "Lieu"} onPress={() => onSelect(place)} />)}
        </View>
      ) : null}
      {loading ? <Animated.View entering={FadeIn}><ActivityIndicator accessibilityLabel="Recherche de lieux" color={colors.primary} /></Animated.View> : null}
      {failed ? <InlineNotice text="La recherche de lieux est indisponible. Tu peux saisir le nom et l’adresse toi-même." /> : null}
      {results.map((place, index) => <PlaceResultRow key={place.id} index={index} title={place.name} subtitle={place.address ?? "Lieu"} onPress={() => onSelect(place)} />)}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  column: { gap: spacing.xs },
  header: { color: colors.muted, fontSize: 13, lineHeight: 16, fontWeight: "700", letterSpacing: 0.4, textTransform: "uppercase" }
});
