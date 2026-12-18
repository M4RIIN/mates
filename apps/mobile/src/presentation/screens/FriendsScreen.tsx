import { useState } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { Check, UserPlus } from "lucide-react-native";
import { FriendRow } from "@/presentation/components/FriendRow";
import { GlassEmptyState } from "@/presentation/components/GlassEmptyState";
import { PageHeader } from "@/presentation/components/PageHeader";
import { PillAction } from "@/presentation/components/PillAction";
import { FriendGroupsSection } from "@/presentation/components/FriendGroupsSection";
import { MorphSegmentedControl } from "@/presentation/components/MorphSegmentedControl";
import { Screen } from "@/presentation/components/Screen";
import { SectionHeading } from "@/presentation/components/SectionHeading";
import {
  useAcceptFriendRequest,
  useFriends,
  useReceivedFriendRequests,
  useSentFriendRequests
} from "@/presentation/hooks/useFriends";
import { colors, spacing } from "@/shared/theme";

type FriendsTab = "friends" | "groups";

const tabs = [
  { value: "friends", label: "Amis" },
  { value: "groups", label: "Groupes" }
] as const;

function friendCountLabel(count: number | undefined) {
  if (count === undefined) return "Chargement";
  return count > 1 ? `${count} amis` : `${count} ami`;
}

export function FriendsScreen() {
  const [tab, setTab] = useState<FriendsTab>("friends");
  const friends = useFriends();
  const receivedRequests = useReceivedFriendRequests();
  const sentRequests = useSentFriendRequests();
  const acceptFriendRequest = useAcceptFriendRequest();
  const received = receivedRequests.data ?? [];
  const sent = sentRequests.data ?? [];
  const isLoading = friends.isLoading || receivedRequests.isLoading || sentRequests.isLoading;
  const hasNothing = friends.data?.length === 0 && received.length === 0 && sent.length === 0;

  return (
    <Screen>
      <PageHeader eyebrow="Réseau" title="Amis" subtitle={friendCountLabel(friends.data?.length)} compact />
      <PillAction label="Ajouter un ami" accessibilityLabel="Ajouter un ami" onPress={() => router.push("/friends/add")} icon={<UserPlus size={16} color={colors.onAccent} strokeWidth={3} />} />
      <MorphSegmentedControl options={tabs} value={tab} onChange={setTab} />
      {tab === "groups" ? <FriendGroupsSection /> : null}
      {tab === "friends" ? (
        <>
        {isLoading ? <ActivityIndicator accessibilityLabel="Chargement des amis" color={colors.primary} /> : null}
        {received.length > 0 ? (
          <View style={styles.section}>
            <SectionHeading title="Demandes reçues" count={received.length} />
            {received.map((request) => (
              <FriendRow
                key={request.id}
                pseudo={request.requester.pseudo}
                publicTag={request.requester.publicTag}
                highlighted
                right={
                  <PillAction
                    label="Accepter"
                    accessibilityLabel={`Accepter la demande de ${request.requester.pseudo}`}
                    onPress={() => acceptFriendRequest.mutate(request.id)}
                    loading={acceptFriendRequest.isPending && acceptFriendRequest.variables === request.id}
                    icon={<Check size={16} color={colors.onAccent} strokeWidth={3.2} />}
                  />
                }
              />
            ))}
          </View>
        ) : null}
        {sent.length > 0 ? (
          <View style={styles.section}>
            <SectionHeading title="Demandes en attente" count={sent.length} />
            {sent.map((request) => (
              <FriendRow key={request.id} pseudo={request.addressee.pseudo} publicTag={request.addressee.publicTag} caption={`${request.addressee.publicTag} · En attente`} />
            ))}
          </View>
        ) : null}
        {hasNothing ? (
          <GlassEmptyState icon={UserPlus} title="Aucun ami pour l’instant" subtitle="Ajoute un identifiant public ou partage ton QR code pour envoyer tes invitations." />
        ) : null}
        {friends.data !== undefined && friends.data.length > 0 ? (
          <View style={styles.section}>
            <SectionHeading title="Mes amis" count={friends.data.length} />
            {friends.data.map((friend) => (
              <FriendRow key={friend.id} pseudo={friend.pseudo} publicTag={friend.publicTag} />
            ))}
          </View>
        ) : null}
        </>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.sm }
});
