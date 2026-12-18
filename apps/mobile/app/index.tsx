import { Redirect } from "expo-router";
import { useAuthStore } from "@/infrastructure/storage/auth-store";
import { BootScreen } from "@/presentation/ui/BootScreen";

export default function IndexRoute() {
  const token = useAuthStore((state) => state.token);
  const hasHydrated = useAuthStore((state) => state.hasHydrated);

  if (!hasHydrated) return <BootScreen />;
  return <Redirect href={token === null ? "/auth/login" : "/today"} />;
}
