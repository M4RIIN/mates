import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { useQuery } from "@tanstack/react-query";
import { getInvitationState, isInvitationOpen } from "@mates/shared";
import { ApiClientError } from "@/infrastructure/api/api-client";
import { useAuthStore } from "@/infrastructure/storage/auth-store";
import { LoginScreen } from "@/presentation/auth/LoginScreen";
import { useApiClient } from "@/presentation/hooks/useApiClient";
import { getErrorMessage } from "@/presentation/hooks/useErrorMessage";
import { useInvitationClock } from "@/presentation/hooks/useInvitationClock";
import { Button } from "@/presentation/ui/Button";
import { Field } from "@/presentation/ui/Field";
import { Gutter } from "@/presentation/ui/Gutter";
import { Hairline } from "@/presentation/ui/Hairline";
import { Notice } from "@/presentation/ui/Notice";
import { Screen } from "@/presentation/ui/Screen";
import { Txt } from "@/presentation/ui/Txt";
import { formatDateTime } from "@/shared/date-format";
import { spacing } from "@/shared/theme";
import { useGuestResponse } from "./useGuestResponse";

const tokenPattern = /^[a-f0-9]{64}$/;
const refreshIntervalMs = 30000;

export function GuestScreen() {
  const params = useLocalSearchParams<{ token?: string | string[] }>();
  const token = typeof params.token === "string" ? params.token : "";
  return <GuestContent key={token} token={token} />;
}

function GuestContent({ token }: { token: string }) {
  const valid = tokenPattern.test(token);
  const api = useApiClient();
  const authToken = useAuthStore((state) => state.token);
  const invitation = useQuery({ queryKey: ["shared-invitation", token], queryFn: () => api.getSharedInvitation(token), enabled: valid, retry: false, refetchInterval: refreshIntervalMs });
  const guest = useGuestResponse(token, invitation.data, () => { void invitation.refetch(); });
  const [signingIn, setSigningIn] = useState(false);
  const now = useInvitationClock();
  const data = invitation.data;
  const unavailable = invitation.error instanceof ApiClientError && (invitation.error.status === 400 || invitation.error.status === 404);
  const closed = data === undefined || data.closed || !isInvitationOpen(data, now);
  const ongoing = data !== undefined && getInvitationState(data, now) === "ongoing" && !closed;
  const formVisible = !closed && guest.guestKey !== null && (guest.response === null || guest.editing);

  if (signingIn && authToken === null) {
    return <LoginScreen returnTo="/propose" returnHint="Après connexion, prépare ta prochaine sortie. Ta réponse reste enregistrée." />;
  }

  return (
    <Screen label="Invitation">
      {!valid ? <Gutter><Notice text="Ce lien d’invitation est invalide." /></Gutter> : null}
      {invitation.isLoading ? <Gutter><Txt variant="body" tone="soft" accessibilityLiveRegion="polite">Chargement de la sortie…</Txt></Gutter> : null}
      {invitation.isError ? (
        <Gutter>
          {unavailable ? <Notice text={getErrorMessage(invitation.error)} /> : <Notice text={getErrorMessage(invitation.error)} actionLabel="Réessayer" onAction={() => { void invitation.refetch(); }} />}
        </Gutter>
      ) : null}

      {data !== undefined && !invitation.isError ? (
        <>
          <Gutter label="Sortie">
            <View style={styles.stack}>
              <Txt variant="headline" accessibilityRole="header">{data.placeName}</Txt>
              <Txt variant="timeSmall">{formatDateTime(data.scheduledAt)}</Txt>
              <Txt variant="body" tone="soft">{`Proposée par ${data.creatorPseudo}`}</Txt>
              <Txt variant="caption" tone="soft">{data.placeAddress ?? (data.showAddress ? "Adresse non renseignée." : "Adresse non partagée : demande-la à l’organisateur.")}</Txt>
              {ongoing ? <Txt variant="bodyStrong" accessibilityLiveRegion="polite">● En cours</Txt> : null}
              {closed ? <Txt variant="bodyStrong" accessibilityLiveRegion="polite">{data.canceledAt !== null ? "✕ Sortie annulée." : "■ Sortie terminée, plus de réponses."}</Txt> : null}
            </View>
          </Gutter>

          <Gutter label="Toi">
            <View style={styles.stack}>
              {guest.loadingIdentity ? <Txt variant="body" tone="soft" accessibilityLiveRegion="polite">Recherche de ta réponse…</Txt> : null}
              {guest.error !== null ? <Notice text={guest.error} /> : null}
              {!guest.loadingIdentity && guest.guestKey === null ? <Button label="Retrouver ma réponse" onPress={guest.retryIdentity} /> : null}

              {guest.response !== null && !guest.editing ? (
                <>
                  <Txt variant="headline" accessibilityLiveRegion="polite">{guest.response.responseStatus === "yes" ? "Tu viens." : "Tu ne viens pas."}</Txt>
                  <Txt variant="caption" tone="soft">{`Réponse enregistrée au nom de ${guest.response.name}.`}</Txt>
                  {!closed ? <Button label="Modifier ma réponse" variant="outline" onPress={guest.startEditing} /> : null}
                </>
              ) : null}

              {formVisible ? (
                <>
                  <Field label="Ton prénom" autoCapitalize="words" maxLength={40} value={guest.name} onChangeText={guest.setName} editable={!guest.saving} placeholder="Camille" error={guest.nameTooShort && guest.name.length > 0 ? "Au moins 2 caractères." : null} />
                  <Button label="Je viens" loading={guest.saving} disabled={guest.saving || guest.nameTooShort} onPress={() => { void guest.submit("yes"); }} />
                  <Button label="Je ne peux pas" variant="outline" disabled={guest.saving || guest.nameTooShort} onPress={() => { void guest.submit("no"); }} />
                </>
              ) : null}
            </View>
          </Gutter>

          <Gutter label="Note">
            <Txt variant="caption" tone="soft">Prénom non vérifié. Ta réponse est mémorisée sur cet appareil. Un identifiant aléatoire permet d’estimer les participations uniques entre sorties ; seul son hash est conservé. Sur un autre appareil, ou après effacement du stockage, tu pourrais apparaître deux fois.</Txt>
          </Gutter>

          {guest.response !== null ? (
            <>
              <Hairline strong />
              <Gutter label="Suite">
                <View style={styles.stack}>
                  <Txt variant="bodyStrong">À toi de proposer la prochaine sortie ?</Txt>
                  <Button label="Organiser la mienne" variant="outline" onPress={() => { if (authToken !== null) router.push("/propose"); else setSigningIn(true); }} />
                </View>
              </Gutter>
            </>
          ) : null}
        </>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  stack: { gap: spacing.md }
});
