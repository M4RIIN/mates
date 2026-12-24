import { StyleSheet, View } from "react-native";
import type { EstablishmentEventDto } from "@mates/shared";
import { Tap } from "@/presentation/ui/Tap";
import { Txt } from "@/presentation/ui/Txt";
import { colors, radii, spacing } from "@/shared/theme";
import { EventPhoto } from "./EventPhoto";

const photoSize = 56;

type EventCellProps = { event: EstablishmentEventDto; selected: boolean; onPress: () => void };

export function EventCell({ event, selected, onPress }: EventCellProps) {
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
          <EventPhoto url={event.establishment.photoUrl} name={event.establishment.name} size={photoSize} />
          <View style={styles.text}>
            <Txt variant="bodyStrong" numberOfLines={2} style={styles.title}>{event.title}</Txt>
            <Txt variant="caption" tone="soft" numberOfLines={3} style={styles.description}>{event.description}</Txt>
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
  text: { flex: 1, gap: 2 },
  title: { fontSize: 14, lineHeight: 17 },
  description: { fontSize: 12, lineHeight: 15 }
});
