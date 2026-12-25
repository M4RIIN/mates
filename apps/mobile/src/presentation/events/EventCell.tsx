import { StyleSheet, View } from "react-native";
import type { EstablishmentEventDto } from "@mates/shared";
import { formatDistanceTag } from "@/domain/event/event-slot";
import { Tap } from "@/presentation/ui/Tap";
import { Txt } from "@/presentation/ui/Txt";
import { colors, radii, spacing } from "@/shared/theme";
import { EventPhoto } from "./EventPhoto";

const photoSize = 56;

type EventCellProps = { event: EstablishmentEventDto; selected: boolean; onPress: () => void; rangeTag: string | null };

export function EventCell({ event, selected, onPress, rangeTag }: EventCellProps) {
  const distanceTag = formatDistanceTag(event.distanceKm);

  return (
    <Tap
      accessibilityRole="button"
      accessibilityLabel={`${event.title}, ${event.establishment.name}`}
      accessibilityState={{ selected }}
      haptic="selection"
      onPress={onPress}
      style={styles.slot}
    >
      {(pressed) => (
        <View style={[styles.cell, selected && styles.selected, pressed && styles.pressed]}>
          <View style={styles.visual}>
            <EventPhoto url={event.photoUrl} name={event.establishment.name} size={photoSize} />
            {distanceTag !== null ? (
              <View style={styles.distanceTag} accessible accessibilityLabel={`À ${distanceTag}`}>
                <Txt variant="label" tone="inverse" numberOfLines={1} style={styles.distanceText}>{distanceTag}</Txt>
              </View>
            ) : null}
          </View>
          <View style={styles.text}>
            {rangeTag !== null ? (
              <View style={styles.rangeTag}>
                <Txt variant="label" numberOfLines={1} style={styles.rangeText}>{rangeTag}</Txt>
              </View>
            ) : null}
            <Txt variant="bodyStrong" style={styles.title}>{event.title}</Txt>
            <Txt variant="caption" tone="soft" style={styles.description}>{event.description}</Txt>
          </View>
        </View>
      )}
    </Tap>
  );
}

const styles = StyleSheet.create({
  slot: { flex: 1 },
  cell: { flex: 1, flexDirection: "row", alignItems: "flex-start", gap: spacing.sm, padding: spacing.sm, borderWidth: 2, borderColor: colors.line, borderRadius: radii.control, backgroundColor: colors.paperRaised },
  selected: { borderColor: colors.ink },
  pressed: { backgroundColor: colors.line },
  visual: { minWidth: photoSize, alignItems: "flex-start", gap: spacing.xs },
  distanceTag: { minWidth: photoSize, paddingVertical: 2, paddingHorizontal: spacing.xs, alignItems: "center", backgroundColor: colors.ink, borderRadius: radii.control },
  distanceText: { fontSize: 11, lineHeight: 14, letterSpacing: 0.3 },
  text: { flex: 1, gap: 2, alignItems: "flex-start" },
  rangeTag: { paddingVertical: 2, paddingHorizontal: spacing.xs, borderWidth: 1.5, borderColor: colors.ink, borderRadius: radii.control },
  rangeText: { fontSize: 11, lineHeight: 14 },
  title: { fontSize: 14, lineHeight: 17 },
  description: { fontSize: 12, lineHeight: 15 }
});
