import { StyleSheet, View } from "react-native";
import { getInvitationEstimatedArrivalAt, type InvitationDetailsDto, type InvitationRecipientDto } from "@mates/shared";
import { Hairline } from "@/presentation/ui/Hairline";
import { Initial } from "@/presentation/ui/Initial";
import { Mark, type MarkKind } from "@/presentation/ui/Mark";
import { Txt } from "@/presentation/ui/Txt";
import { formatTime } from "@/shared/date-format";
import { spacing } from "@/shared/theme";

type Group = { key: string; title: string; people: PersonLine[] };
type PersonLine = { key: string; name: string; mark: MarkKind; markLabel: string; note?: string; quote?: string };

function recipientLine(recipient: InvitationRecipientDto, scheduledAt: string, open: boolean): PersonLine {
  const delay = recipient.delayMinutes ?? 0;
  const base = { key: recipient.id, name: recipient.user.pseudo };
  if (recipient.responseStatus === "yes") {
    const arrival = formatTime(getInvitationEstimatedArrivalAt(scheduledAt, delay).toISOString());
    return { ...base, mark: delay > 0 ? "late" : "yes", markLabel: delay > 0 ? `+${delay} min` : "Vient", note: `Arrivée ${arrival}${delay > 0 ? ", déclarée par la personne" : ""}`, ...(recipient.advanceRequest ? { quote: recipient.advanceRequest } : {}) };
  }
  if (recipient.responseStatus === "no") return { ...base, mark: "no", markLabel: "Ne vient pas" };
  return { ...base, mark: open ? "pending" : "off", markLabel: open ? "Attend" : "Sans réponse" };
}

function groupsOf(invitation: InvitationDetailsDto, open: boolean): Group[] {
  const lines = invitation.recipients.map((recipient) => recipientLine(recipient, invitation.scheduledAt, open));
  const guestLines: PersonLine[] = (invitation.guestResponses ?? []).map((guest) => ({
    key: guest.id,
    name: guest.name,
    mark: guest.responseStatus === "yes" ? "yes" : "no",
    markLabel: guest.responseStatus === "yes" ? "Vient" : "Ne vient pas",
    note: "Par lien · prénom non vérifié"
  }));
  const all = [...lines, ...guestLines];
  return [
    { key: "yes", title: "Viennent", people: all.filter((line) => line.mark === "yes" || line.mark === "late") },
    { key: "pending", title: open ? "Attendent" : "Sans réponse", people: all.filter((line) => line.mark === "pending" || line.mark === "off") },
    { key: "no", title: "Ne viennent pas", people: all.filter((line) => line.mark === "no") }
  ].filter((group) => group.people.length > 0);
}

export function Responses({ invitation, open }: { invitation: InvitationDetailsDto; open: boolean }) {
  const groups = groupsOf(invitation, open);

  return (
    <View style={styles.stack}>
      {groups.map((group) => (
        <View key={group.key}>
          <Txt variant="label" tone="soft">{`${group.title} · ${group.people.length}`}</Txt>
          <Hairline strong style={styles.rule} />
          {group.people.map((person) => (
            <View key={person.key}>
              <View style={styles.row}>
                <Initial name={person.name} size={40} filled={person.mark === "yes" || person.mark === "late"} />
                <View style={styles.text}>
                  <Txt variant="bodyStrong" numberOfLines={1}>{person.name}</Txt>
                  {person.note !== undefined ? <Txt variant="caption" tone="soft">{person.note}</Txt> : null}
                  {person.quote !== undefined ? <Txt variant="caption" style={styles.quote}>{`« ${person.quote} »`}</Txt> : null}
                </View>
                <Mark kind={person.mark} label={person.markLabel} />
              </View>
              <Hairline />
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: spacing.xl },
  rule: { marginTop: spacing.xs },
  row: { minHeight: 64, flexDirection: "row", alignItems: "center", gap: spacing.md, paddingVertical: spacing.sm },
  text: { flex: 1, gap: 2 },
  quote: { fontStyle: "italic" }
});
