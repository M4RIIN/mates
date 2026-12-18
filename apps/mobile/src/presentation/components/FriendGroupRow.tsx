import { ChevronRight } from "lucide-react-native";
import { StyleSheet, Text, View } from "react-native";
import Animated, { FadeInDown, LinearTransition } from "react-native-reanimated";
import type { FriendGroupDto } from "@mates/shared";
import { FriendAvatar } from "@/presentation/components/FriendAvatar";
import { GlassSurface } from "@/presentation/components/GlassSurface";
import { PressableScale } from "@/presentation/components/PressableScale";
import { colors, radii, spacing } from "@/shared/theme";

const visibleAvatars = 3;

type FriendGroupRowProps = {
  group: FriendGroupDto;
  onPress: () => void;
};

export function FriendGroupRow({ group, onPress }: FriendGroupRowProps) {
  const memberNames = group.members.map((member) => member.pseudo).join(" · ");

  return (
    <Animated.View entering={FadeInDown.springify().damping(18)} layout={LinearTransition.springify()}>
      <PressableScale
        accessibilityRole="button"
        accessibilityLabel={`${group.name}, ${group.members.length} membres`}
        pressedScale={0.97}
        onPress={onPress}
      >
        <GlassSurface radius={radii.lg} interactive style={styles.row}>
          <View style={styles.stack}>
            {group.members.slice(0, visibleAvatars).map((member, position) => (
              <View key={member.id} style={[styles.stacked, { marginLeft: position === 0 ? 0 : -16 }]}>
                <FriendAvatar name={member.pseudo} size={40} />
              </View>
            ))}
          </View>
          <View style={styles.texts}>
            <Text numberOfLines={1} style={styles.title}>{group.name}</Text>
            <Text numberOfLines={1} style={styles.subtitle}>{memberNames || "Aucun membre"}</Text>
          </View>
          <View style={styles.count}>
            <Text style={styles.countText}>{group.members.length}</Text>
          </View>
          <ChevronRight size={20} color={colors.muted} strokeWidth={2.4} />
        </GlassSurface>
      </PressableScale>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: 76, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, flexDirection: "row", alignItems: "center", gap: spacing.sm },
  stack: { flexDirection: "row", minWidth: 40 },
  stacked: { borderRadius: 20, borderWidth: 2, borderColor: colors.backgroundRaised },
  texts: { flex: 1, minWidth: 0, gap: 2 },
  title: { color: colors.text, fontWeight: "700", fontSize: 17, lineHeight: 22, letterSpacing: -0.2 },
  subtitle: { color: colors.muted, fontSize: 14, lineHeight: 19, fontWeight: "500" },
  count: { minWidth: 32, paddingHorizontal: spacing.xs, paddingVertical: spacing.xxs, borderRadius: radii.pill, backgroundColor: colors.accentSoft, alignItems: "center" },
  countText: { color: colors.text, fontWeight: "800", fontSize: 13 }
});
