import { useState } from "react";
import { ActivityIndicator } from "react-native";
import { EventsScreen } from "@/presentation/events/EventsScreen";
import { useStaffProfile } from "@/presentation/hooks/useStaff";
import { getErrorMessage } from "@/presentation/hooks/useErrorMessage";
import { StaffHomeScreen } from "@/presentation/staff/StaffHomeScreen";
import { TodayScreen } from "@/presentation/today/TodayScreen";
import { Notice } from "@/presentation/ui/Notice";
import { Screen } from "@/presentation/ui/Screen";
import { colors } from "@/shared/theme";
import { HomeToggle, type HomeMode } from "./HomeToggle";

export function HomeScreen() {
  const staff = useStaffProfile();

  if (staff.isPending) return <Screen><ActivityIndicator color={colors.ink} /></Screen>;
  if (staff.isError) return <Screen><Notice text={getErrorMessage(staff.error)} actionLabel="Réessayer" onAction={() => { void staff.refetch(); }} /></Screen>;
  if (staff.data.staff !== null) return <StaffHomeScreen establishmentName={staff.data.staff.establishmentName} />;

  return <MemberHome />;
}

function MemberHome() {
  const [mode, setMode] = useState<HomeMode>("plans");
  const toggle = <HomeToggle mode={mode} onChange={setMode} />;

  return mode === "plans" ? <TodayScreen header={toggle} /> : <EventsScreen header={toggle} />;
}
