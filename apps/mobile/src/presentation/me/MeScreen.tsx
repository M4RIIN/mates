import * as Clipboard from "expo-clipboard";
import { router } from "expo-router";
import { useState } from "react";
import { Alert, Share, StyleSheet, View } from "react-native";
import QRCode from "react-native-qrcode-svg";
import { profileLink } from "@/domain/profile-links";
import { useAuthStore } from "@/infrastructure/storage/auth-store";
import { useApiClient } from "@/presentation/hooks/useApiClient";
import { useCurrentUser, useLogout } from "@/presentation/hooks/useAuth";
import { getErrorMessage } from "@/presentation/hooks/useErrorMessage";
import { Button } from "@/presentation/ui/Button";
import { Gutter } from "@/presentation/ui/Gutter";
import { Hairline } from "@/presentation/ui/Hairline";
import { Screen } from "@/presentation/ui/Screen";
import { Txt } from "@/presentation/ui/Txt";
import { appConfig } from "@/shared/config";
import { colors, spacing } from "@/shared/theme";

function safeProfileLink(tag: string | undefined): string | null {
  if (tag === undefined) return null;
  try {
    return profileLink(tag, appConfig.profileShareBaseUrl);
  } catch {
    return null;
  }
}

export function MeScreen() {
  const user = useAuthStore((state) => state.user);
  const logout = useLogout();
  const api = useApiClient();
  const [deleting, setDeleting] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const link = safeProfileLink(user?.publicTag);
  useCurrentUser();

  async function copy(value: string, done: string) {
    try {
      setMessage((await Clipboard.setStringAsync(value)) ? done : "Copie impossible. Sélectionne le texte pour le copier.");
    } catch {
      setMessage("Copie impossible. Sélectionne le texte pour le copier.");
    }
  }

  async function shareProfile() {
    if (link === null) return;
    try {
      await Share.share({ message: `Retrouve-moi sur Mates : ${link}\nMon identifiant : ${user?.publicTag}` });
    } catch {
      setMessage("Partage impossible. Tu peux copier le lien.");
    }
  }

  async function signOut() {
    await logout();
    router.replace("/auth/login");
  }

  async function deleteAccount() {
    if (deleting) return;
    setDeleting(true);
    try {
      await api.deleteAccount();
      await logout();
      router.replace("/auth/login");
    } catch (error: unknown) {
      Alert.alert("Suppression impossible", getErrorMessage(error));
    } finally {
      setDeleting(false);
    }
  }

  return (
    <Screen back label="Moi">
      <Gutter><Txt variant="headline" accessibilityRole="header">{user?.pseudo ?? "—"}</Txt></Gutter>
      <Gutter label="ID">
        <Txt variant="timeSmall" selectable>{user?.publicTag ?? "—"}</Txt>
        <Txt variant="caption" tone="soft">Tes amis t’ajoutent avec cet identifiant, ce lien ou ce QR code.</Txt>
        <Button label="Ajouter un ami" onPress={() => router.push("/people")} />
      </Gutter>
      {link !== null ? (
        <View style={styles.qrZone}>
          <View accessible accessibilityRole="image" accessibilityLabel="QR code de mon profil, aussi disponible par le lien et le bouton Copier" style={styles.qr}>
            <QRCode value={link} size={200} quietZone={8} ecl="M" color={colors.ink} backgroundColor={colors.paperRaised} />
          </View>
          <View style={styles.pair}>
            <View style={styles.half}><Button label="Partager" onPress={() => { void shareProfile(); }} /></View>
            <View style={styles.half}><Button label="Copier le lien" variant="outline" onPress={() => { void copy(link, "Lien copié."); }} /></View>
          </View>
          {user?.publicTag ? <Button label="Copier mon identifiant" variant="link" onPress={() => { void copy(user.publicTag, "Identifiant copié."); }} /> : null}
          {message !== null ? <Txt variant="bodyStrong" accessibilityLiveRegion="polite">{message}</Txt> : null}
        </View>
      ) : <Txt variant="body" tone="soft">Le partage par lien n’est pas disponible. Utilise ton identifiant.</Txt>}

      <View style={styles.account}>
        <Hairline strong />
        <Txt variant="label" tone="soft">Compte</Txt>
        <Button label="Se déconnecter" variant="outline" onPress={() => Alert.alert("Déconnexion", "Fermer la session sur cet appareil ?", [{ text: "Annuler", style: "cancel" }, { text: "Se déconnecter", onPress: () => { void signOut(); } }])} />
        {!confirmingDelete ? (
          <Button label="Supprimer mon compte" variant="link" onPress={() => setConfirmingDelete(true)} />
        ) : (
          <View style={styles.account}>
            <Txt variant="bodyStrong">Ton profil, tes relations et tes sorties seront supprimés définitivement.</Txt>
            <View style={styles.pair}>
              <View style={styles.half}><Button label="Garder" variant="outline" disabled={deleting} onPress={() => setConfirmingDelete(false)} /></View>
              <View style={styles.half}><Button label="Supprimer" loading={deleting} onPress={() => { void deleteAccount(); }} /></View>
            </View>
          </View>
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  qrZone: { gap: spacing.md },
  qr: { alignSelf: "flex-start", padding: spacing.sm, backgroundColor: colors.paperRaised, borderWidth: 2, borderColor: colors.ink },
  pair: { flexDirection: "row", gap: spacing.md },
  half: { flex: 1 },
  account: { gap: spacing.md }
});
