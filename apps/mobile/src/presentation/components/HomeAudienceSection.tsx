import { StyleSheet } from "react-native";
import Animated, { LinearTransition } from "react-native-reanimated";
import { Users } from "lucide-react-native";
import { HomeFormTile } from "@/presentation/components/HomeFormTile";
import { InlineNotice } from "@/presentation/components/InlineNotice";
import { SelectedFriendChip } from "@/presentation/components/SelectedFriendChip";
import { spacing } from "@/shared/theme";

type AudienceStatus = { isFetching: boolean; isError: boolean; refetch: () => unknown };

type HomeAudienceSectionProps = {
  selectedFriends: Array<{ id: string; pseudo: string }>;
  hasUnavailableFriends: boolean;
  friendsStatus: AudienceStatus;
  onOpen: () => void;
  onRemove: (friendId: string) => void;
};

function describeInvitees(count: number) {
  return count === 0 ? "Choisir des amis ou un groupe" : `${count} ${count === 1 ? "personne invitée" : "personnes invitées"}`;
}

export function HomeAudienceSection({ selectedFriends, hasUnavailableFriends, friendsStatus, onOpen, onRemove }: HomeAudienceSectionProps) {
  const summary = describeInvitees(selectedFriends.length);

  return (
    <>
      <HomeFormTile icon={Users} label="Qui invites-tu ?" value={summary} complete={selectedFriends.length > 0} accessibilityLabel={`Qui invites-tu ? ${summary}`} onPress={onOpen} />
      <Animated.View layout={LinearTransition.springify()} style={styles.chipRow}>
        {selectedFriends.map((friend) => <SelectedFriendChip key={friend.id} label={friend.pseudo} onClear={() => onRemove(friend.id)} />)}
      </Animated.View>
      {hasUnavailableFriends ? <InlineNotice text="Certains amis ne sont plus disponibles et ne seront pas invités." /> : null}
      {selectedFriends.length === 0 ? <InlineNotice text="Choisis au moins un ami pour pouvoir envoyer." /> : null}
      {friendsStatus.isFetching ? <InlineNotice text="Vérification des invités…" /> : null}
      {friendsStatus.isError ? (
        <InlineNotice tone="error" text="Impossible de vérifier tes invités. Réessaie avant d’envoyer." actionLabel="Réessayer pour les invités" onAction={() => { void friendsStatus.refetch(); }} />
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: spacing.xs }
});
