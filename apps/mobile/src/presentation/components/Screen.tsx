import { LinearGradient } from "expo-linear-gradient";
import type { ReactNode } from "react";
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
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuthStore } from "@/infrastructure/storage/auth-store";
import { colors, layout, spacing } from "@/shared/theme";

type ScreenProps = {
  children: ReactNode;
  scroll?: boolean;
  contentStyle?: StyleProp<ViewStyle>;
  dismissKeyboardOnPress?: boolean;
  dock?: boolean;
  footer?: ReactNode;
};

export function Screen({ children, scroll = true, contentStyle, dismissKeyboardOnPress = true, dock = true, footer }: ScreenProps) {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const isAuthenticated = useAuthStore((state) => state.token !== null);
  const dockClearance = isAuthenticated && dock && footer === undefined ? layout.tabBarHeight + Math.max(insets.bottom, spacing.sm) + spacing.md : spacing.xl;
  const footerClearance = footer === undefined ? 0 : stickyFooterHeight + spacing.md;
  const responsiveContentStyle = width <= layout.compactWidth ? styles.contentCompact : width >= layout.tabletWidth ? styles.contentWide : null;
  const body = (
    <View style={[styles.content, responsiveContentStyle, { paddingBottom: dockClearance + footerClearance }, contentStyle]}>
      {children}
    </View>
  );
  const dismissible = dismissKeyboardOnPress ? (
    <TouchableWithoutFeedback accessible={false} onPress={Keyboard.dismiss}>
      {scroll ? body : <View style={styles.fixedArea}>{body}</View>}
    </TouchableWithoutFeedback>
  ) : scroll ? body : <View style={styles.fixedArea}>{body}</View>;

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <Backdrop width={width} />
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
        {footer !== undefined ? (
          <View pointerEvents="box-none" style={[styles.footer, { paddingBottom: Math.max(insets.bottom, spacing.sm) }]}>
            <View style={styles.footerInner}>{footer}</View>
          </View>
        ) : null}
      </KeyboardAvoidingView>
    </View>
  );
}

function Backdrop({ width }: { width: number }) {
  const orbSize = Math.max(width, 360) * 0.9;

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <LinearGradient colors={["#15100B", colors.background, "#050506"]} style={StyleSheet.absoluteFill} />
      <View style={[styles.orb, styles.orbPrimary, { width: orbSize, height: orbSize, borderRadius: orbSize / 2 }]} />
      <View style={[styles.orb, styles.orbAmber, { width: orbSize * 0.8, height: orbSize * 0.8, borderRadius: orbSize * 0.4 }]} />
    </View>
  );
}

const stickyFooterHeight = 68;

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  keyboardArea: { flex: 1 },
  footer: { position: "absolute", left: 0, right: 0, bottom: 0, alignItems: "center", paddingHorizontal: spacing.md, paddingTop: spacing.sm },
  footerInner: { width: "100%", maxWidth: layout.maxWidth - spacing.xl },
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
