import { Check, X } from "lucide-react-native";
import { useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { PressableScale } from "@/presentation/components/PressableScale";
import { endInvitationLiveActivity, syncInvitationLiveActivity } from "@/infrastructure/live-activities/invitation-live-activity";
import { useApiClient } from "@/presentation/hooks/useApiClient";
import { getErrorMessage } from "@/presentation/hooks/useErrorMessage";
import { useRespondToInvitation } from "@/presentation/hooks/useInvitations";
import { haptics } from "@/shared/haptics";
import { colors, radii, spacing } from "@/shared/theme";

type InlineResponseActionsProps = {
  invitationId: string;
  placeName: string;
};

export function InlineResponseActions({ invitationId, placeName }: InlineResponseActionsProps) {
  const api = useApiClient();
  const respond = useRespondToInvitation(invitationId);
  const [error, setError] = useState<string | null>(null);

  async function syncLiveActivity(status: "yes" | "no") {
    try {
      if (status === "no") await endInvitationLiveActivity(invitationId);
      else await syncInvitationLiveActivity(await api.getInvitation(invitationId), { responseStatus: "yes", delayMinutes: 0 });
    } catch (failure: unknown) {
      console.warn("Failed to sync invitation live activity", failure);
    }
  }

  async function answer(status: "yes" | "no") {
    setError(null);
    try {
      await respond.mutateAsync(status === "yes" ? { status, delayMinutes: 0 } : { status });
      haptics.success();
      void syncLiveActivity(status);
    } catch (failure: unknown) {
      haptics.error();
      setError(getErrorMessage(failure));
    }
  }

  return (
    <View style={styles.wrapper}>
      <View style={styles.row}>
        <PressableScale
          accessibilityRole="button"
          accessibilityLabel={`Je viens à ${placeName}`}
          accessibilityState={{ disabled: respond.isPending, busy: respond.isPending }}
          disabled={respond.isPending}
          haptic="selection"
          containerStyle={styles.cell}
          style={[styles.button, styles.accept]}
          onPress={() => { void answer("yes"); }}
        >
          {respond.isPending ? <ActivityIndicator color={colors.onAccent} /> : <Check size={18} color={colors.onAccent} strokeWidth={3} />}
          <Text style={styles.acceptLabel}>Je viens</Text>
        </PressableScale>
        <PressableScale
          accessibilityRole="button"
          accessibilityLabel={`Pas dispo pour ${placeName}`}
          accessibilityState={{ disabled: respond.isPending }}
          disabled={respond.isPending}
          haptic="selection"
          containerStyle={styles.cell}
          style={[styles.button, styles.decline]}
          onPress={() => { void answer("no"); }}
        >
          <X size={18} color={colors.text} strokeWidth={2.6} />
          <Text style={styles.declineLabel}>Pas dispo</Text>
        </PressableScale>
      </View>
      {error !== null ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: spacing.xs },
  row: { flexDirection: "row", gap: spacing.xs },
  cell: { flex: 1 },
  button: { minHeight: 48, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: spacing.xs, borderRadius: radii.pill },
  accept: { backgroundColor: colors.primary },
  decline: { backgroundColor: "rgba(255,255,255,0.1)", borderWidth: 1, borderColor: colors.border },
  acceptLabel: { color: colors.onAccent, fontSize: 16, fontWeight: "800" },
  declineLabel: { color: colors.text, fontSize: 16, fontWeight: "700" },
  error: { color: colors.red, fontSize: 13, lineHeight: 18, fontWeight: "600" }
});
