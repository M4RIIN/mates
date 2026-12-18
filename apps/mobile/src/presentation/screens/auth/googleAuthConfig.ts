import { Platform } from "react-native";
import { appConfig } from "@/shared/config";

export const GOOGLE_CLIENT_ID_PLACEHOLDER = "missing-google-client-id.apps.googleusercontent.com";

export function getGoogleClientIdForPlatform(): string | undefined {
  if (Platform.OS === "ios") {
    return appConfig.googleIosClientId;
  }

  if (Platform.OS === "android") {
    return appConfig.googleAndroidClientId;
  }

  return appConfig.googleWebClientId;
}

function getGoogleUrlScheme(clientId: string): string {
  return `com.googleusercontent.apps.${clientId.replace(".apps.googleusercontent.com", "")}`;
}

export function getGoogleRedirectUriForPlatform(): string | undefined {
  if (Platform.OS === "ios" && appConfig.googleIosClientId !== undefined) {
    return `${getGoogleUrlScheme(appConfig.googleIosClientId)}:/oauthredirect`;
  }

  return undefined;
}
