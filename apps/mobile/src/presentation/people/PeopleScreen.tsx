import { StyleSheet, View } from "react-native";
import { useAcceptFriendRequest, useFriends, useReceivedFriendRequests, useSentFriendRequests } from "@/presentation/hooks/useFriends";
import { getErrorMessage } from "@/presentation/hooks/useErrorMessage";
import { Button } from "@/presentation/ui/Button";
import { Gutter } from "@/presentation/ui/Gutter";
import { Hairline } from "@/presentation/ui/Hairline";
import { Initial } from "@/presentation/ui/Initial";
import { Notice } from "@/presentation/ui/Notice";
import { Screen } from "@/presentation/ui/Screen";
import { Txt } from "@/presentation/ui/Txt";
import { spacing } from "@/shared/theme";
import { AddFriendBlock } from "./AddFriendBlock";
import { GroupsBlock } from "./GroupsBlock";

export function PeopleScreen() {
  const friends = useFriends();
  const received = useReceivedFriendRequests();
  const sent = useSentFriendRequests();
  const accept = useAcceptFriendRequest();
  const incoming = received.data ?? [];
  const outgoing = (sent.data ?? []).filter((request) => request.status === "pending");
  const friendList = friends.data ?? [];

  return (
    <Screen back label="Amis">
      <Gutter><Txt variant="headline" accessibilityRole="header">{friends.isLoading ? "…" : `${friendList.length} ${friendList.length > 1 ? "amis" : "ami"}.`}</Txt></Gutter>

      {incoming.length > 0 ? (
        <Gutter label="Demandes">
          <View>
            <Hairline strong />
            {incoming.map((request) => (
              <View key={request.id}>
                <View style={styles.row}>
                  <Initial name={request.requester.pseudo} size={40} />
                  <View style={styles.grow}>
                    <Txt variant="bodyStrong" numberOfLines={1}>{request.requester.pseudo}</Txt>
                    <Txt variant="caption" tone="soft">{request.requester.publicTag}</Txt>
                  </View>
                  <Button label="Accepter" compact loading={accept.isPending && accept.variables === request.id} onPress={() => accept.mutate(request.id)} />
                </View>
                <Hairline />
              </View>
            ))}
          </View>
          {accept.isError ? <Notice text={getErrorMessage(accept.error)} /> : null}
        </Gutter>
      ) : null}

      <Gutter label="Ajouter"><AddFriendBlock /></Gutter>

      {outgoing.length > 0 ? (
        <Gutter label="Envoyées">
          {outgoing.map((request) => <Txt key={request.id} variant="body" tone="soft">{`${request.addressee.pseudo} · en attente`}</Txt>)}
        </Gutter>
      ) : null}

      {friends.isError ? <Notice text="Tes amis n’ont pas pu être chargés." actionLabel="Réessayer" onAction={() => { void friends.refetch(); }} /> : null}

      {friendList.length > 0 ? (
        <Gutter label="Amis">
          <View>
            <Hairline strong />
            {friendList.map((friend) => (
              <View key={friend.id}>
                <View style={styles.row}>
                  <Initial name={friend.pseudo} size={40} />
                  <View style={styles.grow}>
                    <Txt variant="bodyStrong" numberOfLines={1}>{friend.pseudo}</Txt>
                    <Txt variant="caption" tone="soft">{friend.publicTag}</Txt>
                  </View>
                </View>
                <Hairline />
              </View>
            ))}
          </View>
        </Gutter>
      ) : null}

      <Gutter label="Groupes"><GroupsBlock friends={friendList} /></Gutter>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: 64, flexDirection: "row", alignItems: "center", gap: spacing.md, paddingVertical: spacing.sm },
  grow: { flex: 1 }
});
