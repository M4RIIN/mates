import type { GuestResponseRecord } from "./invitation-sharing-repository.js";
import type { PlaceReference, ResponseStatus } from "@mates/shared";
import type { PublicUserRecord } from "./user-repository.js";

export type InvitationAuditAction = "uber_requested" | "reservation_requested";

export type InvitationFriendGroupRecord = {
  id: string;
  name: string;
};

export type CreateInvitationRecordInput = {
  establishmentId?: string;
  placeReference?: PlaceReference;
  creatorId: string;
  friendGroupId: string | null;
  placeName: string;
  placeAddress: string | null;
  latitude: number | null;
  longitude: number | null;
  scheduledAt: Date;
  isPublic?: boolean;
};

export type NearbyInvitationRecord = {
  id: string;
  organizerPseudo: string;
  placeName: string;
  placeAddress: string | null;
  scheduledAt: Date;
  latitude: number;
  longitude: number;
  goingCount: number;
};

export type NearbySearchArea = {
  latitude: number;
  longitude: number;
  radiusKm: number;
};

export type InvitationRecord = CreateInvitationRecordInput & {
  id: string;
  createdAt: Date;
  canceledAt: Date | null;
};

export type InvitationRecipientRecord = {
  id: string;
  invitationId: string;
  userId: string;
  responseStatus: ResponseStatus;
  delayMinutes: number | null;
  advanceRequest?: string | null;
  respondedAt: Date | null;
};

export type InvitationAuditEventRecord = {
  id: string;
  invitationId: string;
  parentAuditEventId: string | null;
  actorUserId: string;
  eventType: "created" | "accepted" | InvitationAuditAction;
  placeName: string;
  placeAddress: string | null;
  scheduledAt: Date;
  invitedCount: number;
  createdAt: Date;
};

export type InvitationParticipantRecord = {
  id: string;
  user: PublicUserRecord;
  responseStatus: ResponseStatus;
  delayMinutes: number | null;
  advanceRequest?: string | null;
  respondedAt: Date | null;
};

export type InvitationDetailsRecord = InvitationRecord & {
  creator: PublicUserRecord;
  friendGroup: InvitationFriendGroupRecord | null;
  recipients: InvitationParticipantRecord[];
  guestResponses?: GuestResponseRecord[];
};

export type ReceivedInvitationRecord = InvitationDetailsRecord & {
  myResponse: InvitationParticipantRecord;
};

export type UpdateInvitationResponseInput = {
  recipientId: string;
  responseStatus: "yes" | "no";
  delayMinutes: number | null;
  advanceRequest?: string | null;
  respondedAt: Date;
};

export type CreateInvitationAuditEventInput = {
  invitationId: string;
  parentAuditEventId: string | null;
  actorUserId: string;
  eventType: InvitationAuditEventRecord["eventType"];
  placeName: string;
  placeAddress: string | null;
  scheduledAt: Date;
  invitedCount: number;
};

export interface InvitationRepository {
  create(input: CreateInvitationRecordInput): Promise<InvitationRecord>;
  addRecipients(invitationId: string, userIds: string[]): Promise<void>;
  createAuditEvent(input: CreateInvitationAuditEventInput): Promise<InvitationAuditEventRecord>;
  findCreatedAuditEvent(invitationId: string): Promise<InvitationAuditEventRecord | null>;
  findRecipient(invitationId: string, userId: string): Promise<InvitationRecipientRecord | null>;
  updateRecipientResponse(input: UpdateInvitationResponseInput): Promise<InvitationRecipientRecord & { advanceRequestChanged: boolean }>;
  cancel(invitationId: string, canceledAt: Date): Promise<InvitationRecord>;
  getDetails(invitationId: string): Promise<InvitationDetailsRecord | null>;
  findOverlappingByCreator(userId: string, scheduledAt: Date): Promise<InvitationDetailsRecord | null>;
  findActiveByCreator(userId: string, now: Date): Promise<InvitationDetailsRecord | null>;
  listCreatedByUser(userId: string): Promise<InvitationDetailsRecord[]>;
  listReceivedByUser(userId: string): Promise<ReceivedInvitationRecord[]>;
  listPublicInArea(viewerId: string, area: NearbySearchArea, now: Date): Promise<NearbyInvitationRecord[]>;
  addRecipient(invitationId: string, userId: string): Promise<void>;
}
