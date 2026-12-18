import { useState } from "react";
import { Alert, Share, StyleSheet, Text } from "react-native";
import * as Clipboard from "expo-clipboard";
import { profileLink } from "@/domain/profile-links";
import { appConfig } from "@/shared/config";
import { router } from "expo-router";
import { Copy, LogOut } from "lucide-react-native";
import { AppButton } from "@/presentation/components/AppButton";
import { PageHeader } from "@/presentation/components/PageHeader";
import { ProfileHero } from "@/presentation/components/ProfileHero";
import { ProfileShareCard } from "@/presentation/components/ProfileShareCard";
import { Screen } from "@/presentation/components/Screen";
import { StatusNote } from "@/presentation/components/StatusNote";
import { useApiClient } from "@/presentation/hooks/useApiClient";
import { getErrorMessage } from "@/presentation/hooks/useErrorMessage";
import { useCurrentUser, useLogout } from "@/presentation/hooks/useAuth";
import { useAuthStore } from "@/infrastructure/storage/auth-store";
import { colors } from "@/shared/theme";

const copyFailureMessage = "Copie impossible. Sélectionne le texte pour le copier.";

export function ProfileScreen() {
  const user = useAuthStore((state) => state.user);
  const logout = useLogout();
  const api = useApiClient();
  const [deleting, setDeleting] = useState(false);
  useCurrentUser();
  const [message, setMessage] = useState<string | null>(null);
  let link: string | null = null;
  try { if (user?.publicTag) link = profileLink(user.publicTag, appConfig.profileShareBaseUrl); } catch { /* Keep identifier available if config is invalid. */ }

  async function copy(value: string, label: string) {
    try {
      const copied = await Clipboard.setStringAsync(value);
      setMessage(copied ? label : copyFailureMessage);
    } catch { setMessage(copyFailureMessage); }
  }

  async function shareProfile() {
    if (!link) return;
    try { await Share.share({ message: `Retrouve-moi sur Mates : ${link}\nMon identifiant : ${user?.publicTag}` }); }
    catch { setMessage("Partage impossible. Tu peux copier le lien ci-dessous."); }
  }

  async function submitLogout() {
    await logout();
    router.replace("/auth/login");
  }

  async function submitDelete() {
    if (deleting) return;
    setDeleting(true);
    try {
      await api.deleteAccount();
      await logout();
      router.replace("/auth/login");
    } catch (error: unknown) {
      Alert.alert("Suppression impossible", getErrorMessage(error));
    } finally { setDeleting(false); }
  }

  function confirmLogout() {
    Alert.alert("Déconnexion", "Fermer la session sur cet appareil ?", [
      { text: "Annuler", style: "cancel" },
      { text: "Déconnexion", style: "destructive", onPress: submitLogout }
    ]);
  }

  function confirmDelete() {
    Alert.alert("Supprimer mon compte", "Ton profil, tes relations et tes sorties seront supprimés définitivement.", [
      { text: "Annuler", style: "cancel" },
      { text: "Supprimer", style: "destructive", onPress: () => { void submitDelete(); } }
    ]);
  }

  return (
    <Screen dock={false}>
      <PageHeader eyebrow="Compte" title="Profil" subtitle="Identité publique" compact />
      <ProfileHero pseudo={user?.pseudo ?? "-"} publicTag={user?.publicTag ?? "-"} eyebrow="Mon identifiant public" />
      {user?.publicTag ? (
        <AppButton
          title="Copier mon identifiant"
          variant="secondary"
          onPress={() => { void copy(user.publicTag, "Identifiant copié."); }}
          icon={<Copy size={18} color={colors.text} strokeWidth={2.6} />}
        />
      ) : null}
      {link ? (
        <ProfileShareCard link={link} onShare={shareProfile} onCopyLink={() => { void copy(link, "Lien copié."); }} />
      ) : (
        <Text style={styles.help}>Le partage par lien n’est pas disponible. Utilise ton identifiant public.</Text>
      )}
      {message ? <StatusNote>{message}</StatusNote> : null}
      <AppButton title="Déconnexion" onPress={confirmLogout} variant="secondary" icon={<LogOut size={18} color={colors.text} strokeWidth={2.6} />} />
      <AppButton title="Supprimer mon compte" variant="danger" loading={deleting} onPress={confirmDelete} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  help: { color: colors.muted, fontSize: 14, lineHeight: 21 }
});
