export const successDisplayMs = 750;

export function wait(durationMs: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, durationMs));
}

export function getInvitationIdFromError(details: unknown): string | undefined {
  if (typeof details !== "object" || details === null) {
    return undefined;
  }

  const invitationId = (details as { invitationId?: unknown }).invitationId;
  return typeof invitationId === "string" && invitationId.length > 0 ? invitationId : undefined;
}
