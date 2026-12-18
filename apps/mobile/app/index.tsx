import { Redirect } from "expo-router";
import { StyleSheet, View } from "react-native";
import { useAuthStore } from "@/infrastructure/storage/auth-store";
import { GlassOrb } from "@/presentation/screens/auth/GlassOrb";
import { ThinProgress } from "@/presentation/screens/auth/ThinProgress";
import { colors, spacing } from "@/shared/theme";

export default function IndexRoute() {
  const token = useAuthStore((state) => state.token);
  const hasHydrated = useAuthStore((state) => state.hasHydrated);

  if (!hasHydrated) {
    return (
      <View style={styles.loading}>
        <GlassOrb />
        <ThinProgress active />
      </View>
    );
  }

  return <Redirect href={token === null ? "/auth/login" : "/sorties"} />;
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.lg,
    backgroundColor: colors.background
  }
});
