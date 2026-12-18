import { router, type Href } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { appConfig } from "@/shared/config";
import { Gutter } from "@/presentation/ui/Gutter";
import { Hairline } from "@/presentation/ui/Hairline";
import { Notice } from "@/presentation/ui/Notice";
import { Screen } from "@/presentation/ui/Screen";
import { Txt } from "@/presentation/ui/Txt";
import { spacing } from "@/shared/theme";
import type { AuthCallbacks, PendingProfile } from "./authTypes";
import { PasswordForm } from "./PasswordForm";
import { ProfileStep } from "./ProfileStep";
import { ProviderButtons } from "./ProviderButtons";
import { useAppleSignIn } from "./useAppleSignIn";
import { useAuthFailure } from "./useAuthFailure";
import { useGoogleSignIn } from "./useGoogleSignIn";

WebBrowser.maybeCompleteAuthSession();

type LoginScreenProps = { returnTo?: Href; returnHint?: string };

export function LoginScreen({ returnTo, returnHint }: LoginScreenProps = {}) {
  const [pendingProfile, setPendingProfile] = useState<PendingProfile | null>(null);
  const { failure, report, clear } = useAuthFailure();

  function enterApp() {
    router.replace(returnTo ?? "/today");
  }

  const callbacks: AuthCallbacks = { onAuthenticated: enterApp, onProfileRequired: setPendingProfile, onFailure: report };
  const google = useGoogleSignIn(callbacks);
  const apple = useAppleSignIn(callbacks, google.isPending);

  if (pendingProfile !== null) {
    return (
      <Screen label="Mates">
        <Gutter>
          <View style={styles.stack}>
            <ProfileStep pending={pendingProfile} onCompleted={enterApp} onCancel={() => { clear(); setPendingProfile(null); }} onFailure={report} />
            {failure !== null ? <Notice text={`${failure.title}. ${failure.message}`} /> : null}
          </View>
        </Gutter>
      </Screen>
    );
  }

  return (
    <Screen label="Mates">
      <Gutter>
        <View style={styles.stack}>
          <Txt variant="headline" accessibilityRole="header">Un lieu, une heure, tes amis.</Txt>
          {returnTo !== undefined && returnHint !== undefined ? <Txt variant="body" tone="soft">{returnHint}</Txt> : null}
        </View>
      </Gutter>
      <Gutter label="Entrer">
        <View style={styles.stack}>
          <ProviderButtons google={google} apple={apple} />
          {appConfig.passwordAuthEnabled ? (
            <>
              <Hairline strong />
              <PasswordForm onAuthenticated={enterApp} onFailure={report} onModeChange={clear} />
            </>
          ) : null}
          {failure !== null ? <Notice text={`${failure.title}. ${failure.message}`} /> : null}
        </View>
      </Gutter>
    </Screen>
  );
}

const styles = StyleSheet.create({
  stack: { gap: spacing.lg }
});
