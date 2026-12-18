import { X } from "lucide-react-native";
import { StyleSheet, Text, View } from "react-native";
import Animated, { LinearTransition, ZoomIn, ZoomOut } from "react-native-reanimated";
import type { PublicUserDto } from "@mates/shared";
import { FriendAvatar } from "@/presentation/components/FriendAvatar";
import { PressableScale } from "@/presentation/components/PressableScale";
import { colors, radii, spacing } from "@/shared/theme";

type SelectedMemberChipsProps = {
  members: readonly PublicUserDto[];
  onRemove: (userId: string) => void;
  disabled?: boolean;
};

export function SelectedMemberChips({ members, onRemove, disabled = false }: SelectedMemberChipsProps) {
  return (
    <View style={styles.wrap}>
      {members.map((member) => (
        <Animated.View key={member.id} entering={ZoomIn.springify().damping(14)} exiting={ZoomOut.duration(160)} layout={LinearTransition.springify()}>
          <PressableScale
            accessibilityRole="button"
            accessibilityLabel={`Retirer ${member.pseudo}`}
            disabled={disabled}
            haptic="selection"
            pressedScale={0.9}
            onPress={() => onRemove(member.id)}
            style={styles.chip}
          >
            <FriendAvatar name={member.pseudo} size={26} />
            <Text numberOfLines={1} style={styles.name}>{member.pseudo}</Text>
            <X size={14} color={colors.muted} strokeWidth={3} />
          </PressableScale>
        </Animated.View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: "row", flexWrap: "wrap", gap: spacing.xs },
  chip: {
    minHeight: 44,
    maxWidth: 220,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    paddingLeft: spacing.xs,
    paddingRight: spacing.sm,
    borderRadius: radii.pill,
    backgroundColor: colors.accentSoft,
    borderWidth: StyleSheet.hairlineWidth * 2,
    borderColor: colors.primary
  },
  name: { color: colors.text, fontSize: 14, fontWeight: "700", flexShrink: 1 }
});
