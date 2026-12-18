import { useState } from "react";
import { Linking, Platform, StyleSheet, View } from "react-native";
import { nativeProfileLink, validProfileTag } from "@/domain/profile-links";
import { useAuthStore } from "@/infrastructure/storage/auth-store";
import { LoginScreen } from "@/presentation/auth/LoginScreen";
import { useSearchUser } from "@/presentation/hooks/useFriends";
import { Button } from "@/presentation/ui/Button";
import { Gutter } from "@/presentation/ui/Gutter";
import { Initial } from "@/presentation/ui/Initial";
import { Notice } from "@/presentation/ui/Notice";
import { Screen } from "@/presentation/ui/Screen";
import { Txt } from "@/presentation/ui/Txt";
import { spacing } from "@/shared/theme";
import { FriendRequestAction } from "./FriendRequestAction";

export function PublicProfileScreen({ tag: parameter }: { tag: unknown }) {
  const tag = validProfileTag(parameter);
  const token = useAuthStore((state) => state.token);
  const hydrated = useAuthStore((state) => state.hasHydrated);
  const search = useSearchUser(tag ?? "");
  const [signingIn, setSigningIn] = useState(false);
  const [openFailed, setOpenFailed] = useState(false);

  if (tag && signingIn && hydrated && !token) {
    return <LoginScreen returnTo={{ pathname: "/u/[tag]", params: { tag } }} returnHint="Après connexion, tu retrouveras ce profil pour envoyer ta demande." />;
  }

  function openInApp(profileTag: string) {
    setOpenFailed(false);
    void Linking.openURL(nativeProfileLink(profileTag)).catch(() => setOpenFailed(true));
  }

  const profile = search.data;

  return (
    <Screen label="Profil">
      {!tag ? <Gutter><Notice text="Ce lien de profil est invalide." /></Gutter> : null}
      {tag && (search.isLoading || !hydrated) ? <Gutter><Txt variant="body" tone="soft" accessibilityLiveRegion="polite">Chargement du profil…</Txt></Gutter> : null}
      {tag && search.isError ? <Gutter><Notice text="Impossible de charger ce profil." actionLabel="Réessayer" onAction={() => { void search.refetch(); }} /></Gutter> : null}
      {tag && profile === null ? <Gutter><Notice text="Profil introuvable. Vérifie l’identifiant auprès de ton ami." /></Gutter> : null}
      {tag && profile && hydrated && !search.isError ? (
        <>
          <Gutter>
            <View style={styles.identity}>
              <Initial name={profile.pseudo} size={64} filled />
              <Txt variant="headline" accessibilityRole="header">{profile.pseudo}</Txt>
              <Txt variant="timeSmall">{profile.publicTag}</Txt>
            </View>
          </Gutter>
          <Gutter label="Action">
            {token ? (
              <FriendRequestAction key={tag} profile={profile} />
            ) : (
              <View style={styles.stack}>
                <Txt variant="body" tone="soft">Connecte-toi ou crée ton compte pour envoyer une demande.</Txt>
                <Button label="Se connecter ou s’inscrire" onPress={() => setSigningIn(true)} />
              </View>
            )}
          </Gutter>
          {Platform.OS === "web" ? (
            <Gutter label="App">
              <View style={styles.stack}>
                <Button label="Ouvrir dans l’application" variant="outline" onPress={() => openInApp(tag)} />
                <Txt variant="caption" tone="soft">{openFailed ? "L’ouverture a échoué. Continue ici." : "L’application doit être installée. Tu peux aussi continuer ici."}</Txt>
              </View>
            </Gutter>
          ) : null}
        </>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  identity: { gap: spacing.sm },
  stack: { gap: spacing.md }
});
