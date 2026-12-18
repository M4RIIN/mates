import type { ReactNode } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import Animated, { FadeIn, FadeOut, SlideInDown, SlideOutDown } from "react-native-reanimated";
import { GlassSurface } from "@/presentation/components/GlassSurface";
import { colors, radii, spacing } from "@/shared/theme";

type GlassDialogProps = {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  actions: ReactNode;
};

export function GlassDialog({ open, title, onClose, children, actions }: GlassDialogProps) {
  return (
    <Modal transparent visible={open} animationType="none" onRequestClose={onClose}>
      <View style={styles.root}>
        <Animated.View entering={FadeIn.duration(200)} exiting={FadeOut.duration(160)} style={styles.scrim}>
          <Pressable accessibilityLabel="Fermer" accessibilityRole="button" style={styles.scrim} onPress={onClose} />
        </Animated.View>
        <Animated.View entering={SlideInDown.springify().damping(18)} exiting={SlideOutDown.duration(200)} style={styles.sheetWrapper}>
          <GlassSurface radius={radii.xl} elevated intensity={70} style={styles.sheet}>
            <View accessibilityViewIsModal style={styles.content}>
              <View style={styles.grabber} />
              <Text accessibilityRole="header" style={styles.title}>{title}</Text>
              <ScrollView style={styles.body} contentContainerStyle={styles.bodyContent}>{children}</ScrollView>
              <View style={styles.actions}>{actions}</View>
            </View>
          </GlassSurface>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: "flex-end" },
  scrim: { ...StyleSheet.absoluteFill, backgroundColor: colors.scrim },
  sheetWrapper: { width: "100%", maxWidth: 560, alignSelf: "center", padding: spacing.sm },
  sheet: { maxHeight: "92%" },
  content: { padding: spacing.lg, gap: spacing.md },
  grabber: { alignSelf: "center", width: 40, height: 5, borderRadius: 3, backgroundColor: colors.borderStrong },
  title: { color: colors.text, fontSize: 24, lineHeight: 30, fontWeight: "800", letterSpacing: -0.5 },
  body: { flexShrink: 1 },
  bodyContent: { gap: spacing.sm },
  actions: { gap: spacing.sm }
});
