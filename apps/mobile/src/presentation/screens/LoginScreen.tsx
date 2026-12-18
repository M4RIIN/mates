import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { router, type Href } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import Animated, { FadeInUp } from "react-native-reanimated";
import { GlassSurface } from "@/presentation/components/GlassSurface";
import { Screen } from "@/presentation/components/Screen";
import { appConfig } from "@/shared/config";
import { colors, radii, spacing, springs } from "@/shared/theme";
import { AuthErrorBanner } from "./auth/AuthErrorBanner";
import { AuthHero } from "./auth/AuthHero";
import type { AuthCallbacks, PendingProfile } from "./auth/authTypes";
import { PasswordForm } from "./auth/PasswordForm";
import { ProfileStep } from "./auth/ProfileStep";
import { ProviderButtons } from "./auth/ProviderButtons";
import { useAppleSignIn } from "./auth/useAppleSignIn";
import { useAuthFailure } from "./auth/useAuthFailure";
import { useGoogleSignIn } from "./auth/useGoogleSignIn";

WebBrowser.maybeCompleteAuthSession();

const DEFAULT_RETURN_HINT = "Après connexion, retrouve le profil partagé pour envoyer ta demande.";
const HERO_SUBTITLE = "Retrouve ton crew et lance la prochaine sortie en quelques gestes.";

type LoginScreenProps = {
  returnTo?: Href;
  returnHint?: string;
};

export function LoginScreen({ returnTo, returnHint = DEFAULT_RETURN_HINT }: LoginScreenProps = {}) {
  const [pendingProfile, setPendingProfile] = useState<PendingProfile | null>(null);
  const { failure, shakeStyle, report, clear } = useAuthFailure();

  function enterApp() {
    router.replace(returnTo ?? "/sorties");
  }

  const callbacks: AuthCallbacks = {
    onAuthenticated: enterApp,
    onProfileRequired: setPendingProfile,
    onFailure: report
  };
  const google = useGoogleSignIn(callbacks);
  const apple = useAppleSignIn(callbacks, google.isPending);

  function cancelProfile() {
    clear();
    setPendingProfile(null);
  }

  if (pendingProfile !== null) {
    return (
      <Screen contentStyle={styles.content}>
        <Animated.View style={shakeStyle}>
          <ProfileStep pending={pendingProfile} onCompleted={enterApp} onCancel={cancelProfile} onFailure={report} />
        </Animated.View>
        <AuthErrorBanner failure={failure} />
      </Screen>
    );
  }

  return (
    <Screen contentStyle={styles.content}>
      <AuthHero title="Bienvenue sur Mates" subtitle={HERO_SUBTITLE} busy={google.isPending || apple.busy} />
      {returnTo ? <Text style={styles.hint}>{returnHint}</Text> : null}
      <Animated.View entering={FadeInUp.delay(550).springify().damping(springs.gentle.damping)} style={shakeStyle}>
        <GlassSurface radius={radii.xl} elevated>
          <View style={styles.card}>
            <ProviderButtons google={google} apple={apple} />
            {appConfig.passwordAuthEnabled ? (
              <>
                <Divider label="ou avec un pseudo" />
                <PasswordForm onAuthenticated={enterApp} onFailure={report} onModeChange={clear} />
              </>
            ) : null}
          </View>
        </GlassSurface>
      </Animated.View>
      <AuthErrorBanner failure={failure} />
    </Screen>
  );
}

function Divider({ label }: { label: string }) {
  return (
    <View style={styles.divider} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View style={styles.dividerLine} />
      <Text style={styles.dividerLabel}>{label}</Text>
      <View style={styles.dividerLine} />
    </View>
  );
}

const styles = StyleSheet.create({
  content: { justifyContent: "center", gap: spacing.lg, paddingBottom: spacing.xl },
  card: { padding: spacing.lg, gap: spacing.md },
  hint: { color: colors.muted, fontSize: 14, lineHeight: 20, fontWeight: "600", textAlign: "center" },
  divider: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  dividerLine: { flex: 1, height: 1, backgroundColor: colors.hairline },
  dividerLabel: { color: colors.muted, fontSize: 13, lineHeight: 16, fontWeight: "600" }
});
