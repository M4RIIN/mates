import { QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import { View } from "react-native";
import { ReducedMotionConfig, ReduceMotion } from "react-native-reanimated";
import { queryClient } from "@/infrastructure/api/query-client";
import { useAuthStore } from "@/infrastructure/storage/auth-store";
import { useNotificationNavigation, useRegisterPushNotifications } from "@/presentation/hooks/usePushNotifications";
import { useRealtimeUpdates } from "@/presentation/hooks/useRealtimeUpdates";
import { BootScreen } from "@/presentation/ui/BootScreen";
import { SnowOverlay } from "@/presentation/ui/SnowOverlay";
import { useAppFonts } from "@/presentation/ui/fonts";
import { colors } from "@/shared/theme";

export default function RootLayout() {
  const fontsLoaded = useAppFonts();
  const token = useAuthStore((state) => state.token);
  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const isAuthenticated = hasHydrated && token !== null;
  const isGuest = hasHydrated && token === null;

  if (!fontsLoaded) return <View style={{ flex: 1, backgroundColor: colors.paper }} />;

  return (
    <QueryClientProvider client={queryClient}>
      <ReducedMotionConfig mode={ReduceMotion.System} />
      <RealtimeBridge />
      <NotificationBridge />
      <Stack screenOptions={{ headerShown: false, animation: "fade_from_bottom", animationDuration: 180, contentStyle: { backgroundColor: colors.paper } }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="s/[token]" />
        <Stack.Screen name="u/[tag]" />
        <Stack.Protected guard={isGuest}>
          <Stack.Screen name="auth/login" />
        </Stack.Protected>
        <Stack.Protected guard={isAuthenticated}>
          <Stack.Screen name="today" options={{ animation: "none" }} />
          <Stack.Screen name="plan/[id]" />
          <Stack.Screen name="propose" options={{ presentation: "modal", animation: "slide_from_bottom" }} />
          <Stack.Screen name="tickets" />
          <Stack.Screen name="ticket/[eventId]" />
          <Stack.Screen name="scan" />
          <Stack.Screen name="staff/[eventId]" />
          <Stack.Screen name="people" />
          <Stack.Screen name="me" />
        </Stack.Protected>
      </Stack>
      <SnowOverlay />
    </QueryClientProvider>
  );
}

function RealtimeBridge() {
  useRealtimeUpdates();
  return null;
}

function NotificationBridge() {
  useRegisterPushNotifications();
  useNotificationNavigation();
  return null;
}
