import { AlertCircle } from "lucide-react-native";
import { StyleSheet, Text, View } from "react-native";
import Animated, { FadeInDown, FadeOutUp, LinearTransition } from "react-native-reanimated";
import { GlassSurface } from "@/presentation/components/GlassSurface";
import { colors, radii, spacing } from "@/shared/theme";
import type { AuthFailure } from "./authTypes";

export function AuthErrorBanner({ failure }: { failure: AuthFailure | null }) {
  if (failure === null) {
    return null;
  }

  return (
    <Animated.View entering={FadeInDown.springify().damping(16)} exiting={FadeOutUp.duration(160)} layout={LinearTransition}>
      <GlassSurface tone="danger" radius={radii.md}>
        <View accessibilityRole="alert" accessibilityLiveRegion="assertive" style={styles.row}>
          <AlertCircle size={20} color={colors.red} strokeWidth={2.5} />
          <View style={styles.copy}>
            <Text style={styles.title}>{failure.title}</Text>
            <Text style={styles.message}>{failure.message}</Text>
          </View>
        </View>
      </GlassSurface>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "flex-start", gap: spacing.sm, padding: spacing.md },
  copy: { flex: 1, gap: 2 },
  title: { color: colors.ink, fontSize: 15, lineHeight: 20, fontWeight: "800" },
  message: { color: colors.ink, fontSize: 14, lineHeight: 20, fontWeight: "500" }
});
