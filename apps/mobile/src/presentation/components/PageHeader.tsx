import { StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { colors, fonts, layout, spacing } from "@/shared/theme";

type HeaderTone = "blue" | "red" | "yellow";

type PageHeaderProps = {
  title: string;
  eyebrow?: string;
  subtitle?: string;
  tone?: HeaderTone;
  compact?: boolean;
};

const toneColors: Record<HeaderTone, string> = {
  blue: colors.primary,
  red: colors.red,
  yellow: colors.yellow
};

export function PageHeader({ title, eyebrow, subtitle, tone = "blue", compact = false }: PageHeaderProps) {
  const { width } = useWindowDimensions();
  const isNarrow = width <= layout.compactWidth;
  const titleStyle = compact ? (isNarrow ? styles.compactTitleNarrow : styles.compactTitle) : isNarrow ? styles.titleNarrow : styles.title;

  return (
    <Animated.View entering={FadeInDown.duration(380)} style={styles.wrapper}>
      {eyebrow !== undefined && eyebrow.length > 0 ? (
        <View style={styles.eyebrowRow}>
          <View style={[styles.dot, { backgroundColor: toneColors[tone], shadowColor: toneColors[tone] }]} />
          <Text style={styles.eyebrow}>{eyebrow}</Text>
        </View>
      ) : null}
      <Text style={titleStyle}>{title}</Text>
      {subtitle !== undefined && subtitle.length > 0 ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: { paddingTop: spacing.xs, paddingBottom: spacing.xs, gap: spacing.xs },
  eyebrowRow: { flexDirection: "row", alignItems: "center", gap: spacing.xs },
  dot: { width: 8, height: 8, borderRadius: 4, shadowOpacity: 0.9, shadowRadius: 8, shadowOffset: { width: 0, height: 0 } },
  eyebrow: { color: colors.muted, fontSize: 13, lineHeight: 16, fontWeight: "700", letterSpacing: 0.4, textTransform: "uppercase", flexShrink: 1 },
  title: { color: colors.text, fontFamily: fonts.display, fontSize: 44, lineHeight: 48, letterSpacing: -1.4 },
  titleNarrow: { color: colors.text, fontFamily: fonts.display, fontSize: 36, lineHeight: 40, letterSpacing: -1.1 },
  compactTitle: { color: colors.text, fontFamily: fonts.display, fontSize: 32, lineHeight: 36, letterSpacing: -0.9 },
  compactTitleNarrow: { color: colors.text, fontFamily: fonts.display, fontSize: 28, lineHeight: 32, letterSpacing: -0.8 },
  subtitle: { color: colors.muted, fontSize: 16, lineHeight: 22, fontWeight: "500" }
});
