import { useRef, useState } from "react";
import { ActivityIndicator, Share, StyleSheet, Text, View } from "react-native";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";
import * as Clipboard from "expo-clipboard";
import { Copy, Link2, Share2 } from "lucide-react-native";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useApiClient } from "@/presentation/hooks/useApiClient";
import { getErrorMessage } from "@/presentation/hooks/useErrorMessage";
import { PressableScale } from "@/presentation/components/PressableScale";
import { AppButton } from "./AppButton";
import { GlassDialog } from "./invitation/GlassDialog";
import { GlassPanel } from "./invitation/GlassPanel";
import { appConfig } from "@/shared/config";
import { haptics } from "@/shared/haptics";
import { colors, radii, spacing } from "@/shared/theme";

type ShareAction = "share" | "copy" | "revoke";

export function InvitationSharePanel({ id, closed }: { id: string; closed: boolean }) {
  const api = useApiClient();
  const queryClient = useQueryClient();
  const link = useQuery({ queryKey: ["invitation-share-link", id], queryFn: () => api.getInvitationShareLink(id), retry: false });
  const [action, setAction] = useState<ShareAction | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [revokeOpen, setRevokeOpen] = useState(false);
  const lock = useRef(false);
  const busy = action !== null;

  async function runExclusive(next: ShareAction, work: () => Promise<void>) {
    if (lock.current) return;
    lock.current = true;
    setAction(next);
    setError(null);
    setFeedback(null);
    try {
      await work();
    } catch (e) {
      haptics.error();
      setError(getErrorMessage(e));
    } finally {
      lock.current = false;
      setAction(null);
    }
  }

  async function resolveShareUrl() {
    let currentLink = link.data;
    // Re-sharing an older hidden-address link explicitly applies the new default.
    // Merely viewing the detail never changes an existing link's visibility.
    if (currentLink == null || (!closed && !currentLink.showAddress)) {
      currentLink = await api.enableInvitationShareLink(id);
      queryClient.setQueryData(["invitation-share-link", id], currentLink);
    }
    return `${appConfig.profileShareBaseUrl.replace(/\/$/, "")}/s/${currentLink.token}`;
  }

  function share(mode: "share" | "copy") {
    void runExclusive(mode, async () => {
      const url = await resolveShareUrl();
      if (mode === "copy") {
        await Clipboard.setStringAsync(url);
        haptics.success();
        setFeedback("Lien copié !");
        return;
      }
      await Share.share({ message: `Tu viens ? Réponds à ma sortie Mates : ${url}` });
    });
  }

  function revoke() {
    void runExclusive("revoke", async () => {
      await api.revokeInvitationShareLink(id);
      queryClient.setQueryData(["invitation-share-link", id], null);
      setRevokeOpen(false);
      setFeedback("Lien désactivé.");
    });
  }

  const description = closed
    ? "Cette sortie ne reçoit plus de réponses."
    : "Tes proches répondent sans compte. Le lien inclut le lieu, l’adresse exacte et l’heure.";
  const showActions = link.isSuccess && (!closed || link.data !== null);

  return (
    <GlassPanel tone="primary">
      <View style={styles.titleRow}>
        <Link2 size={20} color={colors.primary} strokeWidth={2.6} />
        <Text accessibilityRole="header" style={styles.title}>Inviter par lien</Text>
      </View>
      <Text style={styles.text}>{description}</Text>
      {link.isLoading ? <ActivityIndicator color={colors.primary} /> : null}
      {link.isError ? <AppButton title="Réessayer le partage" variant="secondary" onPress={() => { void link.refetch(); }} /> : null}
      {!revokeOpen && (error !== null || link.isError) ? (
        <Text accessibilityRole="alert" style={styles.error}>{error ?? getErrorMessage(link.error)}</Text>
      ) : null}
      {showActions ? (
        <Animated.View entering={FadeIn} exiting={FadeOut} style={styles.actions}>
          <View style={styles.action}>
            <AppButton title="Partager" icon={<Share2 size={18} color={colors.white} strokeWidth={2.6} />} disabled={busy} loading={action === "share"} onPress={() => share("share")} />
          </View>
          <View style={styles.action}>
            <AppButton title="Copier" variant="secondary" icon={<Copy size={18} color={colors.ink} strokeWidth={2.6} />} disabled={busy} loading={action === "copy"} onPress={() => share("copy")} />
          </View>
        </Animated.View>
      ) : null}
      {link.isSuccess && link.data !== null ? (
        <PressableScale
          accessibilityRole="button"
          accessibilityState={{ disabled: busy }}
          disabled={busy}
          style={styles.revoke}
          onPress={() => { setError(null); setRevokeOpen(true); }}
        >
          <Text style={styles.revokeText}>Désactiver le lien</Text>
        </PressableScale>
      ) : null}
      {feedback !== null ? (
        <Animated.View entering={FadeIn} exiting={FadeOut} style={styles.feedback}>
          <Text accessibilityLiveRegion="polite" style={styles.feedbackText}>{feedback}</Text>
        </Animated.View>
      ) : null}
      <GlassDialog
        open={revokeOpen}
        title="Désactiver ce lien ?"
        onClose={() => { if (!busy) setRevokeOpen(false); }}
        actions={
          <>
            <AppButton title="Désactiver le lien" loading={action === "revoke"} variant="danger" onPress={revoke} />
            <AppButton title="Garder le lien" disabled={busy} variant="secondary" onPress={() => setRevokeOpen(false)} />
          </>
        }
      >
        <Text style={styles.text}>Ce lien ne fonctionnera plus. Les réponses sont conservées.</Text>
        {error !== null ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
      </GlassDialog>
    </GlassPanel>
  );
}

const styles = StyleSheet.create({
  titleRow: { flexDirection: "row", alignItems: "center", gap: spacing.xs },
  title: { color: colors.text, fontSize: 20, lineHeight: 25, fontWeight: "800", letterSpacing: -0.4 },
  text: { color: colors.text, fontSize: 15, lineHeight: 21, fontWeight: "500" },
  actions: { flexDirection: "row", gap: spacing.sm },
  action: { flex: 1 },
  revoke: { minHeight: 44, alignItems: "center", justifyContent: "center" },
  revokeText: { color: colors.muted, fontSize: 14, fontWeight: "700", textDecorationLine: "underline" },
  feedback: { alignSelf: "flex-start", paddingHorizontal: spacing.md, paddingVertical: spacing.xs, borderRadius: radii.pill, backgroundColor: colors.greenSoft },
  feedbackText: { color: colors.green, fontSize: 14, fontWeight: "800" },
  error: { color: "#FF8A8A", fontSize: 14, lineHeight: 20, fontWeight: "600" }
});
