import { Text, StyleSheet } from "react-native";
import { colors } from "@/shared/theme";
import { AppButton } from "@/presentation/components/AppButton";
import { GlassDialog } from "./GlassDialog";

type CancelInvitationDialogProps = {
  open: boolean;
  loading: boolean;
  error: string | null;
  onClose: () => void;
  onConfirm: () => void;
};

export function CancelInvitationDialog({ open, loading, error, onClose, onConfirm }: CancelInvitationDialogProps) {
  return (
    <GlassDialog
      open={open}
      title="Annuler la sortie ?"
      onClose={onClose}
      actions={
        <>
          <AppButton title="Annuler la sortie" onPress={onConfirm} variant="danger" loading={loading} />
          <AppButton title="Garder la sortie" onPress={onClose} variant="secondary" disabled={loading} />
        </>
      }
    >
      <Text style={styles.text}>Les amis invités dans Mates seront informés. Les invités par lien verront l’annulation en rouvrant le lien. Personne ne pourra plus répondre à cette sortie.</Text>
      {error !== null ? <Text accessibilityRole="alert" accessibilityLiveRegion="assertive" style={styles.error}>Annulation impossible : {error}</Text> : null}
    </GlassDialog>
  );
}

const styles = StyleSheet.create({
  text: { color: colors.text, fontSize: 16, lineHeight: 22, fontWeight: "500" },
  error: { color: "#FF8A8A", fontSize: 14, lineHeight: 20, fontWeight: "700" }
});
