import { router } from "expo-router";
import { StyleSheet, View } from "react-native";
import type { VenueEventDto } from "@mates/shared";
import { describeDistance, describePlacesLeft, isEventFull } from "@/domain/venue/venue-event";
import { Hairline } from "@/presentation/ui/Hairline";
import { Tap } from "@/presentation/ui/Tap";
import { Txt } from "@/presentation/ui/Txt";
import { formatTime } from "@/shared/date-format";
import { colors, layout, spacing } from "@/shared/theme";

export function VenueEventRow({ event }: { event: VenueEventDto }) {
  const distance = describeDistance(event.distanceKm);
  const places = describePlacesLeft(event);
  const window = `${formatTime(event.windowStart)} à ${formatTime(event.windowEnd)}`;
  const where = distance === null ? event.venue.name : `${event.venue.name} · ${distance}`;

  return (
    <View>
      <Tap
        accessibilityRole="button"
        accessibilityLabel={`${event.title}, ${where}, de ${window}, ${places}`}
        onPress={() => router.push({ pathname: "/venue/[id]", params: { id: event.id } })}
      >
        {(pressed) => (
          <View style={[styles.row, pressed && styles.pressed]}>
            <View style={styles.time}>
              <Txt variant="timeSmall">{formatTime(event.windowStart)}</Txt>
              <Txt variant="caption" tone="soft">{`→ ${formatTime(event.windowEnd)}`}</Txt>
            </View>
            <View style={styles.text}>
              <Txt variant="bodyStrong" numberOfLines={2}>{event.title}</Txt>
              <Txt variant="caption" tone="soft" numberOfLines={1}>{where}</Txt>
              <Txt variant="label" tone={isEventFull(event) ? "faint" : "ink"}>{places}</Txt>
            </View>
          </View>
        )}
      </Tap>
      <Hairline />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: layout.tap + 28, flexDirection: "row", alignItems: "center", gap: spacing.md, paddingVertical: spacing.sm },
  pressed: { backgroundColor: colors.line },
  time: { width: layout.gutter + 4, gap: 2 },
  text: { flex: 1, gap: 2 }
});
