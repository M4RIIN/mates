import { Check, MapPin } from "lucide-react-native";
import { StyleSheet, Text, View } from "react-native";
import { GlassSurface } from "@/presentation/components/GlassSurface";
import type { OnboardingStep } from "@/presentation/components/onboardingSteps";
import { colors, radii, spacing } from "@/shared/theme";

type OnboardingStepPreviewProps = {
  step: OnboardingStep;
  publicTag: string;
};

export function OnboardingStepPreview({ step, publicTag }: OnboardingStepPreviewProps) {
  const Icon = step.icon;
  const CaptionIcon = step.captionIsPlace ? MapPin : Check;

  return (
    <GlassSurface tone={step.tone} radius={radii.lg} style={styles.preview}>
      <View style={styles.iconOrb}>
        <Icon size={28} color={colors.white} strokeWidth={2.4} />
      </View>
      <View style={styles.copy}>
        <Text style={styles.label}>{step.previewLabel}</Text>
        {step.showsPublicTag ? (
          <Text selectable style={styles.tag}>{publicTag}</Text>
        ) : (
          <>
            <Text style={styles.title}>{step.previewTitle}</Text>
            <View style={styles.caption}>
              <CaptionIcon size={13} color={colors.muted} />
              <Text style={styles.captionText}>{step.previewCaption}</Text>
            </View>
          </>
        )}
      </View>
    </GlassSurface>
  );
}

const styles = StyleSheet.create({
  preview: { minHeight: 116, flexDirection: "row", alignItems: "center", padding: spacing.md, gap: spacing.md },
  iconOrb: { width: 56, height: 56, borderRadius: 28, alignItems: "center", justifyContent: "center", backgroundColor: "rgba(255,255,255,0.16)", borderWidth: StyleSheet.hairlineWidth * 2, borderColor: colors.borderStrong },
  copy: { flex: 1, gap: 6 },
  label: { color: colors.muted, fontSize: 11, fontWeight: "800", letterSpacing: 1, textTransform: "uppercase" },
  title: { color: colors.text, fontSize: 18, lineHeight: 23, fontWeight: "800" },
  tag: { color: colors.text, fontSize: 22, fontWeight: "800" },
  caption: { flexDirection: "row", alignItems: "center", gap: 4 },
  captionText: { flex: 1, color: colors.muted, fontSize: 13, lineHeight: 18, fontWeight: "500" }
});
