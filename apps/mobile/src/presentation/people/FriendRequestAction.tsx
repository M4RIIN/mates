import { router } from "expo-router";
import { useRef, useState } from "react";
import { StyleSheet, View } from "react-native";
import type { PublicUserDto } from "@mates/shared";
import { useAuthStore } from "@/infrastructure/storage/auth-store";
import { useAddFriend, useFriends, useReceivedFriendRequests, useSentFriendRequests } from "@/presentation/hooks/useFriends";
import { getErrorMessage } from "@/presentation/hooks/useErrorMessage";
import { Button } from "@/presentation/ui/Button";
import { Notice } from "@/presentation/ui/Notice";
import { Txt } from "@/presentation/ui/Txt";
import { spacing } from "@/shared/theme";

export function FriendRequestAction({ profile }: { profile: PublicUserDto }) {
  const me = useAuthStore((state) => state.user);
  const friends = useFriends();
  const sent = useSentFriendRequests();
  const received = useReceivedFriendRequests();
  const mutation = useAddFriend();
  const sending = useRef(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const own = me?.id === profile.id;
  const alreadyFriends = friends.data?.some((friend) => friend.id === profile.id) === true;
  const outgoing = sent.data?.some((request) => request.addressee.id === profile.id && request.status === "pending") === true;
  const incoming = received.data?.some((request) => request.requester.id === profile.id && request.status === "pending") === true;
  const failed = friends.isError || sent.isError || received.isError;
  const loading = friends.isFetching || sent.isFetching || received.isFetching;

  async function send() {
    if (sending.current || own || alreadyFriends || outgoing || incoming || done || loading || failed) return;
    sending.current = true;
    setError(null);
    try {
      await mutation.mutateAsync({ publicTag: profile.publicTag });
      setDone(true);
    } catch (cause) {
      setError(getErrorMessage(cause));
    } finally {
      sending.current = false;
    }
  }

  if (own) {
    return (
      <View style={styles.stack}>
        <Txt variant="bodyStrong">C’est ton profil.</Txt>
        <Button label="Voir mon profil" variant="outline" onPress={() => router.push("/me")} />
      </View>
    );
  }
  if (done || outgoing) return <Txt variant="bodyStrong" accessibilityLiveRegion="polite">Demande envoyée. Elle doit l’accepter pour devenir ton amie.</Txt>;
  if (alreadyFriends || incoming) {
    return (
      <View style={styles.stack}>
        <Txt variant="bodyStrong">{alreadyFriends ? "Vous êtes déjà amis." : "Cette personne t’a déjà écrit. Réponds-lui dans Amis."}</Txt>
        <Button label="Voir mes amis" variant="outline" onPress={() => router.push("/people")} />
      </View>
    );
  }
  return (
    <View style={styles.stack}>
      <Txt variant="caption" tone="soft">La demande ne devient une amitié qu’après acceptation.</Txt>
      {failed ? <Notice text="Impossible de vérifier tes amis et demandes." actionLabel="Réessayer" onAction={() => { void friends.refetch(); void sent.refetch(); void received.refetch(); }} /> : null}
      {error !== null ? <Notice text={error} /> : null}
      <Button label="Envoyer une demande" loading={mutation.isPending} disabled={loading || failed} onPress={() => { void send(); }} />
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: spacing.md }
});
