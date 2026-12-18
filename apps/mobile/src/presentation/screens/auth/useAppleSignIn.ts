import { useEffect, useRef, useState } from "react";
import { Platform } from "react-native";
import * as AppleAuthentication from "expo-apple-authentication";
import { useApiClient } from "@/presentation/hooks/useApiClient";
import { useAuthenticateWithApple } from "@/presentation/hooks/useAuth";
import { getErrorMessage } from "@/presentation/hooks/useErrorMessage";
import { appConfig } from "@/shared/config";
import type { AuthCallbacks } from "./authTypes";

function isCancellation(error: unknown): boolean {
  return typeof error === "object" && error !== null && "code" in error && error.code === "ERR_REQUEST_CANCELED";
}

function useAppleAvailability() {
  const [available, setAvailable] = useState(false);

  useEffect(() => {
    let mounted = true;
    if (Platform.OS === "ios" && appConfig.appleAuthEnabled) {
      AppleAuthentication.isAvailableAsync()
        .then((isAvailable) => mounted && setAvailable(isAvailable))
        .catch(() => mounted && setAvailable(false));
    }
    return () => {
      mounted = false;
    };
  }, []);

  return available;
}

export function useAppleSignIn({ onAuthenticated, onProfileRequired, onFailure }: AuthCallbacks, isBlocked: boolean) {
  const api = useApiClient();
  const authenticateWithApple = useAuthenticateWithApple();
  const available = useAppleAvailability();
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);

  async function start() {
    if (busyRef.current || isBlocked) return;
    busyRef.current = true;
    setBusy(true);
    try {
      const challenge = await api.appleChallenge();
      const credential = await AppleAuthentication.signInAsync({ nonce: challenge.nonce });
      if (!credential.identityToken || !credential.authorizationCode) {
        throw new Error("Apple n’a pas renvoyé les informations de connexion. Réessaie.");
      }
      const result = await authenticateWithApple.mutateAsync({
        identityToken: credential.identityToken,
        authorizationCode: credential.authorizationCode,
        challengeToken: challenge.challengeToken
      });
      if (result.status === "authenticated") onAuthenticated();
      else onProfileRequired({ provider: "apple", profileToken: result.profileToken });
    } catch (error: unknown) {
      if (!isCancellation(error)) {
        onFailure({ title: "Connexion Apple impossible", message: getErrorMessage(error) });
      }
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }

  return { available, busy, start };
}
