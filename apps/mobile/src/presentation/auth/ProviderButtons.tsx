import * as AppleAuthentication from "expo-apple-authentication";
import { StyleSheet, View } from "react-native";
import { Button } from "@/presentation/ui/Button";
import { Txt } from "@/presentation/ui/Txt";
import { layout, radii, spacing } from "@/shared/theme";

type ProviderButtonsProps = {
  google: { start: () => Promise<void>; isPending: boolean; isReady: boolean };
  apple: { available: boolean; busy: boolean; start: () => Promise<void> };
};

export function ProviderButtons({ google, apple }: ProviderButtonsProps) {
  const appleDisabled = apple.busy || google.isPending;

  return (
    <View style={styles.stack}>
      <Button label="Continuer avec Google" loading={google.isPending} disabled={!google.isReady || apple.busy} onPress={() => { void google.start(); }} />
      {apple.available ? (
        <View pointerEvents={appleDisabled ? "none" : "auto"} accessibilityState={{ busy: apple.busy, disabled: appleDisabled }}>
          <AppleAuthentication.AppleAuthenticationButton
            buttonType={AppleAuthentication.AppleAuthenticationButtonType.CONTINUE}
            buttonStyle={AppleAuthentication.AppleAuthenticationButtonStyle.BLACK}
            cornerRadius={radii.control}
            style={[styles.apple, apple.busy && styles.busy]}
            onPress={() => { void apple.start(); }}
          />
          {apple.busy ? <Txt variant="caption" tone="soft" accessibilityLiveRegion="polite">Connexion en cours…</Txt> : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: spacing.md },
  apple: { width: "100%", height: layout.control },
  busy: { opacity: 0.6 }
});
