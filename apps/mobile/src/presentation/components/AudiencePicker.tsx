import { useState } from "react";
import { ActivityIndicator, ScrollView, StyleSheet, Text } from "react-native";
import Animated, { FadeIn, FadeInDown, FadeOut } from "react-native-reanimated";
import { router } from "expo-router";
import { AppButton } from "./AppButton";
import { FriendSelectRow } from "./FriendSelectRow";
import { GlassSheetModal } from "./GlassSheetModal";
import { SelectableChip } from "./SelectableChip";
import { colors, spacing } from "@/shared/theme";

type Friend = { id: string; pseudo: string; publicTag: string };
type Group = { id: string; name: string; members: Array<{ id: string }> };

type Props = {
  groups: Group[];
  friends: Friend[];
  initialIds: string[];
  loading: boolean;
  failed: boolean;
  groupsFailed: boolean;
  groupsLoading: boolean;
  onRetry: () => void;
  onClose: () => void;
  onConfirm: (ids: string[]) => void;
};

const maxInvitees = 100;

function hasSameIds(left: string[], right: string[]) {
  return left.length === right.length && left.every((id) => right.includes(id));
}

export function AudiencePicker({ groups, friends, initialIds, loading, failed, groupsFailed, groupsLoading, onRetry, onClose, onConfirm }: Props) {
  const [draftIds, setDraftIds] = useState(initialIds);
  const validIds = friends.filter((friend) => draftIds.includes(friend.id)).map((friend) => friend.id);
  const allIds = friends.map((friend) => friend.id);
  const groupsWithMembers = groups
    .map((group) => ({ group, memberIds: friends.filter((friend) => group.members.some((member) => member.id === friend.id)).map((friend) => friend.id) }))
    .filter((entry) => entry.memberIds.length > 0);
  const hasFriends = !failed && !loading && friends.length > 0;
  const canConfirm = !failed && !loading && validIds.length > 0 && validIds.length <= maxInvitees;

  function toggleFriend(id: string) {
    setDraftIds((ids) => (ids.includes(id) ? ids.filter((current) => current !== id) : [...ids, id]));
  }

  return (
    <GlassSheetModal title="Qui invites-tu ?" closeLabel="Annuler la sélection" onDismiss={onClose}>
      {(dismiss) => (
        <>
          {loading ? <ActivityIndicator accessibilityLabel="Chargement des amis" color={colors.primary} /> : null}
          {failed ? (
            <Animated.View entering={FadeIn} style={styles.block}>
              <Text accessibilityRole="alert" style={styles.body}>Impossible de charger tes amis.</Text>
              <AppButton title="Réessayer" onPress={onRetry} />
            </Animated.View>
          ) : null}
          {!failed && !loading && friends.length === 0 ? (
            <Animated.View entering={FadeIn} style={styles.block}>
              <Text style={styles.body}>Ajoute un ami pour proposer ta première sortie.</Text>
              <AppButton title="Ajouter un ami" onPress={() => dismiss(() => { onClose(); router.push("/friends/add"); })} />
            </Animated.View>
          ) : null}
          {hasFriends ? (
            <>
              <Animated.View entering={FadeInDown} style={styles.quickPicks}>
                <Text style={styles.sectionTitle}>Sélection rapide</Text>
                <ScrollView horizontal keyboardShouldPersistTaps="handled" showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
                  <SelectableChip label={`Tous · ${friends.length}`} accessibilityLabel={`Tous mes amis, ${friends.length}`} selected={hasSameIds(validIds, allIds)} onPress={() => setDraftIds(allIds)} />
                  {groupsWithMembers.map(({ group, memberIds }) => (
                    <SelectableChip key={group.id} label={`${group.name} · ${memberIds.length}`} selected={hasSameIds(validIds, memberIds)} onPress={() => setDraftIds(memberIds)} />
                  ))}
                </ScrollView>
                {groupsLoading ? <ActivityIndicator accessibilityLabel="Chargement des groupes" color={colors.primary} /> : null}
                {groupsFailed ? (
                  <Animated.View entering={FadeIn} exiting={FadeOut} style={styles.block}>
                    <Text style={styles.body}>Les groupes n’ont pas pu être chargés. Tu peux choisir tes amis individuellement.</Text>
                    <AppButton title="Réessayer les groupes" variant="secondary" onPress={onRetry} />
                  </Animated.View>
                ) : null}
              </Animated.View>
              <Text style={styles.sectionTitle}>Mes amis · {validIds.length} sélectionné(s)</Text>
              <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} style={styles.scroll} contentContainerStyle={styles.list}>
                {friends.map((friend, index) => (
                  <FriendSelectRow
                    key={friend.id}
                    pseudo={friend.pseudo}
                    publicTag={friend.publicTag}
                    checked={validIds.includes(friend.id)}
                    index={index}
                    onToggle={() => toggleFriend(friend.id)}
                  />
                ))}
              </ScrollView>
            </>
          ) : null}
          {validIds.length > maxInvitees ? <Text accessibilityRole="alert" style={styles.body}>Choisis au maximum 100 invités.</Text> : null}
          <AppButton title={`Valider · ${validIds.length} invité(s)`} disabled={!canConfirm} onPress={() => dismiss(() => onConfirm(validIds))} />
        </>
      )}
    </GlassSheetModal>
  );
}

const styles = StyleSheet.create({
  block: { gap: spacing.sm },
  quickPicks: { gap: spacing.sm },
  chipRow: { gap: spacing.xs, paddingVertical: spacing.xxs },
  scroll: { flexShrink: 1 },
  list: { gap: spacing.xs, paddingBottom: spacing.xs },
  sectionTitle: { color: colors.muted, fontSize: 13, lineHeight: 16, fontWeight: "700", letterSpacing: 0.4, textTransform: "uppercase" },
  body: { color: colors.muted, fontSize: 15, lineHeight: 21, fontWeight: "500" }
});
