import { router, usePathname } from "expo-router";
import { CalendarDays, Plus, Users, UserRound } from "lucide-react-native";
import { useEffect, useState } from "react";
import { Keyboard, StyleSheet, Text, View, type LayoutChangeEvent } from "react-native";
import Animated, { interpolate, useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { countPendingInvitations } from "@/domain/invitation/status";
import { GlassSurface } from "@/presentation/components/GlassSurface";
import { PressableScale } from "@/presentation/components/PressableScale";
import { useReceivedInvitations } from "@/presentation/hooks/useInvitations";
import { useReceivedFriendRequests } from "@/presentation/hooks/useFriends";
import { useInvitationClock } from "@/presentation/hooks/useInvitationClock";
import { haptics } from "@/shared/haptics";
import { colors, layout, radii, shadows, spacing, springs } from "@/shared/theme";

const barPadding = 6;
const composeSize = 60;
const modalPaths = ["/home", "/profile", "/friends/add"];

export function ProfileHeaderButton() {
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel="Ouvrir mon profil"
      pressedScale={0.9}
      onPress={() => { Keyboard.dismiss(); router.push("/profile"); }}
    >
      <GlassSurface radius={radii.pill} interactive style={styles.profile}>
        <UserRound size={19} color={colors.text} strokeWidth={2.2} />
      </GlassSurface>
    </PressableScale>
  );
}

function useTabItems() {
  const pathname = usePathname();
  const invitations = useReceivedInvitations();
  const requests = useReceivedFriendRequests();
  const now = useInvitationClock();
  return [
    { label: "Sorties", href: "/sorties", icon: CalendarDays,
      active: pathname === "/sorties" || pathname.startsWith("/invitations/"),
      count: countPendingInvitations(invitations.data, now), countNoun: "invitations à répondre" },
    { label: "Amis", href: "/friends", icon: Users, active: pathname.startsWith("/friends"),
      count: requests.data?.length ?? 0, countNoun: "demandes d’amitié" }
  ] as const;
}

export function AppNavigation() {
  const pathname = usePathname();
  const insets = useSafeAreaInsets();
  const items = useTabItems();
  const [innerWidth, setInnerWidth] = useState(0);
  const activeIndex = items.findIndex((item) => item.active);
  const hasActiveItem = activeIndex >= 0;
  const itemWidth = innerWidth > 0 ? (innerWidth - composeSize - barPadding * 2) / items.length : 0;
  const position = useSharedValue(Math.max(activeIndex, 0));
  const stretch = useSharedValue(0);

  const bubbleStyle = useAnimatedStyle(() => ({
    width: itemWidth,
    opacity: hasActiveItem ? 1 : 0,
    transform: [
      { translateX: position.value * (itemWidth + composeSize + barPadding * 2) },
      { scaleX: interpolate(stretch.value, [0, 1], [1, 1.18]) },
      { scaleY: interpolate(stretch.value, [0, 1], [1, 0.88]) }
    ]
  }));

  useEffect(() => {
    if (hasActiveItem) position.value = withSpring(activeIndex, springs.morph);
  }, [activeIndex, hasActiveItem, position]);

  if (modalPaths.includes(pathname)) return null;

  function go(href: (typeof items)[number]["href"]) {
    Keyboard.dismiss();
    haptics.selection();
    stretch.value = withSpring(1, springs.press, () => {
      stretch.value = withSpring(0, springs.morph);
    });
    router.navigate(href);
  }

  function compose() {
    Keyboard.dismiss();
    haptics.press();
    router.push("/home");
  }

  function measure(event: LayoutChangeEvent) {
    setInnerWidth(event.nativeEvent.layout.width);
  }

  function renderItem(item: (typeof items)[number]) {
    const Icon = item.icon;
    return (
      <PressableScale
        key={item.href}
        accessibilityRole="tab"
        accessibilityState={{ selected: item.active }}
        accessibilityLabel={item.count > 0 ? `${item.label}, ${item.count} ${item.countNoun}` : item.label}
        haptic="none"
        pressedScale={0.9}
        onPress={() => go(item.href)}
        containerStyle={styles.item}
        style={styles.itemBody}
      >
        <View style={styles.icon}>
          <Icon size={22} color={item.active ? colors.onAccent : colors.muted} strokeWidth={item.active ? 2.4 : 2} />
          {item.count > 0 ? <View style={styles.badge}><Text style={styles.badgeText}>{item.count > 99 ? "99+" : item.count}</Text></View> : null}
        </View>
        <Text style={[styles.label, item.active && styles.activeLabel]}>{item.label}</Text>
      </PressableScale>
    );
  }

  const [sorties, amis] = items;

  return (
    <View pointerEvents="box-none" style={[styles.dock, { paddingBottom: Math.max(insets.bottom, spacing.sm) }]}>
      <GlassSurface radius={radii.pill} elevated intensity={55} style={styles.bar}>
        <View onLayout={measure} style={styles.items} accessibilityRole="tablist">
          {itemWidth > 0 ? <Animated.View pointerEvents="none" style={[styles.bubble, bubbleStyle]} /> : null}
          {renderItem(sorties)}
          <PressableScale
            accessibilityRole="button"
            accessibilityLabel="Proposer une sortie"
            haptic="none"
            pressedScale={0.88}
            onPress={compose}
            containerStyle={styles.composeSlot}
            style={styles.compose}
          >
            <Plus size={30} color={colors.onAccent} strokeWidth={2.8} />
          </PressableScale>
          {renderItem(amis)}
        </View>
      </GlassSurface>
    </View>
  );
}

const styles = StyleSheet.create({
  dock: { position: "absolute", left: 0, right: 0, bottom: 0, alignItems: "center", paddingHorizontal: spacing.md },
  bar: { width: "100%", maxWidth: layout.maxWidth - spacing.xl },
  items: { flexDirection: "row", alignItems: "center", margin: barPadding, position: "relative" },
  bubble: { position: "absolute", top: 0, bottom: 0, left: 0, borderRadius: radii.pill,
    backgroundColor: colors.primary },
  item: { flex: 1 },
  itemBody: { minHeight: 56, justifyContent: "center", alignItems: "center", gap: 3 },
  composeSlot: { marginHorizontal: barPadding },
  compose: { width: composeSize, height: composeSize, borderRadius: composeSize / 2, alignItems: "center",
    justifyContent: "center", backgroundColor: colors.primary, ...shadows.glow },
  label: { fontSize: 11, fontWeight: "700", color: colors.muted },
  activeLabel: { color: colors.onAccent },
  icon: { position: "relative" },
  badge: { position: "absolute", top: -6, left: 14, minWidth: 19, minHeight: 19,
    paddingHorizontal: 4, alignItems: "center", justifyContent: "center", borderRadius: radii.pill,
    backgroundColor: colors.red, borderWidth: 1.5, borderColor: colors.background },
  badgeText: { color: colors.white, fontWeight: "900", fontSize: 10 },
  profile: { width: 40, height: 40, alignItems: "center", justifyContent: "center" }
});
