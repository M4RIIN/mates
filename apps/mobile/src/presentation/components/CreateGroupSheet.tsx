import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, KeyboardAvoidingView, Modal, Platform, ScrollView, StyleSheet, Text, View, type ScrollViewInstance } from "react-native";
import Animated, { FadeIn, SlideInDown } from "react-native-reanimated";
import { router } from "expo-router";
import { UserPlus } from "lucide-react-native";
import { AppButton } from "@/presentation/components/AppButton";
import { FriendPicker } from "@/presentation/components/FriendPicker";
import { GlassEmptyState } from "@/presentation/components/GlassEmptyState";
import { GlassSurface } from "@/presentation/components/GlassSurface";
import { StatusNote } from "@/presentation/components/StatusNote";
import { TextField } from "@/presentation/components/TextField";
import { getErrorMessage } from "@/presentation/hooks/useErrorMessage";
import { useCreateFriendGroup, useFriends } from "@/presentation/hooks/useFriends";
import { colors, radii, spacing, springs } from "@/shared/theme";

const maxMembers = 100;

type CreateGroupSheetProps = {
  visible: boolean;
  onClose: () => void;
};

function selectionLabel(count: number) {
  return `${count} ${count > 1 ? "amis sélectionnés" : "ami sélectionné"}`;
}

export function CreateGroupSheet({ visible, onClose }: CreateGroupSheetProps) {
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [selectedMemberIds, setSelectedMemberIds] = useState<string[]>([]);
  const sending = useRef(false);
  const body = useRef<ScrollViewInstance>(null);
  const friends = useFriends();
  const createFriendGroup = useCreateFriendGroup();

  const validIds = (friends.data ?? []).filter((friend) => selectedMemberIds.includes(friend.id)).map((friend) => friend.id);
  const selectedCount = validIds.length;
  const cannotSubmit = !name.trim() || selectedCount === 0 || selectedCount > maxMembers || friends.isFetching || friends.isError;

  useEffect(() => {
    if (visible) setError(null);
  }, [visible]);

  useEffect(() => {
    if (error) body.current?.scrollTo({ y: 0, animated: false });
  }, [error]);

  async function submit() {
    if (sending.current || cannotSubmit) return;
    sending.current = true;
    setError(null);
    try {
      await createFriendGroup.mutateAsync({ name: name.trim(), memberUserIds: validIds });
      setName("");
      setSelectedMemberIds([]);
      onClose();
    } catch (cause: unknown) {
      setError(getErrorMessage(cause));
    } finally {
      sending.current = false;
    }
  }

  function close() {
    if (!sending.current) onClose();
  }

  function toggleMember(userId: string) {
    setSelectedMemberIds((current) =>
      current.includes(userId) ? current.filter((entry) => entry !== userId) : [...current, userId]
    );
  }

  function goAddFriend() {
    close();
    router.push("/friends/add");
  }

  return (
    <Modal transparent visible={visible} animationType="fade" onRequestClose={close}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={styles.scrim}>
        <Animated.View entering={SlideInDown.springify().damping(springs.morph.damping)} style={styles.sheetArea}>
          <GlassSurface radius={radii.xl} elevated intensity={70} style={styles.sheet}>
            <View accessibilityViewIsModal style={styles.sheetContent}>
              <View style={styles.grabber} />
              <Text accessibilityRole="header" style={styles.title}>Créer un groupe</Text>
              <ScrollView ref={body} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
                {error ? <StatusNote tone="danger" alert>{error}</StatusNote> : null}
                <Text style={styles.helper}>Cette liste est personnelle : tes amis ne rejoignent pas un espace partagé.</Text>
                <TextField label="Nom du groupe" accessibilityLabel="Nom du groupe" value={name} onChangeText={setName} maxLength={48} editable={!createFriendGroup.isPending} placeholder="Ex. : Foot, proches, collègues" />
                <Text accessibilityLiveRegion="polite" style={styles.counter}>{selectionLabel(selectedCount)}</Text>
                {friends.isFetching && !friends.isLoading ? <Text style={styles.helper}>Vérification des amis…</Text> : null}
                {!friends.isLoading && !friends.isError && selectedMemberIds.length > selectedCount ? (
                  <StatusNote tone="warm" alert>Certains amis ne sont plus disponibles et ont été retirés de la sélection.</StatusNote>
                ) : null}
                {friends.isLoading ? <ActivityIndicator accessibilityLabel="Chargement des amis" color={colors.primary} /> : null}
                {friends.isError ? (
                  <>
                    <StatusNote tone="danger" alert>Impossible de charger tes amis.</StatusNote>
                    <AppButton title="Réessayer les amis" variant="secondary" onPress={() => { void friends.refetch(); }} />
                  </>
                ) : null}
                {!friends.isLoading && !friends.isError && friends.data?.length === 0 ? (
                  <>
                    <GlassEmptyState icon={UserPlus} title="Ajoute ton premier ami" subtitle="Il te faut au moins un ami pour créer une liste d’invités." />
                    <AppButton title="Ajouter un ami" onPress={goAddFriend} />
                  </>
                ) : null}
                {!friends.isError && friends.data !== undefined ? (
                  <FriendPicker friends={friends.data} selectedIds={validIds} onToggle={toggleMember} disabled={createFriendGroup.isPending} />
                ) : null}
                {selectedCount > maxMembers ? <StatusNote tone="danger" alert>Choisis au maximum 100 amis.</StatusNote> : null}
              </ScrollView>
              <View style={styles.actions}>
                <AppButton title="Créer le groupe" onPress={submit} loading={createFriendGroup.isPending} disabled={cannotSubmit} />
                <AppButton title="Annuler" variant="secondary" disabled={createFriendGroup.isPending} onPress={close} />
              </View>
            </View>
          </GlassSurface>
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: { flex: 1, justifyContent: "flex-end", backgroundColor: colors.scrim },
  sheetArea: { width: "100%", maxWidth: 600, alignSelf: "center", maxHeight: "92%", padding: spacing.sm },
  sheet: { backgroundColor: "rgba(10, 10, 13, 0.78)" },
  sheetContent: { padding: spacing.md, gap: spacing.sm },
  grabber: { alignSelf: "center", width: 40, height: 5, borderRadius: 3, backgroundColor: colors.borderStrong },
  title: { color: colors.text, fontSize: 24, lineHeight: 30, fontWeight: "800", letterSpacing: -0.5 },
  content: { gap: spacing.sm, paddingBottom: spacing.sm },
  helper: { color: colors.muted, fontSize: 14, lineHeight: 20, fontWeight: "500" },
  counter: { color: colors.text, fontSize: 14, fontWeight: "700" },
  actions: { gap: spacing.sm }
});
