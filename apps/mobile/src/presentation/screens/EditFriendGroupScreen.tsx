import { useEffect, useState } from "react";
import { ActivityIndicator, Alert, StyleSheet, Text, View } from "react-native";
import { Check, UserPlus, Users } from "lucide-react-native";
import { router } from "expo-router";
import { AppButton } from "@/presentation/components/AppButton";
import { FriendPicker } from "@/presentation/components/FriendPicker";
import { GlassEmptyState } from "@/presentation/components/GlassEmptyState";
import { PageHeader } from "@/presentation/components/PageHeader";
import { Screen } from "@/presentation/components/Screen";
import { StatusNote } from "@/presentation/components/StatusNote";
import { getErrorMessage } from "@/presentation/hooks/useErrorMessage";
import { useFriendGroups, useFriends, useUpdateFriendGroupMembers } from "@/presentation/hooks/useFriends";
import { useRouteId } from "@/presentation/hooks/useRouteId";
import { colors, spacing } from "@/shared/theme";

const maxMembers = 100;

export function EditFriendGroupScreen() {
  const id = useRouteId();
  const friends = useFriends();
  const friendGroups = useFriendGroups();
  const updateFriendGroupMembers = useUpdateFriendGroupMembers(id ?? "");
  const group = friendGroups.data?.find((entry) => entry.id === id);
  const [selectedMemberIds, setSelectedMemberIds] = useState<string[]>([]);
  const count = selectedMemberIds.length;

  useEffect(() => {
    if (group !== undefined && friends.data !== undefined) {
      const activeFriendIds = new Set(friends.data.map((friend) => friend.id));
      setSelectedMemberIds(group.members.map((member) => member.id).filter((memberId) => activeFriendIds.has(memberId)));
    }
  }, [friends.data, group]);

  async function submit() {
    if (id === undefined || group === undefined) {
      return;
    }

    if (count === 0) {
      Alert.alert("Groupe vide", "Garde au moins un ami dans ce groupe.");
      return;
    }

    try {
      await updateFriendGroupMembers.mutateAsync({
        memberUserIds: selectedMemberIds
      });
      router.back();
    } catch (error: unknown) {
      Alert.alert("Mise à jour impossible", getErrorMessage(error));
    }
  }

  function toggleMember(userId: string) {
    setSelectedMemberIds((current) =>
      current.includes(userId) ? current.filter((entry) => entry !== userId) : [...current, userId]
    );
  }

  return (
    <Screen>
      <PageHeader
        eyebrow="Organisation"
        title={group?.name ?? "Groupe"}
        subtitle="Ta liste d’invités personnelle. Ajoute ou retire des amis pour tes prochaines sorties."
        compact
      />
      {friendGroups.isLoading || friends.isLoading ? <ActivityIndicator color={colors.primary} /> : null}
      {friendGroups.isError || friends.isError ? (
        <View style={styles.section}>
          <StatusNote tone="danger" alert>Impossible de charger le groupe ou tes amis.</StatusNote>
          <AppButton title="Réessayer" variant="secondary" onPress={() => { void friendGroups.refetch(); void friends.refetch(); }} />
        </View>
      ) : null}
      {group === undefined && !friendGroups.isLoading && !friendGroups.isError ? (
        <GlassEmptyState icon={Users} title="Groupe introuvable" subtitle="Ce groupe n'existe plus ou n'est plus accessible." />
      ) : null}
      {group !== undefined ? (
        <View style={styles.section}>
          <Text accessibilityLiveRegion="polite" style={styles.counter}>{count} {count > 1 ? "amis dans ce groupe" : "ami dans ce groupe"}</Text>
          {friends.data !== undefined ? (
            <FriendPicker friends={friends.data} selectedIds={selectedMemberIds} onToggle={toggleMember} disabled={updateFriendGroupMembers.isPending} />
          ) : null}
          {friends.data?.length === 0 ? (
            <>
              <GlassEmptyState icon={UserPlus} title="Aucun ami" subtitle="Ajoute des amis avant de modifier ce groupe." />
              <AppButton title="Ajouter un ami" onPress={() => router.push("/friends/add")} />
            </>
          ) : null}
          <AppButton
            title="Enregistrer"
            onPress={submit}
            loading={updateFriendGroupMembers.isPending}
            disabled={count === 0 || count > maxMembers || friends.isFetching || friends.isError || friendGroups.isError}
            icon={<Check size={18} color={colors.white} strokeWidth={3} />}
          />
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.sm },
  counter: { color: colors.text, fontSize: 14, fontWeight: "700" }
});
