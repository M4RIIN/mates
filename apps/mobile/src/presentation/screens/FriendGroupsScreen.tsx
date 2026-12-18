import { useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { Plus, Users } from "lucide-react-native";
import { router } from "expo-router";
import { AppButton } from "@/presentation/components/AppButton";
import { CreateGroupSheet } from "@/presentation/components/CreateGroupSheet";
import { FriendGroupRow } from "@/presentation/components/FriendGroupRow";
import { GlassEmptyState } from "@/presentation/components/GlassEmptyState";
import { PageHeader } from "@/presentation/components/PageHeader";
import { Screen } from "@/presentation/components/Screen";
import { SectionHeading } from "@/presentation/components/SectionHeading";
import { StatusNote } from "@/presentation/components/StatusNote";
import { useFriendGroups } from "@/presentation/hooks/useFriends";
import { colors, spacing } from "@/shared/theme";

export function FriendGroupsScreen() {
  const [creating, setCreating] = useState(false);
  const friendGroups = useFriendGroups();
  const groups = friendGroups.data ?? [];

  return (
    <Screen>
      <PageHeader
        eyebrow="Organisation"
        title="Groupes d'amis"
        subtitle="Tes listes d’invités personnelles, à retrouver quand tu proposes une sortie."
        compact
      />
      <AppButton title="Créer un groupe" onPress={() => setCreating(true)} icon={<Plus size={20} color={colors.white} strokeWidth={3} />} />
      <View style={styles.section}>
        <SectionHeading title="Mes groupes" count={friendGroups.data !== undefined ? groups.length : undefined} />
        {friendGroups.isLoading ? <ActivityIndicator accessibilityLabel="Chargement des groupes" color={colors.primary} /> : null}
        {friendGroups.isError ? (
          <>
            <StatusNote tone="danger" alert>Impossible de charger tes groupes.</StatusNote>
            <AppButton title="Réessayer" variant="secondary" onPress={() => { void friendGroups.refetch(); }} />
          </>
        ) : null}
        {!friendGroups.isLoading && !friendGroups.isError && groups.length === 0 ? (
          <GlassEmptyState icon={Users} title="Aucun groupe" subtitle="Rassemble tes amis habituels dans une liste pour les choisir plus vite lors d’une sortie." />
        ) : null}
        {groups.map((group) => (
          <FriendGroupRow key={group.id} group={group} onPress={() => router.push({ pathname: "/friends/groups/[id]", params: { id: group.id } })} />
        ))}
      </View>
      <Text style={styles.helper}>Ouvre un groupe pour modifier ses membres. Dans Proposer, retrouve-le via « Qui invites-tu ? » ; tu peux ensuite ajuster les invités.</Text>
      <CreateGroupSheet visible={creating} onClose={() => setCreating(false)} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.sm },
  helper: { color: colors.muted, fontSize: 14, lineHeight: 20, fontWeight: "500" }
});
