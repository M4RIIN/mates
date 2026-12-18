import { useState } from "react";
import { ActivityIndicator, Linking, Platform, StyleSheet, Text, View } from "react-native";
import { validProfileTag, nativeProfileLink } from "@/domain/profile-links";
import { useAuthStore } from "@/infrastructure/storage/auth-store";
import { AppButton } from "@/presentation/components/AppButton";
import { FriendRequestAction } from "@/presentation/components/FriendRequestAction";
import { PageHeader } from "@/presentation/components/PageHeader";
import { ProfileHero } from "@/presentation/components/ProfileHero";
import { Screen } from "@/presentation/components/Screen";
import { StatusNote } from "@/presentation/components/StatusNote";
import { useSearchUser } from "@/presentation/hooks/useFriends";
import { LoginScreen } from "./LoginScreen";
import { colors, spacing } from "@/shared/theme";

export function PublicProfileScreen({ tag: parameter }: { tag: unknown }) {
  const tag = validProfileTag(parameter);
  const token = useAuthStore((state) => state.token);
  const hydrated = useAuthStore((state) => state.hasHydrated);
  const search = useSearchUser(tag ?? "");
  const [signingIn, setSigningIn] = useState(false);
  const [openError, setOpenError] = useState(false);

  // The profile URL remains the destination throughout login and registration.
  if (tag && signingIn && hydrated && !token) {
    return <LoginScreen returnTo={{ pathname: "/u/[tag]", params: { tag } }} />;
  }

  function openInApp(profileTag: string) {
    setOpenError(false);
    void Linking.openURL(nativeProfileLink(profileTag)).catch(() => setOpenError(true));
  }

  return (
    <Screen>
      <PageHeader title="Profil partagé" eyebrow="Mates" subtitle="Retrouve tes proches pour organiser vos prochaines sorties." compact />
      {!tag ? <StatusNote tone="danger" alert>Ce lien de profil est invalide.</StatusNote> : null}
      {tag && (search.isLoading || !hydrated) ? <ActivityIndicator accessibilityLabel="Chargement du profil" color={colors.primary} /> : null}
      {tag && search.isError ? (
        <>
          <StatusNote tone="danger" alert>Impossible de charger ce profil.</StatusNote>
          <AppButton title="Réessayer" variant="secondary" onPress={() => { void search.refetch(); }} />
        </>
      ) : null}
      {tag && search.data === null ? <StatusNote>Ce profil est introuvable. Vérifie l’identifiant auprès de ton ami.</StatusNote> : null}
      {tag && search.data && hydrated && !search.isError ? (
        <>
          <ProfileHero pseudo={search.data.pseudo} publicTag={search.data.publicTag} eyebrow="Profil partagé" />
          {token ? (
            <FriendRequestAction key={tag} profile={search.data} />
          ) : (
            <View style={styles.actions}>
              <StatusNote>Connecte-toi ou crée ton compte pour envoyer une demande d’amitié à cette personne.</StatusNote>
              <AppButton title="Se connecter ou s’inscrire" onPress={() => setSigningIn(true)} />
            </View>
          )}
          {Platform.OS === "web" ? (
            <View style={styles.actions}>
              <AppButton title="Ouvrir dans l’application" variant="secondary" onPress={() => openInApp(tag)} />
              <Text style={styles.hint}>{openError ? "L’ouverture a échoué. Continue ici dans ton navigateur." : "L’application doit être installée. Tu peux aussi continuer ici."}</Text>
            </View>
          ) : null}
        </>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  actions: { gap: spacing.sm },
  hint: { color: colors.muted, fontSize: 14, lineHeight: 20, fontWeight: "500" }
});
