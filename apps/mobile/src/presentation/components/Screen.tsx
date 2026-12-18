import { LinearGradient } from "expo-linear-gradient";
import { useEffect, type ReactNode } from "react";
import type { StyleProp, ViewStyle } from "react-native";
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  TouchableWithoutFeedback,
  useWindowDimensions,
  View
} from "react-native";
import Animated, { Easing, FadeInDown, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuthStore } from "@/infrastructure/storage/auth-store";
import { colors, layout, spacing } from "@/shared/theme";

type ScreenProps = {
  children: ReactNode;
  scroll?: boolean;
  contentStyle?: StyleProp<ViewStyle>;
  dismissKeyboardOnPress?: boolean;
};

export function Screen({ children, scroll = true, contentStyle, dismissKeyboardOnPress = true }: ScreenProps) {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const isAuthenticated = useAuthStore((state) => state.token !== null);
  const hasSidebar = width >= layout.sidebarBreakpoint;
  const dockClearance = isAuthenticated && !hasSidebar ? layout.tabBarHeight + Math.max(insets.bottom, spacing.sm) + spacing.md : spacing.xl;
  const responsiveContentStyle = width <= layout.compactWidth ? styles.contentCompact : width >= layout.tabletWidth ? styles.contentWide : null;
  const entrance = FadeInDown.duration(420).easing(Easing.out(Easing.cubic)).springify().damping(18);
  const body = (
    <Animated.View
      entering={entrance}
      style={[styles.content, responsiveContentStyle, { paddingBottom: dockClearance }, contentStyle]}
    >
      {children}
    </Animated.View>
  );
  const dismissible = dismissKeyboardOnPress ? (
    <TouchableWithoutFeedback accessible={false} onPress={Keyboard.dismiss}>
      {scroll ? body : <View style={styles.fixedArea}>{body}</View>}
    </TouchableWithoutFeedback>
  ) : scroll ? body : <View style={styles.fixedArea}>{body}</View>;

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <AuroraBackdrop width={width} />
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={styles.keyboardArea}>
        {scroll ? (
          <ScrollView
            alwaysBounceVertical
            automaticallyAdjustKeyboardInsets
            contentContainerStyle={styles.scrollArea}
            keyboardDismissMode={Platform.OS === "web" ? "none" : "on-drag"}
            keyboardShouldPersistTaps="handled"
            nestedScrollEnabled
            showsVerticalScrollIndicator={false}
          >
            {dismissible}
          </ScrollView>
        ) : (
          dismissible
        )}
      </KeyboardAvoidingView>
    </View>
  );
}

function AuroraBackdrop({ width }: { width: number }) {
  const drift = useSharedValue(0);

  useEffect(() => {
    drift.value = withRepeat(withTiming(1, { duration: 9000, easing: Easing.inOut(Easing.sin) }), -1, true);
  }, [drift]);

  const blueStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: drift.value * 36 }, { translateY: drift.value * 24 }, { scale: 1 + drift.value * 0.12 }]
  }));
  const cyanStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: drift.value * -30 }, { translateY: drift.value * -28 }, { scale: 1.08 - drift.value * 0.1 }]
  }));
  const orbSize = Math.max(width, 360) * 0.9;

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <LinearGradient colors={["#15100B", colors.background, "#050506"]} style={StyleSheet.absoluteFill} />
      <Animated.View style={[styles.orb, styles.orbPrimary, { width: orbSize, height: orbSize, borderRadius: orbSize / 2 }, blueStyle]} />
      <Animated.View style={[styles.orb, styles.orbAmber, { width: orbSize * 0.8, height: orbSize * 0.8, borderRadius: orbSize * 0.4 }, cyanStyle]} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  keyboardArea: { flex: 1 },
  fixedArea: { flexGrow: 1, flex: 1 },
  scrollArea: { flexGrow: 1, paddingTop: spacing.sm },
  content: {
    flexGrow: 1,
    width: "100%",
    maxWidth: layout.maxWidth,
    alignSelf: "center",
    paddingHorizontal: spacing.lg,
    gap: spacing.md
  },
  contentCompact: { paddingHorizontal: spacing.md, gap: spacing.sm },
  contentWide: { paddingHorizontal: spacing.xl, gap: spacing.lg },
  orb: { position: "absolute" },
  orbPrimary: { top: -120, right: -140, backgroundColor: "rgba(255, 85, 0, 0.22)" },
  orbAmber: { bottom: 60, left: -160, backgroundColor: "rgba(255, 150, 40, 0.10)" }
});
