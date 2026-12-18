import { StyleSheet, Text, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { FriendAvatar } from "@/presentation/components/FriendAvatar";
import { GlassSurface } from "@/presentation/components/GlassSurface";
import { colors, radii, shadows, spacing } from "@/shared/theme";

type ProfileHeroProps = {
  pseudo: string;
  publicTag: string;
  eyebrow: string;
};

export function ProfileHero({ pseudo, publicTag, eyebrow }: ProfileHeroProps) {
  return (
    <Animated.View entering={FadeInDown.springify().damping(18)}>
      <GlassSurface radius={radii.xl} tone="primary" elevated style={styles.card}>
        <View style={styles.avatarGlow}>
          <FriendAvatar name={pseudo} size={88} />
        </View>
        <Text style={styles.eyebrow}>{eyebrow}</Text>
        <Text accessibilityRole="header" numberOfLines={1} style={styles.name}>{pseudo}</Text>
        <View style={styles.tagPill}>
          <Text selectable style={styles.tag}>{publicTag}</Text>
        </View>
      </GlassSurface>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: { padding: spacing.lg, alignItems: "center", gap: spacing.xs },
  avatarGlow: { borderRadius: 44, ...shadows.glow, marginBottom: spacing.xs },
  eyebrow: { color: colors.muted, fontSize: 12, lineHeight: 16, fontWeight: "700", letterSpacing: 0.8, textTransform: "uppercase" },
  name: { color: colors.text, fontSize: 30, lineHeight: 36, fontWeight: "800", letterSpacing: -0.8 },
  tagPill: { paddingHorizontal: spacing.md, paddingVertical: spacing.xs, borderRadius: radii.pill, backgroundColor: colors.accentSoft, borderWidth: StyleSheet.hairlineWidth * 2, borderColor: colors.primary },
  tag: { color: colors.text, fontSize: 18, lineHeight: 24, fontWeight: "800" }
});
