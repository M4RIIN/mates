import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { useCompleteAppleProfile, useCompleteGoogleProfile } from "@/presentation/hooks/useAuth";
import { getErrorMessage } from "@/presentation/hooks/useErrorMessage";
import { Button } from "@/presentation/ui/Button";
import { Field } from "@/presentation/ui/Field";
import { Txt } from "@/presentation/ui/Txt";
import { spacing } from "@/shared/theme";
import type { AuthFailure, PendingProfile } from "./authTypes";

const pseudoPattern = /^[A-Za-z0-9_.-]{2,32}$/;

type ProfileStepProps = {
  pending: PendingProfile;
  onCompleted: () => void;
  onCancel: () => void;
  onFailure: (failure: AuthFailure) => void;
};

export function ProfileStep({ pending, onCompleted, onCancel, onFailure }: ProfileStepProps) {
  const [pseudo, setPseudo] = useState("");
  const completeGoogleProfile = useCompleteGoogleProfile();
  const completeAppleProfile = useCompleteAppleProfile();
  const busy = completeGoogleProfile.isPending || completeAppleProfile.isPending;

  async function submit() {
    const trimmed = pseudo.trim();
    try {
      if (pending.provider === "apple") await completeAppleProfile.mutateAsync({ profileToken: pending.profileToken, pseudo: trimmed });
      else await completeGoogleProfile.mutateAsync({ idToken: pending.idToken, pseudo: trimmed });
      onCompleted();
    } catch (error: unknown) {
      onFailure({ title: "Création impossible", message: getErrorMessage(error) });
    }
  }

  return (
    <View style={styles.stack}>
      <Txt variant="headline" accessibilityRole="header">Ton pseudo.</Txt>
      <Txt variant="body" tone="soft">Ton identifiant public sera généré au format pseudo#0000.</Txt>
      <Field label="Pseudo" value={pseudo} onChangeText={setPseudo} placeholder="nicolas" autoCapitalize="none" autoCorrect={false} />
      <Button label="Créer mon profil" disabled={!pseudoPattern.test(pseudo.trim())} loading={busy} onPress={() => { void submit(); }} />
      <Button label="Revenir à la connexion" variant="link" disabled={busy} onPress={onCancel} />
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: spacing.lg }
});
