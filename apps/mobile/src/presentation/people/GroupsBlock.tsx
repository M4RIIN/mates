import { useState } from "react";
import { StyleSheet, View } from "react-native";
import type { FriendDto, FriendGroupDto } from "@mates/shared";
import { Check } from "lucide-react-native";
import { useCreateFriendGroup, useFriendGroups, useUpdateFriendGroupMembers } from "@/presentation/hooks/useFriends";
import { getErrorMessage } from "@/presentation/hooks/useErrorMessage";
import { Button } from "@/presentation/ui/Button";
import { Field } from "@/presentation/ui/Field";
import { Hairline } from "@/presentation/ui/Hairline";
import { Notice } from "@/presentation/ui/Notice";
import { Tap } from "@/presentation/ui/Tap";
import { Txt } from "@/presentation/ui/Txt";
import { colors, spacing } from "@/shared/theme";

type MemberPickerProps = { friends: FriendDto[]; selected: string[]; onToggle: (id: string) => void };

function MemberPicker({ friends, selected, onToggle }: MemberPickerProps) {
  return (
    <View>
      <Hairline strong />
      {friends.map((friend) => {
        const on = selected.includes(friend.id);
        return (
          <View key={friend.id}>
            <Tap accessibilityRole="checkbox" accessibilityLabel={friend.pseudo} accessibilityState={{ checked: on }} haptic="selection" onPress={() => onToggle(friend.id)}>
              {(pressed) => (
                <View style={[styles.member, pressed && styles.pressed]}>
                  <Txt variant="bodyStrong" style={styles.grow}>{friend.pseudo}</Txt>
                  <View style={[styles.box, on && styles.boxOn]}>{on ? <Check size={16} color={colors.onInk} strokeWidth={3.4} /> : null}</View>
                </View>
              )}
            </Tap>
            <Hairline />
          </View>
        );
      })}
    </View>
  );
}

function toggled(ids: string[], id: string) {
  return ids.includes(id) ? ids.filter((value) => value !== id) : [...ids, id];
}

function GroupEditor({ group, friends }: { group: FriendGroupDto; friends: FriendDto[] }) {
  const update = useUpdateFriendGroupMembers(group.id);
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState(() => group.members.map((member) => member.id));
  const [error, setError] = useState<string | null>(null);
  const unchanged = selected.length === group.members.length && selected.every((id) => group.members.some((member) => member.id === id));

  async function save() {
    setError(null);
    try {
      await update.mutateAsync({ memberUserIds: selected });
      setOpen(false);
    } catch (failure: unknown) {
      setError(getErrorMessage(failure));
    }
  }

  return (
    <View>
      <Tap accessibilityRole="button" accessibilityLabel={`${group.name}, ${group.members.length} membres`} accessibilityState={{ expanded: open }} onPress={() => setOpen((value) => !value)}>
        {(pressed) => (
          <View style={[styles.groupRow, pressed && styles.pressed]}>
            <Txt variant="bodyStrong" style={styles.grow}>{group.name}</Txt>
            <Txt variant="label" tone="soft">{`${group.members.length} · ${open ? "Fermer" : "Modifier"}`}</Txt>
          </View>
        )}
      </Tap>
      {open ? (
        <View style={styles.editor}>
          <MemberPicker friends={friends} selected={selected} onToggle={(id) => setSelected((ids) => toggled(ids, id))} />
          {selected.length === 0 ? <Txt variant="caption">! Un groupe garde au moins un membre.</Txt> : null}
          {error !== null ? <Notice text={error} /> : null}
          <Button label="Enregistrer" disabled={selected.length === 0 || unchanged} loading={update.isPending} onPress={() => { void save(); }} />
        </View>
      ) : null}
      <Hairline />
    </View>
  );
}

function NewGroup({ friends }: { friends: FriendDto[] }) {
  const create = useCreateFriendGroup();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  async function save() {
    setError(null);
    try {
      await create.mutateAsync({ name: name.trim(), memberUserIds: selected });
      setOpen(false);
      setName("");
      setSelected([]);
    } catch (failure: unknown) {
      setError(getErrorMessage(failure));
    }
  }

  if (!open) return <Button label="Nouveau groupe" variant="outline" disabled={friends.length === 0} onPress={() => setOpen(true)} />;

  return (
    <View style={styles.editor}>
      <Field label="Nom du groupe" value={name} onChangeText={setName} maxLength={48} placeholder="La bande du jeudi" />
      <MemberPicker friends={friends} selected={selected} onToggle={(id) => setSelected((ids) => toggled(ids, id))} />
      {error !== null ? <Notice text={error} /> : null}
      <View style={styles.pair}>
        <View style={styles.grow}><Button label="Annuler" variant="outline" disabled={create.isPending} onPress={() => setOpen(false)} /></View>
        <View style={styles.grow}><Button label="Créer" disabled={name.trim().length === 0 || selected.length === 0} loading={create.isPending} onPress={() => { void save(); }} /></View>
      </View>
    </View>
  );
}

export function GroupsBlock({ friends }: { friends: FriendDto[] }) {
  const groups = useFriendGroups();

  return (
    <View style={styles.stack}>
      {groups.isError ? <Notice text="Tes groupes n’ont pas pu être chargés." actionLabel="Réessayer" onAction={() => { void groups.refetch(); }} /> : null}
      {(groups.data ?? []).length > 0 ? (
        <View>
          <Hairline strong />
          {(groups.data ?? []).map((group) => <GroupEditor key={`${group.id}-${group.members.length}`} group={group} friends={friends} />)}
        </View>
      ) : null}
      {groups.isSuccess && groups.data.length === 0 ? <Txt variant="caption" tone="soft">Un groupe rassemble tes amis habituels pour les inviter d’un seul tap.</Txt> : null}
      <NewGroup friends={friends} />
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: spacing.md },
  grow: { flex: 1 },
  pair: { flexDirection: "row", gap: spacing.md },
  groupRow: { minHeight: 60, flexDirection: "row", alignItems: "center", gap: spacing.md },
  pressed: { backgroundColor: colors.line },
  editor: { gap: spacing.md, paddingBottom: spacing.md },
  member: { minHeight: 52, flexDirection: "row", alignItems: "center", gap: spacing.md },
  box: { width: 26, height: 26, borderWidth: 2, borderColor: colors.ink, alignItems: "center", justifyContent: "center" },
  boxOn: { backgroundColor: colors.ink }
});
