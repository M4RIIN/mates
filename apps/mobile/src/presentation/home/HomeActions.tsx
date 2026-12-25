import { router } from "expo-router";
import { StyleSheet } from "react-native";
import { useAuthStore } from "@/infrastructure/storage/auth-store";
import { useStaffProfile } from "@/presentation/hooks/useStaff";
import { useReceivedFriendRequests } from "@/presentation/hooks/useFriends";
import { Initial } from "@/presentation/ui/Initial";
import { Tap } from "@/presentation/ui/Tap";
import { Txt } from "@/presentation/ui/Txt";
import { spacing } from "@/shared/theme";

export function HomeActions() {
  const me = useAuthStore((state) => state.user);
  const requests = useReceivedFriendRequests();
  const friendRequests = requests.data?.length ?? 0;
  const isStaff = useStaffProfile().data?.staff != null;

  return (
    <>
      {isStaff ? (
        <Tap accessibilityRole="button" accessibilityLabel="Scanner les places" onPress={() => router.push("/scan")} style={styles.action}>
          {(pressed) => <Txt variant="label" tone={pressed ? "soft" : "ink"}>Scanner</Txt>}
        </Tap>
      ) : null}
      <Tap accessibilityRole="button" accessibilityLabel={friendRequests > 0 ? `Amis, ${friendRequests} demandes` : "Amis"} onPress={() => router.push("/people")} style={styles.action}>
        {(pressed) => <Txt variant="label" tone={pressed ? "soft" : "ink"}>{friendRequests > 0 ? `Amis +${friendRequests}` : "Amis"}</Txt>}
      </Tap>
      <Tap accessibilityRole="button" accessibilityLabel="Mon profil" onPress={() => router.push("/me")}>
        {() => <Initial name={me?.pseudo ?? "?"} size={36} filled />}
      </Tap>
    </>
  );
}

const styles = StyleSheet.create({
  action: { minHeight: 44, justifyContent: "center", paddingHorizontal: spacing.xs }
});
