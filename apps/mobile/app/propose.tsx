import { useLocalSearchParams } from "expo-router";
import { ComposerScreen } from "@/presentation/compose/ComposerScreen";

export default function ProposeRoute() {
  const { eventId } = useLocalSearchParams<{ eventId?: string }>();
  return <ComposerScreen {...(eventId === undefined ? {} : { eventId })} />;
}
