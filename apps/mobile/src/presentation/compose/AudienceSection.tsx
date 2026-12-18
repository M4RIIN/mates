import { StyleSheet, View } from "react-native";
import type { FriendDto, FriendGroupDto } from "@mates/shared";
import { Button } from "@/presentation/ui/Button";
import { Hairline } from "@/presentation/ui/Hairline";
import { Initial } from "@/presentation/ui/Initial";
import { Notice } from "@/presentation/ui/Notice";
import { Selector } from "@/presentation/ui/Selector";
import { Tap } from "@/presentation/ui/Tap";
import { Txt } from "@/presentation/ui/Txt";
import { Check } from "lucide-react-native";
import { colors, spacing } from "@/shared/theme";

export type AudienceMode = "friends" | "link";

type AudienceSectionProps = {
  mode: AudienceMode;
  onModeChange: (mode: AudienceMode) => void;
  friends: FriendDto[];
  friendsLoading: boolean;
  friendsFailed: boolean;
  onRetry: () => void;
  groups: FriendGroupDto[];
  selectedIds: string[];
  onToggle: (friendId: string) => void;
  onToggleGroup: (group: FriendGroupDto) => void;
  onAddFriend: () => void;
};

const modes = [
  { value: "friends", label: "Mes amis" },
  { value: "link", label: "Par lien" }
] as const;

export function AudienceSection(props: AudienceSectionProps) {
  const { mode, onModeChange, friends, friendsLoading, friendsFailed, onRetry, groups, selectedIds, onToggle, onToggleGroup, onAddFriend } = props;

  return (
    <View style={styles.stack}>
      <Selector accessibilityLabel="Façon d’inviter" options={modes} value={mode} onChange={onModeChange} />
      {mode === "link" ? (
        <Txt variant="body" tone="soft">Tu obtiens un lien à envoyer où tu veux. Ceux qui l’ouvrent répondent oui ou non avec leur prénom, sans compte. Le lien contient le lieu, l’adresse et l’heure.</Txt>
      ) : (
        <View style={styles.stack}>
          {friendsFailed ? <Notice text="Tes amis n’ont pas pu être chargés." actionLabel="Réessayer" onAction={onRetry} /> : null}
          {friendsLoading ? <Txt variant="caption" tone="soft" accessibilityLiveRegion="polite">Chargement de tes amis…</Txt> : null}
          {!friendsLoading && !friendsFailed && friends.length === 0 ? (
            <View style={styles.stack}>
              <Txt variant="body" tone="soft">Tu n’as pas encore d’amis sur Mates. Ajoute-en un, ou invite par lien.</Txt>
              <Button label="Ajouter un ami" variant="outline" onPress={onAddFriend} />
            </View>
          ) : null}
          {groups.length > 0 ? (
            <View style={styles.groups}>
              {groups.map((group) => {
                const full = group.members.length > 0 && group.members.every((member) => selectedIds.includes(member.id));
                return <Button key={group.id} label={`${full ? "✓ " : ""}${group.name} · ${group.members.length}`} variant="outline" compact onPress={() => onToggleGroup(group)} />;
              })}
            </View>
          ) : null}
          {friends.length > 0 ? (
            <View>
              <Hairline strong />
              {friends.map((friend) => {
                const selected = selectedIds.includes(friend.id);
                return (
                  <View key={friend.id}>
                    <Tap accessibilityRole="checkbox" accessibilityLabel={friend.pseudo} accessibilityState={{ checked: selected }} haptic="selection" onPress={() => onToggle(friend.id)}>
                      {(pressed) => (
                        <View style={[styles.friend, pressed && styles.pressed]}>
                          <Initial name={friend.pseudo} size={36} filled={selected} />
                          <Txt variant="bodyStrong" style={styles.name} numberOfLines={1}>{friend.pseudo}</Txt>
                          <View style={[styles.box, selected && styles.boxOn]}>{selected ? <Check size={16} color={colors.onInk} strokeWidth={3.4} /> : null}</View>
                        </View>
                      )}
                    </Tap>
                    <Hairline />
                  </View>
                );
              })}
            </View>
          ) : null}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: spacing.md },
  groups: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  friend: { minHeight: 60, flexDirection: "row", alignItems: "center", gap: spacing.md },
  pressed: { backgroundColor: colors.line },
  name: { flex: 1 },
  box: { width: 26, height: 26, borderWidth: 2, borderColor: colors.ink, alignItems: "center", justifyContent: "center" },
  boxOn: { backgroundColor: colors.ink }
});
