import { describeCountdown, planningOpensAt } from "@/domain/event/event-slot";
import { useSecondClock } from "@/presentation/hooks/useSecondClock";
import { Button } from "@/presentation/ui/Button";
import type { EstablishmentEventDto } from "@mates/shared";

export function CountdownButton({ event }: { event: EstablishmentEventDto }) {
  const now = useSecondClock();

  return <Button label={`Disponible dans ${describeCountdown(planningOpensAt(event), now)}`} compact disabled onPress={() => undefined} />;
}
