import { router } from "expo-router";
import { Button } from "@/presentation/ui/Button";
import { Gutter } from "@/presentation/ui/Gutter";
import { Screen } from "@/presentation/ui/Screen";
import { Txt } from "@/presentation/ui/Txt";

export function ExistingPlanNotice({ planId, label }: { planId: string; label: string }) {
  return (
    <Screen back label={label}>
      <Gutter><Txt variant="headline" accessibilityRole="header">Un plan est déjà ouvert.</Txt></Gutter>
      <Gutter>
        <Txt variant="body" tone="soft">Tu ne peux organiser qu’une sortie à la fois. Termine ou annule celle-ci pour en proposer une autre.</Txt>
        <Button label="Ouvrir mon plan" onPress={() => router.replace({ pathname: "/plan/[id]", params: { id: planId } })} />
      </Gutter>
    </Screen>
  );
}
