import * as Clipboard from "expo-clipboard";
import { useRef, useState } from "react";
import { Share, StyleSheet, View } from "react-native";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useApiClient } from "@/presentation/hooks/useApiClient";
import { getErrorMessage } from "@/presentation/hooks/useErrorMessage";
import { Button } from "@/presentation/ui/Button";
import { Notice } from "@/presentation/ui/Notice";
import { Txt } from "@/presentation/ui/Txt";
import { appConfig } from "@/shared/config";
import { haptics } from "@/shared/haptics";
import { spacing } from "@/shared/theme";

type ShareAction = "share" | "copy" | "revoke";

export function SharePanel({ id, closed }: { id: string; closed: boolean }) {
  const api = useApiClient();
  const queryClient = useQueryClient();
  const link = useQuery({ queryKey: ["invitation-share-link", id], queryFn: () => api.getInvitationShareLink(id), retry: false });
  const [action, setAction] = useState<ShareAction | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [confirmingRevoke, setConfirmingRevoke] = useState(false);
  const lock = useRef(false);
  const busy = action !== null;
  const active = link.isSuccess && link.data !== null;

  async function runExclusive(next: ShareAction, work: () => Promise<void>) {
    if (lock.current) return;
    lock.current = true;
    setAction(next);
    setError(null);
    setFeedback(null);
    try {
      await work();
    } catch (failure: unknown) {
      haptics.error();
      setError(getErrorMessage(failure));
    } finally {
      lock.current = false;
      setAction(null);
    }
  }

  async function resolveShareUrl() {
    let current = link.data;
    if (current == null || (!closed && !current.showAddress)) {
      current = await api.enableInvitationShareLink(id);
      queryClient.setQueryData(["invitation-share-link", id], current);
    }
    return `${appConfig.profileShareBaseUrl.replace(/\/$/, "")}/s/${current.token}`;
  }

  function share(mode: "share" | "copy") {
    void runExclusive(mode, async () => {
      const url = await resolveShareUrl();
      if (mode === "copy") {
        await Clipboard.setStringAsync(url);
        haptics.success();
        setFeedback("Lien copié.");
        return;
      }
      await Share.share({ message: `Tu viens ? Réponds à ma sortie Mates : ${url}` });
    });
  }

  function revoke() {
    void runExclusive("revoke", async () => {
      await api.revokeInvitationShareLink(id);
      queryClient.setQueryData(["invitation-share-link", id], null);
      setConfirmingRevoke(false);
      setFeedback("Lien désactivé. Les réponses déjà reçues sont conservées.");
    });
  }

  if (closed && !active) return null;

  return (
    <View style={styles.stack}>
      <Txt variant="body" tone="soft">
        {closed ? "Cette sortie ne reçoit plus de réponses." : "Ceux qui ouvrent le lien répondent sans compte. Il contient le lieu, l’adresse exacte et l’heure. Quiconque l’a peut répondre : désactive-le pour l’arrêter."}
      </Txt>
      {link.isError ? <Notice text={getErrorMessage(link.error)} actionLabel="Réessayer" onAction={() => { void link.refetch(); }} /> : null}
      {error !== null ? <Notice text={error} /> : null}
      {link.isSuccess && !closed ? (
        <View style={styles.pair}>
          <View style={styles.half}><Button label="Partager" loading={action === "share"} disabled={busy} onPress={() => share("share")} /></View>
          <View style={styles.half}><Button label="Copier" variant="outline" loading={action === "copy"} disabled={busy} onPress={() => share("copy")} /></View>
        </View>
      ) : null}
      {feedback !== null ? <Txt variant="bodyStrong" accessibilityLiveRegion="polite">{feedback}</Txt> : null}
      {active && !confirmingRevoke ? <Button label="Désactiver le lien" variant="link" disabled={busy} onPress={() => setConfirmingRevoke(true)} /> : null}
      {confirmingRevoke ? (
        <View style={styles.stack}>
          <Txt variant="bodyStrong">Désactiver ce lien ? Il ne fonctionnera plus pour personne.</Txt>
          <View style={styles.pair}>
            <View style={styles.half}><Button label="Garder" variant="outline" disabled={busy} onPress={() => setConfirmingRevoke(false)} /></View>
            <View style={styles.half}><Button label="Désactiver" loading={action === "revoke"} onPress={revoke} /></View>
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: spacing.md },
  pair: { flexDirection: "row", gap: spacing.md },
  half: { flex: 1 }
});
