import { Keyboard, StyleSheet, View } from "react-native";
import type { Place } from "@/domain/place/place";
import { useCurrentPosition } from "@/presentation/hooks/useCurrentPosition";
import { useFeaturedPlaces } from "@/presentation/hooks/useFeaturedPlaces";
import { usePlaceSearch } from "@/presentation/hooks/usePlaceSearch";
import { Button } from "@/presentation/ui/Button";
import { Field } from "@/presentation/ui/Field";
import { Hairline } from "@/presentation/ui/Hairline";
import { Tap } from "@/presentation/ui/Tap";
import { Txt } from "@/presentation/ui/Txt";
import { colors, spacing } from "@/shared/theme";

const minSearchLength = 3;
const maxPlaceNameLength = 160;

type PlaceSectionProps = {
  query: string;
  selected: Place | null;
  onQueryChange: (value: string) => void;
  onSelect: (place: Place) => void;
  onClear: () => void;
};

export function PlaceSection({ query, selected, onQueryChange, onSelect, onClear }: PlaceSectionProps) {
  const position = useCurrentPosition();
  const typed = query.trim();
  const searching = selected === null && typed.length >= minSearchLength;
  const search = usePlaceSearch(query, position.data ?? null);
  const featured = useFeaturedPlaces(position.data ?? null, selected === null && typed.length === 0);
  const suggestions = searching ? (search.data ?? []).slice(0, 5) : selected === null && typed.length === 0 && !featured.isError ? (featured.data ?? []).slice(0, 4) : [];

  function choose(place: Place) {
    Keyboard.dismiss();
    onSelect(place);
  }

  if (selected !== null) {
    return (
      <View style={styles.stack}>
        <Txt variant="title">{selected.name}</Txt>
        {selected.address ? <Txt variant="caption" tone="soft">{selected.address}</Txt> : null}
        <Button label="Changer de lieu" variant="link" onPress={onClear} />
      </View>
    );
  }

  return (
    <View style={styles.stack}>
      <Field
        label="Où ?"
        value={query}
        onChangeText={onQueryChange}
        maxLength={maxPlaceNameLength}
        placeholder="Un bar, un parc, chez moi…"
        autoCorrect={false}
        returnKeyType="search"
      />
      {typed.length === 0 && suggestions.length > 0 ? <Txt variant="label" tone="soft">Près de toi</Txt> : null}
      {searching && search.isLoading ? <Txt variant="caption" tone="soft" accessibilityLiveRegion="polite">Recherche en cours…</Txt> : null}
      {searching && search.isError ? <Txt variant="caption" accessibilityRole="alert">! La recherche a échoué. Tu peux garder ce nom tel quel.</Txt> : null}
      {suggestions.length > 0 ? (
        <View>
          <Hairline strong />
          {suggestions.map((place) => (
            <View key={`${place.id}-${place.name}`}>
              <Tap accessibilityRole="button" accessibilityLabel={`${place.name}${place.address ? `, ${place.address}` : ""}`} onPress={() => choose(place)}>
                {(pressed) => (
                  <View style={[styles.suggestion, pressed && styles.pressed]}>
                    <Txt variant="bodyStrong" numberOfLines={1}>{place.name}</Txt>
                    {place.address ? <Txt variant="caption" tone="soft" numberOfLines={1}>{place.address}</Txt> : null}
                  </View>
                )}
              </Tap>
              <Hairline />
            </View>
          ))}
        </View>
      ) : null}
      {searching && !search.isLoading && suggestions.length === 0 && !search.isError ? <Txt variant="caption" tone="soft">Aucun résultat. Ce nom sera envoyé tel quel, sans adresse.</Txt> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: spacing.md },
  suggestion: { minHeight: 56, justifyContent: "center", gap: 2 },
  pressed: { backgroundColor: colors.line }
});
