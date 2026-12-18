import { router } from "expo-router";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { useAddFriend, useSearchUser } from "@/presentation/hooks/useFriends";
import { getErrorMessage } from "@/presentation/hooks/useErrorMessage";
import { Button } from "@/presentation/ui/Button";
import { Field } from "@/presentation/ui/Field";
import { Initial } from "@/presentation/ui/Initial";
import { Notice } from "@/presentation/ui/Notice";
import { Txt } from "@/presentation/ui/Txt";
import { spacing } from "@/shared/theme";

const minTagLength = 7;

export function AddFriendBlock() {
  const [publicTag, setPublicTag] = useState("");
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const search = useSearchUser(publicTag);
  const addFriend = useAddFriend();
  const tag = publicTag.trim();

  async function send() {
    setError(null);
    try {
      await addFriend.mutateAsync({ publicTag: tag });
      setSentTo(search.data?.pseudo ?? tag);
      setPublicTag("");
    } catch (failure: unknown) {
      setError(getErrorMessage(failure));
    }
  }

  return (
    <View style={styles.stack}>
      <Field label="Ajouter par identifiant" value={publicTag} onChangeText={(value) => { setPublicTag(value); setSentTo(null); }} placeholder="pseudo#7647" autoCapitalize="none" autoCorrect={false} />
      {search.data ? (
        <View style={styles.found}>
          <Initial name={search.data.pseudo} size={40} />
          <View style={styles.text}>
            <Txt variant="bodyStrong">{search.data.pseudo}</Txt>
            <Txt variant="caption" tone="soft">{search.data.publicTag}</Txt>
          </View>
        </View>
      ) : null}
      {search.data === null && tag.length >= minTagLength ? <Txt variant="caption" accessibilityRole="alert">! Aucun utilisateur avec cet identifiant.</Txt> : null}
      {error !== null ? <Notice text={error} /> : null}
      {sentTo !== null ? <Txt variant="bodyStrong" accessibilityLiveRegion="polite">{`Demande envoyée à ${sentTo}. Elle doit l’accepter.`}</Txt> : null}
      <Button label="Envoyer la demande" disabled={tag.length < minTagLength || !search.data} loading={addFriend.isPending} onPress={() => { void send(); }} />
      <Button label="Montrer mon QR code" variant="link" onPress={() => router.push("/me")} />
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: spacing.md },
  found: { flexDirection: "row", alignItems: "center", gap: spacing.md },
  text: { flex: 1 }
});
