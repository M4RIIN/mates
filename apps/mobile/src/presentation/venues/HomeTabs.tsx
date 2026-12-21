import { router } from "expo-router";
import { Selector } from "@/presentation/ui/Selector";

export type HomeTab = "today" | "venues";

const tabs = [
  { value: "today", label: "Mes sorties" },
  { value: "venues", label: "Établissements" }
] as const;

const routes = { today: "/today", venues: "/venues" } as const;

export function HomeTabs({ active }: { active: HomeTab }) {
  function open(tab: HomeTab) {
    if (tab !== active) router.replace(routes[tab]);
  }

  return <Selector accessibilityLabel="Rubriques" options={tabs} value={active} onChange={open} />;
}
