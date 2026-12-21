import { isInvitationOpen } from "@mates/shared";
import { AppErrors } from "../../domain/shared/app-error.js";
import type { InvitationRepository } from "../ports/invitation-repository.js";
import type { RespondToInvitationUseCase } from "./respond-to-invitation.use-case.js";

export type JoinPublicInvitationInput = {
  invitationId: string;
  userId: string;
};

export class JoinPublicInvitationUseCase {
  constructor(
    private readonly invitations: InvitationRepository,
    private readonly respondToInvitation: RespondToInvitationUseCase
  ) {}

  async execute(input: JoinPublicInvitationInput): Promise<void> {
    const invitation = await this.invitations.getDetails(input.invitationId);
    if (invitation === null || invitation.isPublic !== true) {
      throw AppErrors.notFound("Invitation not found");
    }
    if (invitation.canceledAt !== null) {
      throw AppErrors.invitationCancelled();
    }
    if (invitation.creatorId === input.userId) {
      throw AppErrors.validation("Tu organises déjà cette sortie.");
    }
    if (!isInvitationOpen(invitation)) {
      throw AppErrors.conflict("Cette sortie est terminée et ne reçoit plus de réponses.");
    }

    await this.invitations.addRecipient(input.invitationId, input.userId);
    await this.respondToInvitation.execute({ invitationId: input.invitationId, userId: input.userId, status: "yes" });
  }
}
