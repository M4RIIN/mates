import { applicationDefault, cert, getApps, initializeApp, type ServiceAccount } from "firebase-admin/app";
import { getMessaging } from "firebase-admin/messaging";
import type {
  InvitationAdvanceRequestNotification,
  FriendRequestCreatedNotification,
  InvitationCancelledNotification,
  InvitationCreatedNotification,
  NotificationGateway
} from "../../application/ports/notification-gateway.js";
import type { PushTokenRecord } from "../../application/ports/push-token-repository.js";
import { formatFrenchTime } from "../../domain/shared/date.js";

export class FirebaseCloudMessagingGateway implements NotificationGateway {
  async sendInvitationAdvanceRequest(tokens: PushTokenRecord[], notification: InvitationAdvanceRequestNotification): Promise<void> {
    if (tokens.length === 0) return;
    await getMessaging().sendEachForMulticast({
      tokens: tokens.map(token => token.token),
      notification: { title: `${notification.participantPseudo} a une demande`, body: `Retard de ${notification.delayMinutes} min · ${notification.message}` },
      data: { type: "invitation.advance_requested", invitationId: notification.invitationId }
    });
  }

  constructor(serviceAccountJson: string | undefined) {
    if (getApps().length > 0) {
      return;
    }

    if (serviceAccountJson !== undefined && serviceAccountJson.trim().length > 0) {
      const serviceAccount = JSON.parse(serviceAccountJson) as ServiceAccount;
      initializeApp({
        credential: cert(serviceAccount)
      });
      return;
    }

    initializeApp({
      credential: applicationDefault()
    });
  }

  async sendInvitationCreated(tokens: PushTokenRecord[], notification: InvitationCreatedNotification): Promise<void> {
    if (tokens.length === 0) {
      return;
    }

    const scheduledTime = formatFrenchTime(notification.scheduledAt);

    await getMessaging().sendEachForMulticast({
      tokens: tokens.map((token) => token.token),
      notification: {
        title: `${notification.creatorPseudo} t'invite`,
        body: `${notification.placeName} aujourd'hui a ${scheduledTime}`
      },
      data: {
        type: "invitation.created",
        invitationId: notification.invitationId,
        scheduledAt: notification.scheduledAt.toISOString()
      }
    });
  }

  async sendInvitationCancelled(tokens: PushTokenRecord[], notification: InvitationCancelledNotification): Promise<void> {
    if (tokens.length === 0) {
      return;
    }

    const scheduledTime = formatFrenchTime(notification.scheduledAt);

    await getMessaging().sendEachForMulticast({
      tokens: tokens.map((token) => token.token),
      notification: {
        title: `${notification.creatorPseudo} a annulé l'invitation`,
        body: `${notification.placeName} prevu a ${scheduledTime}`
      },
      data: {
        type: "invitation.cancelled",
        invitationId: notification.invitationId,
        scheduledAt: notification.scheduledAt.toISOString()
      }
    });
  }

  async sendFriendRequestCreated(tokens: PushTokenRecord[], notification: FriendRequestCreatedNotification): Promise<void> {
    if (tokens.length === 0) {
      return;
    }

    await getMessaging().sendEachForMulticast({
      tokens: tokens.map((token) => token.token),
      notification: {
        title: `${notification.requesterPseudo} veut t'ajouter`,
        body: `Demande d'ami de ${notification.requesterTag}`
      },
      data: {
        type: "friend.requested",
        friendshipId: notification.friendshipId,
        requesterTag: notification.requesterTag
      }
    });
  }
}
