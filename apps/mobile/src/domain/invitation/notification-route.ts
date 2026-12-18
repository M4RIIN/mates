const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const planNotificationTypes = ["invitation.advance_requested", "invitation.created", "invitation.cancelled"];

export function invitationNotificationRoute(type: unknown, invitationId: unknown) {
  if (typeof invitationId !== "string" || !uuidPattern.test(invitationId)) return null;
  if (typeof type !== "string" || !planNotificationTypes.includes(type)) return null;
  return { pathname: "/plan/[id]" as const, params: { id: invitationId } };
}
