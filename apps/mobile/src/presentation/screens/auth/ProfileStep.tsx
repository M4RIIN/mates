import { ArrowRight } from "lucide-react-native";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { AppButton } from "@/presentation/components/AppButton";
import { GlassSurface } from "@/presentation/components/GlassSurface";
import { PressableScale } from "@/presentation/components/PressableScale";
import { TextField } from "@/presentation/components/TextField";
import { useCompleteAppleProfile, useCompleteGoogleProfile } from "@/presentation/hooks/useAuth";
import { getErrorMessage } from "@/presentation/hooks/useErrorMessage";
import { colors, radii, spacing } from "@/shared/theme";
import type { AuthFailure, PendingProfile } from "./authTypes";

const PSEUDO_PATTERN = /^[A-Za-z0-9_.-]{2,32}$/;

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
  const isPending = completeGoogleProfile.isPending || completeAppleProfile.isPending;

  async function submit() {
    const trimmedPseudo = pseudo.trim();
    try {
      if (pending.provider === "apple") {
        await completeAppleProfile.mutateAsync({ profileToken: pending.profileToken, pseudo: trimmedPseudo });
      } else {
        await completeGoogleProfile.mutateAsync({ idToken: pending.idToken, pseudo: trimmedPseudo });
      }
      onCompleted();
    } catch (error: unknown) {
      onFailure({ title: "Création impossible", message: getErrorMessage(error) });
    }
  }

  return (
    <GlassSurface radius={radii.lg} elevated>
      <View style={styles.card}>
        <Text style={styles.badge}>Dernière étape</Text>
        <Text accessibilityRole="header" style={styles.title}>
          Choisis ton pseudo
        </Text>
        <Text style={styles.body}>Ton identifiant public sera généré automatiquement au format pseudo#0000.</Text>
        <TextField label="Pseudo" value={pseudo} onChangeText={setPseudo} placeholder="nicolas" autoCorrect={false} />
        <AppButton
          title="Créer mon profil"
          onPress={() => void submit()}
          loading={isPending}
          disabled={!PSEUDO_PATTERN.test(pseudo.trim())}
          icon={<ArrowRight size={18} color={colors.white} strokeWidth={3} />}
        />
        <PressableScale accessibilityRole="button" disabled={isPending} onPress={onCancel} style={styles.link}>
          <Text style={styles.linkText}>Revenir à la connexion</Text>
        </PressableScale>
      </View>
    </GlassSurface>
  );
}

const styles = StyleSheet.create({
  card: { padding: spacing.lg, gap: spacing.md },
  badge: { color: colors.primary, fontSize: 13, lineHeight: 16, fontWeight: "800", letterSpacing: 0.4, textTransform: "uppercase" },
  title: { color: colors.ink, fontSize: 28, lineHeight: 32, fontWeight: "800", letterSpacing: -0.8 },
  body: { color: colors.muted, fontSize: 15, lineHeight: 22, fontWeight: "500" },
  link: { minHeight: 44, alignItems: "center", justifyContent: "center" },
  linkText: { color: colors.primary, fontSize: 15, lineHeight: 20, fontWeight: "700" }
});
