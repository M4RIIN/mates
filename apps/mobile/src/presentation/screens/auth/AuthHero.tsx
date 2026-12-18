import { StyleSheet, Text, View } from "react-native";
import Animated, { FadeIn, FadeInDown } from "react-native-reanimated";
import { colors, spacing, springs } from "@/shared/theme";
import { GlassOrb } from "./GlassOrb";
import { ThinProgress } from "./ThinProgress";

type AuthHeroProps = {
  title: string;
  subtitle: string;
  busy: boolean;
};

export function AuthHero({ title, subtitle, busy }: AuthHeroProps) {
  const titleEntrance = FadeInDown.delay(250).springify().damping(springs.gentle.damping);
  const subtitleEntrance = FadeInDown.delay(420).springify().damping(springs.gentle.damping);

  return (
    <View style={styles.hero}>
      <Animated.View entering={FadeIn.duration(700)}>
        <GlassOrb />
      </Animated.View>
      <ThinProgress active={busy} />
      <Animated.Text entering={titleEntrance} accessibilityRole="header" style={styles.title}>
        {title}
      </Animated.Text>
      <Animated.View entering={subtitleEntrance}>
        <Text style={styles.subtitle}>{subtitle}</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: "center", gap: spacing.md, paddingTop: spacing.sm },
  title: { color: colors.ink, fontSize: 34, lineHeight: 38, fontWeight: "800", letterSpacing: -1, textAlign: "center" },
  subtitle: { color: colors.muted, fontSize: 16, lineHeight: 22, fontWeight: "500", textAlign: "center", maxWidth: 320 }
});
