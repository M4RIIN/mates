import * as AppleAuthentication from "expo-apple-authentication";
import { StyleSheet, Text, View } from "react-native";
import { AppButton } from "@/presentation/components/AppButton";
import { colors, radii, spacing } from "@/shared/theme";

type ProviderButtonsProps = {
  google: { start: () => Promise<void>; isPending: boolean; isReady: boolean };
  apple: { available: boolean; busy: boolean; start: () => Promise<void> };
};

export function ProviderButtons({ google, apple }: ProviderButtonsProps) {
  const isAppleDisabled = apple.busy || google.isPending;

  return (
    <View style={styles.stack}>
      <AppButton
        title="Continuer avec Google"
        onPress={() => void google.start()}
        loading={google.isPending}
        disabled={!google.isReady || apple.busy}
      />
      {apple.available ? (
        <View
          pointerEvents={isAppleDisabled ? "none" : "auto"}
          accessibilityState={{ busy: apple.busy, disabled: isAppleDisabled }}
        >
          <AppleAuthentication.AppleAuthenticationButton
            buttonType={AppleAuthentication.AppleAuthenticationButtonType.CONTINUE}
            buttonStyle={AppleAuthentication.AppleAuthenticationButtonStyle.WHITE}
            cornerRadius={radii.lg}
            style={[styles.appleButton, apple.busy ? styles.appleBusy : null]}
            onPress={() => void apple.start()}
          />
          {apple.busy ? (
            <Text accessibilityLiveRegion="polite" style={styles.busyHint}>
              Connexion en cours…
            </Text>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: spacing.sm },
  appleButton: { width: "100%", height: 56 },
  appleBusy: { opacity: 0.6 },
  busyHint: { color: colors.muted, fontSize: 13, lineHeight: 18, fontWeight: "600", textAlign: "center", marginTop: spacing.xs }
});
