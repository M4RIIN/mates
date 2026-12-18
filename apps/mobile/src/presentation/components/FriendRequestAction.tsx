import { useRef, useState } from "react";
import { StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { UserPlus } from "lucide-react-native";
import type { PublicUserDto } from "@mates/shared";
import { useAuthStore } from "@/infrastructure/storage/auth-store";
import { AppButton } from "@/presentation/components/AppButton";
import { StatusNote } from "@/presentation/components/StatusNote";
import { useAddFriend, useFriends, useReceivedFriendRequests, useSentFriendRequests } from "@/presentation/hooks/useFriends";
import { getErrorMessage } from "@/presentation/hooks/useErrorMessage";
import { colors, spacing } from "@/shared/theme";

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
  const alreadyFriends = friends.data?.some((friend) => friend.id === profile.id);
  const outgoing = sent.data?.some((request) => request.addressee.id === profile.id && request.status === "pending");
  const incoming = received.data?.some((request) => request.requester.id === profile.id && request.status === "pending");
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
      <View style={styles.actions}>
        <StatusNote>C’est ton profil.</StatusNote>
        <AppButton title="Voir mon profil" variant="secondary" onPress={() => router.push("/profile")} />
      </View>
    );
  }
  if (done || outgoing) {
    return <StatusNote tone="success">Demande envoyée. Cette personne doit l’accepter pour devenir ton amie.</StatusNote>;
  }
  if (alreadyFriends || incoming) {
    return (
      <View style={styles.actions}>
        <StatusNote tone="primary">
          {alreadyFriends ? "Vous êtes déjà amis." : "Cette personne t’a déjà envoyé une demande. Retrouve-la dans Amis pour y répondre."}
        </StatusNote>
        <AppButton title="Voir dans Amis" variant="secondary" onPress={() => router.push("/friends")} />
      </View>
    );
  }
  return (
    <View style={styles.actions}>
      <StatusNote>La demande ne devient une amitié qu’après acceptation.</StatusNote>
      {loading ? <StatusNote>Vérification des demandes…</StatusNote> : null}
      {failed ? (
        <>
          <StatusNote tone="danger" alert>Impossible de vérifier tes amis et demandes.</StatusNote>
          <AppButton title="Réessayer" variant="secondary" onPress={() => { void friends.refetch(); void sent.refetch(); void received.refetch(); }} />
        </>
      ) : null}
      {error ? <StatusNote tone="danger" alert>{error}</StatusNote> : null}
      <AppButton
        title="Envoyer une demande d’amitié"
        onPress={send}
        loading={mutation.isPending}
        disabled={loading || failed}
        icon={<UserPlus size={18} color={colors.white} strokeWidth={3} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  actions: { gap: spacing.sm }
});
