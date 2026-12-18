import { SpaceGrotesk_500Medium, SpaceGrotesk_700Bold, useFonts } from "@expo-google-fonts/space-grotesk";
import type { ComponentProps } from "react";
import { Stack } from "expo-router";
import { StyleSheet, View } from "react-native";
import { AppNavigation, ProfileHeaderButton } from "@/presentation/components/AppNavigation";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "@/infrastructure/api/query-client";
import { useAuthStore } from "@/infrastructure/storage/auth-store";
import { useNotificationNavigation, useRegisterPushNotifications } from "@/presentation/hooks/usePushNotifications";
import { useRealtimeUpdates } from "@/presentation/hooks/useRealtimeUpdates";
import { colors, fonts } from "@/shared/theme";

export default function RootLayout() {
  const [fontsLoaded] = useFonts({ SpaceGrotesk_500Medium, SpaceGrotesk_700Bold });
  const token = useAuthStore((state) => state.token);
  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const isAuthenticated = hasHydrated && token !== null;
  const isGuest = hasHydrated && token === null;

  if (!fontsLoaded) {
    return <View style={styles.shell} />;
  }

  return (
    <QueryClientProvider client={queryClient}>
      <RealtimeBridge />
      <NotificationBridge />
      <View style={styles.shell}>
        <View style={styles.content}>
          <Stack
            screenOptions={{
              headerBackTitle: "Retour",
              headerTintColor: colors.text,
              headerShadowVisible: false,
              headerTransparent: true,
              headerBlurEffect: "systemChromeMaterialDark",
              headerRight: () => isAuthenticated ? <ProfileHeaderButton /> : null,
              headerStyle: {
                backgroundColor: "transparent"
              },
              headerTitleStyle: {
                color: colors.text,
                fontFamily: fonts.display
              },
              animation: "slide_from_right",
              animationDuration: 320,
              gestureEnabled: true,
              contentStyle: {
                backgroundColor: colors.background
              }
            }}
          >
            <Stack.Screen name="index" options={{ headerShown: false }} />
            <Stack.Screen name="s/[token]" options={{ title: "Invitation", headerRight: () => null }} />
            <Stack.Screen name="u/[tag]" options={{ title: "Profil partagé", headerRight: () => null }} />
            <Stack.Protected guard={isGuest}>
              <Stack.Screen name="auth/login" options={{ headerShown: false }} />
              <Stack.Screen name="auth/register" options={{ headerShown: false }} />
            </Stack.Protected>
            <Stack.Protected guard={isAuthenticated}>
              <Stack.Screen name="home" options={modalOptions("Proposer")} />
              <Stack.Screen name="sorties" options={{ title: "Sorties", headerBackVisible: false, headerLeft: () => null }} />
              <Stack.Screen name="profile" options={modalOptions("Profil")} />
              <Stack.Screen name="friends/index" options={{ title: "Amis", headerBackVisible: false, headerLeft: () => null }} />
              <Stack.Screen name="friends/add" options={modalOptions("Ajouter un ami")} />
              <Stack.Screen name="friends/groups/index" options={{ title: "Groupes" }} />
              <Stack.Screen name="friends/groups/[id]" options={{ title: "Modifier le groupe" }} />
              <Stack.Screen name="invitations/created/index" options={{ title: "Créées" }} />
              <Stack.Screen name="invitations/created/[id]" options={{ title: "Détail" }} />
              <Stack.Screen name="invitations/received/index" options={{ title: "Reçues" }} />
              <Stack.Screen name="invitations/received/[id]" options={{ title: "Répondre" }} />
            </Stack.Protected>
          </Stack>
        </View>
        {isAuthenticated ? <AppNavigation /> : null}
      </View>
    </QueryClientProvider>
  );
}

type ScreenOptions = NonNullable<ComponentProps<typeof Stack.Screen>["options"]>;

function modalOptions(title: string): ScreenOptions {
  return { title, presentation: "modal", animation: "slide_from_bottom", headerRight: () => null, headerBackVisible: false, headerLeft: () => null };
}

const styles = StyleSheet.create({
  shell: { flex: 1, backgroundColor: colors.background },
  content: { flex: 1 }
});

function RealtimeBridge() {
  useRealtimeUpdates();
  return null;
}

function NotificationBridge() {
  useRegisterPushNotifications();
  useNotificationNavigation();
  return null;
}
