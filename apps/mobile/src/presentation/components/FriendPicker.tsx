import { useMemo } from "react";
import { StyleSheet, View } from "react-native";
import type { PublicUserDto } from "@mates/shared";
import { FriendRow } from "@/presentation/components/FriendRow";
import { SelectedMemberChips } from "@/presentation/components/SelectedMemberChips";
import { SelectionCheck } from "@/presentation/components/SelectionCheck";
import { spacing } from "@/shared/theme";

type FriendPickerProps = {
  friends: readonly PublicUserDto[];
  selectedIds: readonly string[];
  onToggle: (userId: string) => void;
  disabled?: boolean;
};

export function FriendPicker({ friends, selectedIds, onToggle, disabled = false }: FriendPickerProps) {
  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);
  const selectedFriends = friends.filter((friend) => selectedSet.has(friend.id));

  return (
    <View style={styles.picker}>
      {selectedFriends.length > 0 ? <SelectedMemberChips members={selectedFriends} onRemove={onToggle} disabled={disabled} /> : null}
      {friends.map((friend) => {
        const selected = selectedSet.has(friend.id);
        return (
          <FriendRow
            key={friend.id}
            pseudo={friend.pseudo}
            publicTag={friend.publicTag}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: selected }}
            highlighted={selected}
            disabled={disabled}
            onPress={() => onToggle(friend.id)}
            right={<SelectionCheck selected={selected} />}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  picker: { gap: spacing.sm }
});
