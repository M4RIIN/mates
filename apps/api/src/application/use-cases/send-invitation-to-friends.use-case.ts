import type { CreateInvitationRequest, InvitationDetailsDto } from "@mates/shared";
import { AppErrors } from "../../domain/shared/app-error.js";
import type { FriendGroupRepository } from "../ports/friend-group-repository.js";
import type { FriendshipRepository } from "../ports/friendship-repository.js";
import type { InvitationRepository } from "../ports/invitation-repository.js";
import type { NotificationGateway } from "../ports/notification-gateway.js";
import type { PushTokenRepository } from "../ports/push-token-repository.js";
import type { RealtimeGateway } from "../ports/realtime-gateway.js";
import type { UserRepository } from "../ports/user-repository.js";
import { logger } from "../../infrastructure/logger.js";
import { toInvitationDetailsDto } from "./serializers.js";
import { CreateInvitationUseCase } from "./create-invitation.use-case.js";

export type SendInvitationToFriendsInput = CreateInvitationRequest & {
  creatorId: string;
  now?: Date;
};

export class SendInvitationToFriendsUseCase {
  private readonly createInvitation: CreateInvitationUseCase;

  constructor(
    invitations: InvitationRepository,
    private readonly friendGroups: FriendGroupRepository,
    private readonly friendships: FriendshipRepository,
    private readonly users: UserRepository,
    private readonly pushTokens: PushTokenRepository,
    private readonly notifications: NotificationGateway,
    private readonly realtime: RealtimeGateway
  ) {
    this.createInvitation = new CreateInvitationUseCase(invitations);
    this.invitations = invitations;
  }

  private readonly invitations: InvitationRepository;

  async execute(input: SendInvitationToFriendsInput): Promise<InvitationDetailsDto> {
    const creator = await this.users.findById(input.creatorId);
    if (creator === null) {
      throw AppErrors.notFound("Creator not found");
    }

    const existingInvitation = await this.invitations.findOverlappingByCreator(input.creatorId, new Date(input.scheduledAt));
    if (existingInvitation !== null) {
      throw AppErrors.invitationAlreadyActive(existingInvitation.id);
    }

    const friends = await this.friendships.listActiveFriends(input.creatorId);
    const activeFriendIds = new Set(friends.map((friend) => friend.id));
    const recipientIds =
      input.shareOnly === true ? [] : input.friendUserIds !== undefined
        ? this.resolveDirectRecipients(input.friendUserIds, activeFriendIds)
        : input.friendGroupId !== undefined
          ? await this.resolveGroupRecipients(input.creatorId, input.friendGroupId, activeFriendIds)
          : friends.map((friend) => friend.id);

    if (recipientIds.length === 0 && input.shareOnly !== true) throw AppErrors.validation("Choisis des amis ou active le partage par lien.");

    logger.info("invitation.create.requested", {
      creatorId: input.creatorId,
      friendGroupId: input.friendGroupId ?? null,
      requestedRecipientCount: recipientIds.length,
      placeName: input.placeName,
      scheduledAt: input.scheduledAt
    });

    const invitation = await this.createInvitation.execute(input);

    await this.invitations.addRecipients(invitation.id, recipientIds);
    const createdAuditEvent = await this.invitations.createAuditEvent({
      invitationId: invitation.id,
      parentAuditEventId: null,
      actorUserId: input.creatorId,
      eventType: "created",
      placeName: invitation.placeName,
      placeAddress: invitation.placeAddress,
      scheduledAt: invitation.scheduledAt,
      invitedCount: recipientIds.length
    });

    const details = await this.invitations.getDetails(invitation.id);
    if (details === null) {
      throw AppErrors.notFound("Invitation not found after creation");
    }

    logger.info("invitation.created", {
      invitationId: invitation.id,
      creatorId: input.creatorId,
      auditEventId: createdAuditEvent.id,
      invitedCount: recipientIds.length,
      placeName: invitation.placeName,
      scheduledAt: invitation.scheduledAt.toISOString()
    });

    if (recipientIds.length > 0) {
      const tokens = await this.pushTokens.listByUserIds(recipientIds);
      await this.notifications.sendInvitationCreated(tokens, {
        invitationId: invitation.id,
        creatorPseudo: creator.pseudo,
        placeName: invitation.placeName,
        scheduledAt: invitation.scheduledAt
      });
      await this.realtime.publishToUsers(recipientIds, {
        type: "invitation.created",
        invitationId: invitation.id
      });
    }

    return toInvitationDetailsDto(details);
  }

  private async resolveGroupRecipients(
    ownerId: string,
    friendGroupId: string,
    activeFriendIds: Set<string>
  ): Promise<string[]> {
    const group = await this.friendGroups.findByIdForOwner(friendGroupId, ownerId);
    if (group === null) {
      throw AppErrors.notFound("Friend group not found");
    }

    return group.members.map((member) => member.id).filter((memberId) => activeFriendIds.has(memberId));
  }

  private resolveDirectRecipients(friendUserIds: string[], activeFriendIds: Set<string>): string[] {
    const uniqueRecipientIds = [...new Set(friendUserIds)];
    if (uniqueRecipientIds.some((friendUserId) => !activeFriendIds.has(friendUserId))) {
      throw AppErrors.validation("Invitation recipients must be active friends");
    }

    return uniqueRecipientIds;
  }
}
