import { StyleSheet, View } from "react-native";
import { Button } from "@/presentation/ui/Button";
import { Notice } from "@/presentation/ui/Notice";
import { Txt } from "@/presentation/ui/Txt";
import { spacing } from "@/shared/theme";
import type { PublishPhase } from "./usePublishPlan";

type PublishFooterProps = {
  phase: PublishPhase;
  error: string | null;
  missing: string | null;
  summary: string;
  confirmation: string;
  onAsk: () => void;
  onCancel: () => void;
  onSend: () => void;
};

export function PublishFooter({ phase, error, missing, summary, confirmation, onAsk, onCancel, onSend }: PublishFooterProps) {
  if (phase === "idle") {
    return (
      <View style={styles.footer}>
        <Txt variant="caption" tone={missing === null ? "soft" : "ink"} accessibilityLiveRegion="polite">{missing ?? summary}</Txt>
        <Button label="Envoyer" disabled={missing !== null} onPress={onAsk} />
      </View>
    );
  }

  return (
    <View style={styles.footer}>
      <Txt variant="bodyStrong" accessibilityLiveRegion="polite">{confirmation}</Txt>
      {error !== null ? <Notice text={`Envoi non confirmé : ${error}`} /> : null}
      <View style={styles.pair}>
        <View style={styles.half}><Button label="Modifier" variant="outline" disabled={phase === "sending"} onPress={onCancel} /></View>
        <View style={styles.half}><Button label={error === null ? "Envoyer" : "Réessayer"} loading={phase === "sending"} onPress={onSend} /></View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  footer: { gap: spacing.sm },
  pair: { flexDirection: "row", gap: spacing.md },
  half: { flex: 1 }
});
