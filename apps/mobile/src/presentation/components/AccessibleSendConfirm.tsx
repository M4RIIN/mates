import { ScrollView, StyleSheet, Text } from "react-native";
import { AppButton } from "./AppButton";
import { GlassSheetModal } from "./GlassSheetModal";
import { colors, spacing } from "@/shared/theme";

type AccessibleSendConfirmProps = {
  summary: string;
  address: string;
  inviteesText: string;
  canConfirm: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  onDismiss: () => void;
};

export function AccessibleSendConfirm({ summary, address, inviteesText, canConfirm, onConfirm, onCancel, onDismiss }: AccessibleSendConfirmProps) {
  return (
    <GlassSheetModal title="Confirmer l’invitation" closeLabel="Fermer la confirmation" onDismiss={onDismiss} maxWidth={460}>
      {(dismiss) => (
        <>
          <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
            <Text style={styles.summary}>{summary}</Text>
            {address ? <Text style={styles.detail}>{address}</Text> : null}
            <Text style={styles.detail}>{inviteesText}</Text>
          </ScrollView>
          <AppButton title="Confirmer et inviter mes amis" disabled={!canConfirm} onPress={() => dismiss(onConfirm)} />
          <AppButton title="Annuler" variant="secondary" onPress={() => dismiss(onCancel)} />
        </>
      )}
    </GlassSheetModal>
  );
}

const styles = StyleSheet.create({
  scroll: { flexShrink: 1 },
  content: { gap: spacing.sm },
  summary: { color: colors.text, fontSize: 18, lineHeight: 24, fontWeight: "700" },
  detail: { color: colors.muted, fontSize: 15, lineHeight: 21, fontWeight: "500" }
});
