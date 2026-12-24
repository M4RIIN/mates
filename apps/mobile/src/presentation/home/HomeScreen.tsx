import { useState } from "react";
import { EventsScreen } from "@/presentation/events/EventsScreen";
import { TodayScreen } from "@/presentation/today/TodayScreen";
import { HomeToggle, type HomeMode } from "./HomeToggle";

export function HomeScreen() {
  const [mode, setMode] = useState<HomeMode>("plans");
  const toggle = <HomeToggle mode={mode} onChange={setMode} />;

  return mode === "plans" ? <TodayScreen header={toggle} /> : <EventsScreen header={toggle} />;
}
