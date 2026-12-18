import { router } from "expo-router";
import { ArrowLeft } from "lucide-react-native";
import type { ReactNode } from "react";
import { Keyboard, KeyboardAvoidingView, Platform, RefreshControl, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Tap } from "@/presentation/ui/Tap";
import { Txt } from "@/presentation/ui/Txt";
import { Hairline } from "@/presentation/ui/Hairline";
import { colors, layout, spacing } from "@/shared/theme";

type ScreenProps = {
  children: ReactNode;
  label?: string;
  back?: boolean;
  onBack?: () => void;
  actions?: ReactNode;
  footer?: ReactNode;
  backdrop?: ReactNode;
  refreshing?: boolean;
  onRefresh?: () => void;
};

export function Screen({ children, label, back = false, onBack, actions, footer, backdrop, refreshing = false, onRefresh }: ScreenProps) {
  const insets = useSafeAreaInsets();
  const hasBar = back || label !== undefined || actions !== undefined;
  const bottomInset = Math.max(insets.bottom, spacing.md);

  function goBack() {
    Keyboard.dismiss();
    if (onBack !== undefined) onBack();
    else if (router.canGoBack()) router.back();
    else router.replace("/today");
  }

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      {hasBar ? (
        <View style={styles.bar}>
          {back ? (
            <Tap accessibilityRole="button" accessibilityLabel="Retour" onPress={goBack} style={styles.back}>
              {(pressed) => <ArrowLeft size={26} color={pressed ? colors.inkSoft : colors.ink} strokeWidth={2.6} />}
            </Tap>
          ) : null}
          {label !== undefined ? <Txt variant="label" tone="soft" accessibilityRole="header" style={styles.barLabel}>{label}</Txt> : <View style={styles.barLabel} />}
          <View style={styles.actions}>{actions}</View>
        </View>
      ) : null}
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={styles.fill}>
        <ScrollView
          contentContainerStyle={[styles.content, { paddingBottom: footer === undefined ? bottomInset + spacing.xxl : spacing.xl }]}
          keyboardDismissMode={Platform.OS === "ios" ? "interactive" : "on-drag"}
          keyboardShouldPersistTaps="handled"
          automaticallyAdjustKeyboardInsets
          showsVerticalScrollIndicator={false}
          refreshControl={onRefresh === undefined ? undefined : <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.ink} />}
        >
          <View style={styles.body}>
            {backdrop}
            <View style={backdrop === undefined ? styles.plain : styles.sheet}>
              <View style={styles.column}>{children}</View>
            </View>
          </View>
        </ScrollView>
        {footer !== undefined ? (
          <View style={[styles.footer, { paddingBottom: bottomInset }]}>
            <Hairline strong />
            <View style={styles.footerInner}>{footer}</View>
          </View>
        ) : null}
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.paper },
  fill: { flex: 1 },
  bar: { minHeight: 56, flexDirection: "row", alignItems: "center", paddingHorizontal: layout.margin, gap: spacing.md },
  back: { width: layout.tap, height: layout.tap, alignItems: "flex-start", justifyContent: "center" },
  barLabel: { flex: 1 },
  actions: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  content: { flexGrow: 1, alignItems: "center" },
  body: { width: "100%" },
  plain: { alignItems: "center" },
  sheet: { alignItems: "center", marginTop: -spacing.xl, paddingTop: spacing.xl, backgroundColor: colors.paper },
  column: { width: "100%", maxWidth: layout.maxWidth, paddingHorizontal: layout.margin, gap: spacing.xl },
  footer: { backgroundColor: colors.paper, alignItems: "center" },
  footerInner: { width: "100%", maxWidth: layout.maxWidth, paddingHorizontal: layout.margin, paddingTop: spacing.md }
});
