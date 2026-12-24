import { StyleSheet, View } from "react-native";
import type { EstablishmentEventDto } from "@mates/shared";
import { describeSlot } from "@/domain/event/event-slot";
import { Txt } from "@/presentation/ui/Txt";
import { spacing } from "@/shared/theme";

export function EventSummary({ event, now }: { event: EstablishmentEventDto; now: Date }) {
  const { establishment } = event;

  return (
    <View style={styles.stack}>
      <Txt variant="label" tone="soft">Événement</Txt>
      <Txt variant="title">{event.title}</Txt>
      <Txt variant="bodyStrong">{establishment.name}</Txt>
      {establishment.address !== null ? <Txt variant="caption" tone="soft">{establishment.address}</Txt> : null}
      <Txt variant="caption" tone="soft">{describeSlot(event, now)}</Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: spacing.xs }
});
