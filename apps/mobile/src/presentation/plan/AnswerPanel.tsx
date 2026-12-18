import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { advanceRequestMaxLength, getInvitationEstimatedArrivalAt } from "@mates/shared";
import { Button } from "@/presentation/ui/Button";
import { Field } from "@/presentation/ui/Field";
import { Notice } from "@/presentation/ui/Notice";
import { Selector } from "@/presentation/ui/Selector";
import { Txt } from "@/presentation/ui/Txt";
import { formatTime } from "@/shared/date-format";
import { spacing } from "@/shared/theme";
import { useAnswerInvitation } from "./useAnswerInvitation";
import type { Plan } from "./planModel";

const delayOptions = [
  { value: 0, label: "0", accessibilityLabel: "À l’heure" },
  { value: 5, label: "5", accessibilityLabel: "5 minutes de retard" },
  { value: 10, label: "10", accessibilityLabel: "10 minutes de retard" },
  { value: 15, label: "15", accessibilityLabel: "15 minutes de retard" },
  { value: 30, label: "30", accessibilityLabel: "30 minutes de retard" },
  { value: 45, label: "45", accessibilityLabel: "45 minutes de retard" }
] as const;

type AnswerPanelProps = { plan: Plan; requestedFavour?: string | null };

export function AnswerPanel({ plan, requestedFavour = null }: AnswerPanelProps) {
  const { answer, pending, error, clearError } = useAnswerInvitation(plan.id);
  const [favour, setFavour] = useState(requestedFavour ?? "");
  const delay = plan.myDelayMinutes;
  const arrival = formatTime(getInvitationEstimatedArrivalAt(plan.scheduledAt, delay).toISOString());

  if (!plan.open) return null;

  const failure = error === null ? null : <Notice text={`Réponse non enregistrée : ${error}`} actionLabel="Fermer" onAction={clearError} />;

  if (plan.myStatus === "pending") {
    return (
      <View style={styles.stack}>
        <View style={styles.pair}>
          <View style={styles.half}><Button label="Je viens" loading={pending} onPress={() => { void answer({ status: "yes", delayMinutes: 0 }); }} /></View>
          <View style={styles.half}><Button label="Pas dispo" variant="outline" disabled={pending} onPress={() => { void answer({ status: "no" }); }} /></View>
        </View>
        {failure}
      </View>
    );
  }

  if (plan.myStatus === "no") {
    return (
      <View style={styles.stack}>
        <Button label="Finalement, je viens" variant="outline" loading={pending} onPress={() => { void answer({ status: "yes", delayMinutes: 0 }); }} />
        {failure}
      </View>
    );
  }

  if (plan.myStatus !== "yes") return null;

  return (
    <View style={styles.stack}>
      <Txt variant="label" tone="soft">Retard, en minutes</Txt>
      <Selector
        accessibilityLabel="Retard en minutes"
        options={delayOptions}
        value={delayOptions.some((option) => option.value === delay) ? delay : null}
        disabled={pending}
        onChange={(minutes) => { void answer({ status: "yes", delayMinutes: minutes, advanceRequest: minutes === 0 ? null : favour.trim() || null }); }}
      />
      <Txt variant="caption" tone="soft" accessibilityLiveRegion="polite">
        {delay === 0 ? `Arrivée prévue à ${arrival}, à l’heure.` : `Arrivée estimée ${arrival} (retard de ${delay} min). Déclaré par toi, pas mesuré.`}
      </Txt>
      {delay > 0 ? (
        <View style={styles.stack}>
          <Field label="Un mot pour l’organisateur (facultatif)" value={favour} onChangeText={setFavour} maxLength={advanceRequestMaxLength} placeholder="Prends-moi une bière" />
          <Button label="Envoyer le mot" variant="outline" compact disabled={pending || favour.trim() === (requestedFavour ?? "")} onPress={() => { void answer({ status: "yes", delayMinutes: delay, advanceRequest: favour.trim() || null }); }} />
        </View>
      ) : null}
      <Button label="Je ne viens plus" variant="link" disabled={pending} onPress={() => { void answer({ status: "no" }); }} />
      {failure}
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: spacing.md },
  pair: { flexDirection: "row", gap: spacing.md },
  half: { flex: 1 }
});
