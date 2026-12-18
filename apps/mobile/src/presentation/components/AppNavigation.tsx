import { router, usePathname } from "expo-router";
import { CalendarDays, Send, Users, UserRound } from "lucide-react-native";
import { useEffect, useState } from "react";
import { Keyboard, StyleSheet, Text, useWindowDimensions, View, type LayoutChangeEvent } from "react-native";
import Animated, { interpolate, useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { countPendingInvitations } from "@/domain/invitation/status";
import { GlassSurface } from "@/presentation/components/GlassSurface";
import { PressableScale } from "@/presentation/components/PressableScale";
import { useReceivedInvitations } from "@/presentation/hooks/useInvitations";
import { useReceivedFriendRequests } from "@/presentation/hooks/useFriends";
import { useInvitationClock } from "@/presentation/hooks/useInvitationClock";
import { haptics } from "@/shared/haptics";
import { colors, layout, radii, spacing, springs } from "@/shared/theme";

const barPadding = 6;

export function ProfileHeaderButton() {
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel="Ouvrir mon profil"
      pressedScale={0.9}
      onPress={() => { Keyboard.dismiss(); router.navigate("/profile"); }}
    >
      <GlassSurface radius={radii.pill} interactive style={styles.profile}>
        <UserRound size={19} color={colors.text} strokeWidth={2.2} />
      </GlassSurface>
    </PressableScale>
  );
}

export function AppNavigation() {
  const { width } = useWindowDimensions();
  return width >= layout.sidebarBreakpoint ? <SideNavigation /> : <BottomNavigation />;
}

function useNavigationItems() {
  const pathname = usePathname();
  const invitations = useReceivedInvitations();
  const requests = useReceivedFriendRequests();
  const now = useInvitationClock();
  const items = [
    { label: "Sorties", href: "/sorties", icon: CalendarDays,
      active: pathname === "/sorties" || pathname.startsWith("/invitations/"),
      count: countPendingInvitations(invitations.data, now) },
    { label: "Proposer", href: "/home", icon: Send, active: pathname === "/home", count: 0 },
    { label: "Amis", href: "/friends", icon: Users, active: pathname.startsWith("/friends"),
      count: requests.data?.length ?? 0 }
  ] as const;
  return items;
}

