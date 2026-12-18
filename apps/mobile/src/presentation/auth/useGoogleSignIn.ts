import { useEffect, useRef } from "react";
import * as Google from "expo-auth-session/providers/google";
import { useAuthenticateWithGoogle } from "@/presentation/hooks/useAuth";
import { getErrorMessage } from "@/presentation/hooks/useErrorMessage";
import { appConfig } from "@/shared/config";
import type { AuthCallbacks } from "./authTypes";
import {
  getGoogleClientIdForPlatform,
  getGoogleRedirectUriForPlatform,
  GOOGLE_CLIENT_ID_PLACEHOLDER
} from "./googleAuthConfig";

const FAILURE_TITLE = "Connexion Google impossible";

function useGoogleAuthRequest() {
  const redirectUri = getGoogleRedirectUriForPlatform();
  const clientIds = {
    webClientId: appConfig.googleWebClientId ?? GOOGLE_CLIENT_ID_PLACEHOLDER,
    iosClientId: appConfig.googleIosClientId ?? GOOGLE_CLIENT_ID_PLACEHOLDER,
    androidClientId: appConfig.googleAndroidClientId ?? GOOGLE_CLIENT_ID_PLACEHOLDER,
    selectAccount: true
  };

  return Google.useIdTokenAuthRequest(
    redirectUri === undefined ? clientIds : { ...clientIds, redirectUri },
    redirectUri === undefined ? {} : { native: redirectUri }
  );
}

export function useGoogleSignIn({ onAuthenticated, onProfileRequired, onFailure }: AuthCallbacks) {
  const authenticateWithGoogle = useAuthenticateWithGoogle();
  const [request, response, promptAsync] = useGoogleAuthRequest();
  const handledResponseRef = useRef<string | null>(null);
  const isConfigured = getGoogleClientIdForPlatform() !== undefined;

  async function authenticate(idToken: string) {
    try {
      const result = await authenticateWithGoogle.mutateAsync({ idToken });
      if (result.status === "authenticated") {
        onAuthenticated();
        return;
      }
      onProfileRequired({ provider: "google", idToken });
    } catch (error: unknown) {
      onFailure({ title: FAILURE_TITLE, message: getErrorMessage(error) });
    }
  }

  useEffect(() => {
    if (response === null) {
      return;
    }

    const responseKey = response.type === "success" || response.type === "error" ? response.url : response.type;
    if (handledResponseRef.current === responseKey) {
      return;
    }
    handledResponseRef.current = responseKey;

    if (response.type === "success") {
      const idToken = response.params.id_token;
      if (idToken === undefined || idToken.length === 0) {
        onFailure({ title: FAILURE_TITLE, message: "Google n’a pas renvoyé de jeton d’identité." });
        return;
      }
      void authenticate(idToken);
      return;
    }

    if (response.type === "error") {
      onFailure({ title: FAILURE_TITLE, message: response.error?.message ?? "La connexion Google a échoué." });
    }
  }, [response]);

  async function start() {
    if (!isConfigured) {
      onFailure({
        title: "Google non configuré",
        message: "Ajoute l’identifiant client OAuth Google dans le fichier .env mobile."
      });
      return;
    }
    await promptAsync();
  }

  return { start, isPending: authenticateWithGoogle.isPending, isReady: request !== null };
}
