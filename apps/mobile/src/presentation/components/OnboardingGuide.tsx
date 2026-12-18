import { useState } from "react";
import { Modal, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Animated, { FadeIn, FadeInRight, FadeOutLeft, ZoomIn } from "react-native-reanimated";
import { ArrowLeft, ArrowRight, Check, Sparkles } from "lucide-react-native";
import type { CurrentUserDto } from "@mates/shared";
import { AppButton } from "./AppButton";
import { GlassSurface } from "./GlassSurface";
import { OnboardingProgress } from "./OnboardingProgress";
import { OnboardingStepPreview } from "./OnboardingStepPreview";
import { onboardingSteps } from "./onboardingSteps";
import { PressableScale } from "./PressableScale";
import { useCompleteOnboarding } from "@/presentation/hooks/useOnboarding";
import { colors, radii, spacing } from "@/shared/theme";

export function OnboardingGuide({ user }: { user: CurrentUserDto }) {
  const [index, setIndex] = useState(0);
  const complete = useCompleteOnboarding();
  const step = onboardingSteps[index] ?? onboardingSteps[0]!;
  const isLast = index === onboardingSteps.length - 1;
  const nextTitle = isLast ? "C’est parti !" : index === 0 ? "Montre-moi" : "Suivant";

  function finish() {
    if (!complete.isPending) complete.mutate();
  }

  return (
    <Modal transparent visible animationType="fade" statusBarTranslucent onRequestClose={finish}>
      <SafeAreaView style={styles.scrim}>
        <Animated.View entering={ZoomIn.springify().damping(16)} style={styles.cardArea} accessibilityViewIsModal>
          <GlassSurface radius={radii.xl} elevated intensity={70} style={styles.card}>
            <View style={styles.header}>
              <View style={styles.badge}>
                <Sparkles size={14} color={colors.onAccent} strokeWidth={2.6} />
                <Text style={styles.eyebrow}>LE PETIT GUIDE</Text>
              </View>
              <PressableScale accessibilityRole="button" accessibilityLabel="Passer le guide" disabled={complete.isPending} onPress={finish} style={styles.skipBox}>
                <Text style={styles.skip}>Passer</Text>
              </PressableScale>
            </View>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
              <Animated.View key={index} entering={FadeInRight.springify().damping(18)} exiting={FadeOutLeft.duration(140)} style={styles.step}>
                <OnboardingStepPreview step={step} publicTag={user.publicTag} />
                <Text style={styles.title} accessibilityRole="header">{step.title}</Text>
                <Text style={styles.body}>{step.body}</Text>
                <View style={styles.location}><Text style={styles.locationText}>{step.location}</Text></View>
                <Text style={styles.hint}>{step.hint}</Text>
              </Animated.View>
            </ScrollView>
            <View style={styles.footer}>
              <OnboardingProgress index={index} total={onboardingSteps.length} />
              {complete.isError ? (
                <Animated.Text entering={FadeIn} accessibilityRole="alert" style={styles.error}>
                  Le guide n’a pas pu être enregistré. Vérifie ta connexion, puis réessaie.
                </Animated.Text>
              ) : null}
              <View style={styles.actions}>
                {index > 0 ? (
                  <Animated.View entering={ZoomIn.springify()}>
                    <PressableScale accessibilityRole="button" accessibilityLabel="Étape précédente" disabled={complete.isPending} onPress={() => setIndex(index - 1)}>
                      <GlassSurface radius={radii.lg} interactive style={styles.back}>
                        <ArrowLeft size={21} color={colors.text} />
                      </GlassSurface>
                    </PressableScale>
                  </Animated.View>
                ) : null}
                <View style={styles.next}>
                  <AppButton
                    title={nextTitle}
                    onPress={isLast ? finish : () => setIndex(index + 1)}
                    loading={complete.isPending}
                    icon={isLast ? <Check size={18} color={colors.white} strokeWidth={3} /> : <ArrowRight size={18} color={colors.white} strokeWidth={3} />}
                  />
                </View>
              </View>
              {complete.isError && !isLast ? (
                <PressableScale accessibilityRole="button" onPress={finish} style={styles.retryBox}>
                  <Text style={styles.retry}>Réessayer de fermer le guide</Text>
                </PressableScale>
              ) : null}
            </View>
          </GlassSurface>
        </Animated.View>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: { flex: 1, backgroundColor: colors.scrim, justifyContent: "center", alignItems: "center", padding: spacing.md },
  cardArea: { width: "100%", maxWidth: 440, maxHeight: "95%" },
  card: { backgroundColor: "rgba(10, 10, 13, 0.78)" },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: spacing.md, gap: spacing.sm },
  badge: { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: colors.yellow, borderRadius: radii.pill, paddingHorizontal: spacing.sm, paddingVertical: 6 },
  eyebrow: { fontSize: 11, fontWeight: "900", color: colors.onAccent, letterSpacing: 0.8 },
  skipBox: { minHeight: 44, minWidth: 44, alignItems: "center", justifyContent: "center", paddingHorizontal: spacing.sm },
  skip: { fontSize: 15, fontWeight: "700", color: colors.muted },
  content: { paddingHorizontal: spacing.lg, paddingBottom: spacing.md },
  step: { gap: spacing.md },
  title: { fontSize: 29, lineHeight: 34, fontWeight: "800", color: colors.text, letterSpacing: -0.8 },
  body: { color: colors.text, fontSize: 16, lineHeight: 24 },
  location: { alignSelf: "flex-start", backgroundColor: colors.accentSoft, borderRadius: radii.pill, paddingHorizontal: spacing.sm, paddingVertical: spacing.xs },
  locationText: { fontSize: 13, fontWeight: "700", color: colors.text },
  hint: { color: colors.muted, fontSize: 14, lineHeight: 20 },
  footer: { padding: spacing.lg, paddingTop: spacing.sm, gap: spacing.md },
  actions: { flexDirection: "row", gap: spacing.sm, alignItems: "center" },
  back: { width: 56, height: 56, alignItems: "center", justifyContent: "center" },
  next: { flex: 1 },
  error: { fontSize: 14, lineHeight: 20, color: colors.red },
  retryBox: { minHeight: 44, alignItems: "center", justifyContent: "center" },
  retry: { textAlign: "center", fontSize: 14, fontWeight: "700", color: colors.primary }
});