function BottomNavigation() {
  const insets = useSafeAreaInsets();
  const items = useNavigationItems();
  const [innerWidth, setInnerWidth] = useState(0);
  const activeIndex = Math.max(0, items.findIndex((item) => item.active));
  const hasActiveItem = items.some((item) => item.active);
  const itemWidth = innerWidth > 0 ? innerWidth / items.length : 0;
  const position = useSharedValue(activeIndex);
  const stretch = useSharedValue(0);

  const bubbleStyle = useAnimatedStyle(() => ({
    width: itemWidth,
    opacity: hasActiveItem ? 1 : 0,
    transform: [
      { translateX: position.value * itemWidth },
      { scaleX: interpolate(stretch.value, [0, 1], [1, 1.18]) },
      { scaleY: interpolate(stretch.value, [0, 1], [1, 0.88]) }
    ]
  }));

  function go(href: (typeof items)[number]["href"], index: number) {
    Keyboard.dismiss();
    haptics.selection();
    stretch.value = withSpring(1, springs.press, () => {
      stretch.value = withSpring(0, springs.morph);
    });
    position.value = withSpring(index, springs.morph);
    router.navigate(href);
  }

  function measure(event: LayoutChangeEvent) {
    setInnerWidth(event.nativeEvent.layout.width);
  }

  useEffect(() => {
    if (hasActiveItem) {
      position.value = withSpring(activeIndex, springs.morph);
    }
  }, [activeIndex, hasActiveItem, position]);

  return (
    <View pointerEvents="box-none" style={[styles.dock, { paddingBottom: Math.max(insets.bottom, spacing.sm) }]}>
      <GlassSurface radius={radii.pill} elevated intensity={55} style={styles.bar}>
        <View onLayout={measure} style={styles.items} accessibilityRole="tablist">
          {itemWidth > 0 ? <Animated.View pointerEvents="none" style={[styles.bubble, bubbleStyle]} /> : null}
          {items.map((item, index) => {
            const Icon = item.icon;
            return (
              <PressableScale
                key={item.href}
                accessibilityRole="tab"
                accessibilityState={{ selected: item.active }}
                accessibilityLabel={`${item.label}${item.count > 0 ? `, ${item.count} ${item.label === "Sorties" ? "invitations à répondre" : "demandes d’amitié"}` : ""}`}
                haptic="none"
                pressedScale={0.9}
                onPress={() => go(item.href, index)}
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
          })}
        </View>
      </GlassSurface>
    </View>
  );
}

function SideNavigation() {
  const insets = useSafeAreaInsets();
  const items = useNavigationItems();

  return (
    <View pointerEvents="box-none" style={[styles.sidebarDock, { top: insets.top + spacing.lg, bottom: insets.bottom + spacing.lg }]}>
      <GlassSurface radius={radii.xl} elevated intensity={55} style={styles.sidebar}>
        <View style={styles.sidebarItems} accessibilityRole="tablist">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <PressableScale
                key={item.href}
                accessibilityRole="tab"
                accessibilityState={{ selected: item.active }}
                accessibilityLabel={item.label}
                haptic="selection"
                pressedScale={0.9}
                onPress={() => { Keyboard.dismiss(); router.navigate(item.href); }}
                style={[styles.sidebarItem, item.active ? styles.sidebarItemActive : null]}
              >
                <View style={styles.icon}>
                  <Icon size={22} color={item.active ? colors.onAccent : colors.muted} strokeWidth={item.active ? 2.4 : 2} />
                  {item.count > 0 ? <View style={styles.badge}><Text style={styles.badgeText}>{item.count > 99 ? "99+" : item.count}</Text></View> : null}
                </View>
                <Text style={[styles.label, item.active && styles.activeLabel]}>{item.label}</Text>
              </PressableScale>
            );
          })}
        </View>
      </GlassSurface>
    </View>
  );
}

const styles = StyleSheet.create({
  sidebarDock: { position: "absolute", left: spacing.lg, justifyContent: "center" },
  sidebar: { width: layout.sidebarWidth },
  sidebarItems: { padding: barPadding, gap: spacing.xs },
  sidebarItem: { minHeight: 64, borderRadius: radii.lg, alignItems: "center", justifyContent: "center", gap: 3 },
  sidebarItemActive: { backgroundColor: "rgba(255,122,0,0.96)", shadowColor: colors.primary, shadowOpacity: 0.7, shadowRadius: 16, shadowOffset: { width: 0, height: 4 } },
  dock: { position: "absolute", left: 0, right: 0, bottom: 0, alignItems: "center", paddingHorizontal: spacing.md },
  bar: { width: "100%", maxWidth: layout.maxWidth - spacing.xl },
  items: { flexDirection: "row", margin: barPadding, position: "relative" },
  bubble: { position: "absolute", top: 0, bottom: 0, left: 0, borderRadius: radii.pill,
    backgroundColor: "rgba(255,122,0,0.96)", shadowColor: colors.primary, shadowOpacity: 0.7,
    shadowRadius: 16, shadowOffset: { width: 0, height: 4 } },
  item: { flex: 1 },
  itemBody: { minHeight: 56, justifyContent: "center", alignItems: "center", gap: 3 },
  label: { fontSize: 11, fontWeight: "700", color: colors.muted },
  activeLabel: { color: colors.onAccent },
  icon: { position: "relative" },
  badge: { position: "absolute", top: -6, left: 14, minWidth: 19, minHeight: 19,
    paddingHorizontal: 4, alignItems: "center", justifyContent: "center", borderRadius: radii.pill,
    backgroundColor: colors.red, borderWidth: 1.5, borderColor: colors.background },
  badgeText: { color: colors.white, fontWeight: "900", fontSize: 10 },
  profile: { width: 40, height: 40, alignItems: "center", justifyContent: "center" }
});
