import { useState } from "react";
import { Alert, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { QrCode, UserPlus } from "lucide-react-native";
import { AppButton } from "@/presentation/components/AppButton";
import { FriendRow } from "@/presentation/components/FriendRow";
import { PageHeader } from "@/presentation/components/PageHeader";
import { Screen } from "@/presentation/components/Screen";
import { StatusNote } from "@/presentation/components/StatusNote";
import { TextField } from "@/presentation/components/TextField";
import { useAddFriend, useSearchUser } from "@/presentation/hooks/useFriends";
import { getErrorMessage } from "@/presentation/hooks/useErrorMessage";
import { colors, spacing } from "@/shared/theme";

export function AddFriendScreen() {
  const [publicTag, setPublicTag] = useState("");
  const search = useSearchUser(publicTag);
  const addFriend = useAddFriend();

  async function submit() {
    try {
      await addFriend.mutateAsync({ publicTag: publicTag.trim() });
      Alert.alert("Demande envoyée", "Ton ami recevra une notification et devra accepter la demande.");
      router.back();
    } catch (error: unknown) {
      Alert.alert("Envoi impossible", getErrorMessage(error));
    }
  }

  return (
    <Screen dock={false}>
      <PageHeader eyebrow="Nouveau contact" title="Ajouter un ami" subtitle="Recherche par identifiant public." compact />
      <TextField label="Identifiant public" value={publicTag} onChangeText={setPublicTag} placeholder="pseudo#7647" autoCorrect={false} />
      <View style={styles.result}>
        {search.data !== undefined && search.data !== null ? (
          <FriendRow key={search.data.id} pseudo={search.data.pseudo} publicTag={search.data.publicTag} highlighted />
        ) : null}
        {search.data === null ? <StatusNote tone="danger">Aucun utilisateur trouvé.</StatusNote> : null}
      </View>
      <AppButton
        title="Envoyer la demande"
        onPress={submit}
        loading={addFriend.isPending}
        disabled={publicTag.trim().length < 7}
        icon={<UserPlus size={18} color={colors.white} strokeWidth={3} />}
      />
      <AppButton
        title="Afficher mon QR code"
        variant="secondary"
        onPress={() => router.push("/profile")}
        icon={<QrCode size={18} color={colors.text} strokeWidth={2.6} />}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  result: { minHeight: 80, gap: spacing.sm, justifyContent: "center" }
});
