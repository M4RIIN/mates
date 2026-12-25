import { z } from "zod";
export * from "./invitation-lifecycle.js";
export * from "./place-results.js";

export const publicTagSchema = z
  .string()
  .min(7)
  .max(37)
  .regex(/^[A-Za-z0-9_.-]{2,32}#[0-9]{4}$/, "Expected format pseudo#1234");

export const pseudoSchema = z
  .string()
  .trim()
  .min(2)
  .max(32)
  .regex(/^[A-Za-z0-9_.-]+$/, "Pseudo can contain letters, numbers, dots, underscores and hyphens");

export const passwordSchema = z.string().min(8).max(128);

export const isoDateTimeSchema = z.string().datetime({ offset: true });

export const responseStatusSchema = z.enum(["pending", "yes", "no"]);
export type ResponseStatus = z.infer<typeof responseStatusSchema>;
export const friendshipStatusSchema = z.enum(["pending", "active", "blocked"]);
export type FriendshipStatus = z.infer<typeof friendshipStatusSchema>;

export const platformSchema = z.enum(["ios", "android", "web", "unknown"]);
export type PushPlatform = z.infer<typeof platformSchema>;

export const registerRequestSchema = z.object({
  pseudo: pseudoSchema,
  password: passwordSchema
});
export type RegisterRequest = z.infer<typeof registerRequestSchema>;

export const loginRequestSchema = z.object({
  identifier: z.string().trim().min(2).max(64),
  password: passwordSchema
});
export type LoginRequest = z.infer<typeof loginRequestSchema>;

export const currentUserSchema = z.object({
  id: z.string().uuid(),
  pseudo: pseudoSchema,
  publicTag: publicTagSchema,
  onboardingCompletedAt: isoDateTimeSchema.nullable().default(null),
  createdAt: isoDateTimeSchema
});
export type CurrentUserDto = z.infer<typeof currentUserSchema>;

export const publicUserSchema = z.object({
  id: z.string().uuid(),
  pseudo: pseudoSchema,
  publicTag: publicTagSchema
});
export type PublicUserDto = z.infer<typeof publicUserSchema>;

export const authResponseSchema = z.object({
  token: z.string().min(1),
  user: currentUserSchema
});
export type AuthResponse = z.infer<typeof authResponseSchema>;

export const googleIdTokenSchema = z.string().trim().min(1).max(8192);

export const googleAuthRequestSchema = z.object({
  idToken: googleIdTokenSchema
});
export type GoogleAuthRequest = z.infer<typeof googleAuthRequestSchema>;

export const completeGoogleProfileRequestSchema = z.object({
  idToken: googleIdTokenSchema,
  pseudo: pseudoSchema
});
export type CompleteGoogleProfileRequest = z.infer<typeof completeGoogleProfileRequestSchema>;

export const googleAuthResponseSchema = z.discriminatedUnion("status", [
  authResponseSchema.extend({
    status: z.literal("authenticated")
  }),
  z.object({
    status: z.literal("profile_required")
  })
]);
export type GoogleAuthResponse = z.infer<typeof googleAuthResponseSchema>;

export const appleChallengeResponseSchema = z.object({ nonce: z.string().min(1), challengeToken: z.string().min(1) });
export type AppleChallengeResponse = z.infer<typeof appleChallengeResponseSchema>;
export const appleAuthRequestSchema = z.object({
  identityToken: z.string().min(1).max(8192),
  authorizationCode: z.string().min(1).max(4096),
  challengeToken: z.string().min(1).max(4096)
});
export type AppleAuthRequest = z.infer<typeof appleAuthRequestSchema>;
export const completeAppleProfileRequestSchema = z.object({ profileToken: z.string().min(1).max(16384), pseudo: pseudoSchema });
export type CompleteAppleProfileRequest = z.infer<typeof completeAppleProfileRequestSchema>;
export const appleAuthResponseSchema = z.discriminatedUnion("status", [
  authResponseSchema.extend({ status: z.literal("authenticated") }),
  z.object({ status: z.literal("profile_required"), profileToken: z.string().min(1) })
]);
export type AppleAuthResponse = z.infer<typeof appleAuthResponseSchema>;

export const registerPushTokenRequestSchema = z.object({
  token: z.string().min(8).max(4096),
  platform: platformSchema
});
export type RegisterPushTokenRequest = z.infer<typeof registerPushTokenRequestSchema>;

export const addFriendRequestSchema = z.object({
  publicTag: publicTagSchema
});
export type AddFriendRequest = z.infer<typeof addFriendRequestSchema>;

export const friendRequestSchema = z.object({
  id: z.string().uuid(),
  requester: publicUserSchema,
  addressee: publicUserSchema,
  status: friendshipStatusSchema,
  createdAt: isoDateTimeSchema
});
export type FriendRequestDto = z.infer<typeof friendRequestSchema>;

export const friendSchema = publicUserSchema.extend({
  friendshipCreatedAt: isoDateTimeSchema
});
export type FriendDto = z.infer<typeof friendSchema>;

export const friendGroupMemberSchema = publicUserSchema;
export type FriendGroupMemberDto = z.infer<typeof friendGroupMemberSchema>;

export const createFriendGroupRequestSchema = z.object({
  name: z.string().trim().min(1).max(48),
  memberUserIds: z.array(z.string().uuid()).min(1).max(100)
});
export type CreateFriendGroupRequest = z.infer<typeof createFriendGroupRequestSchema>;

export const updateFriendGroupMembersRequestSchema = z.object({
  memberUserIds: z.array(z.string().uuid()).min(1).max(100)
});
export type UpdateFriendGroupMembersRequest = z.infer<typeof updateFriendGroupMembersRequestSchema>;

export const friendGroupSchema = z.object({
  id: z.string().uuid(),
  name: z.string().trim().min(1).max(48),
  createdAt: isoDateTimeSchema,
  members: z.array(friendGroupMemberSchema)
});
export type FriendGroupDto = z.infer<typeof friendGroupSchema>;

export const invitationFriendGroupSchema = z.object({
  id: z.string().uuid(),
  name: z.string().trim().min(1).max(48)
});
export type InvitationFriendGroupDto = z.infer<typeof invitationFriendGroupSchema>;

export const placeReferenceSchema = z.object({
  provider: z.enum(["photon", "mapbox", "mock"]),
  externalId: z.string().trim().min(1).max(512)
});
export type PlaceReference = z.infer<typeof placeReferenceSchema>;

export const featuredPlacesQuerySchema = z.object({
  latitude: z.coerce.number().finite().min(-90).max(90),
  longitude: z.coerce.number().finite().min(-180).max(180)
});

export const placeInputSchema = z.object({
  establishmentId: z.string().uuid().optional(),
  placeReference: placeReferenceSchema.optional(),
  placeName: z.string().trim().min(1).max(160),
  placeAddress: z.string().trim().max(240).optional(),
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional()
});
export type PlaceInput = z.infer<typeof placeInputSchema>;

export const placeCandidateSchema = z.object({
  establishmentId: z.string().uuid().optional(),
  reference: placeReferenceSchema.optional(),
  id: z.string().min(1),
  name: z.string().trim().min(1).max(160),
  address: z.string().trim().max(240).nullable(),
  latitude: z.number().min(-90).max(90).nullable(),
  longitude: z.number().min(-180).max(180).nullable()
});
export type PlaceCandidateDto = z.infer<typeof placeCandidateSchema>;

export const placeSearchQuerySchema = z.object({
  q: z.string().trim().min(2).max(120),
  countryCode: z
    .string()
    .trim()
    .regex(/^[a-z]{2}$/i)
    .transform((value) => value.toUpperCase())
    .optional(),
  limit: z.coerce.number().int().min(1).max(10).default(8)
});
export type PlaceSearchQuery = z.infer<typeof placeSearchQuerySchema>;

export const placeSearchResponseSchema = z.object({
  places: z.array(placeCandidateSchema)
});
export type PlaceSearchResponse = z.infer<typeof placeSearchResponseSchema>;

export const createInvitationRequestSchema = placeInputSchema
  .extend({
    scheduledAt: isoDateTimeSchema,
    friendGroupId: z.string().uuid().optional(),
    friendUserIds: z.array(z.string().uuid()).min(1).max(100).optional(),
    shareOnly: z.boolean().optional(),
    isPublic: z.boolean().optional()
  })
  .refine((value) => !(value.friendGroupId !== undefined && value.friendUserIds !== undefined), {
    message: "friendGroupId and friendUserIds are mutually exclusive",
    path: ["friendUserIds"]
  })
  .refine((value) => !value.isPublic || (value.latitude !== undefined && value.longitude !== undefined), {
    message: "Une sortie ouverte au public a besoin d’un lieu localisé.", path: ["isPublic"]
  })
  .refine((value) => !value.shareOnly || (value.friendGroupId === undefined && value.friendUserIds === undefined), {
    message: "Une sortie par lien ne peut pas être envoyée à des amis en même temps.", path: ["shareOnly"]
  });
export type CreateInvitationRequest = z.infer<typeof createInvitationRequestSchema>;

export const guestResponseSchema = z.object({
  id: z.string().uuid(), name: z.string(), responseStatus: z.enum(["yes", "no"]), respondedAt: isoDateTimeSchema
});
export type GuestResponseDto = z.infer<typeof guestResponseSchema>;
export const sharedInvitationSchema = z.object({
  id: z.string().uuid(), placeName: z.string(), placeAddress: z.string().nullable(),
  scheduledAt: isoDateTimeSchema, canceledAt: isoDateTimeSchema.nullable(), creatorPseudo: z.string(),
  showAddress: z.boolean(), closed: z.boolean()
});
export type SharedInvitationDto = z.infer<typeof sharedInvitationSchema>;
export const invitationShareLinkSchema = z.object({ token: z.string().regex(/^[a-f0-9]{64}$/), showAddress: z.boolean() });
export const guestKeySchema = z.string().regex(/^[a-f0-9]{64}$/);
export const guestRespondRequestSchema = z.object({
  analyticsBrowserId: z.string().uuid().optional(),
  guestKey: guestKeySchema, name: z.string().trim().min(2).max(40), status: z.enum(["yes", "no"])
});
export type GuestRespondRequest = z.infer<typeof guestRespondRequestSchema>;

export const advanceRequestMaxLength = 300;
export const respondToInvitationRequestSchema = z.discriminatedUnion("status", [
  z.object({
    status: z.literal("yes"),
    delayMinutes: z.number().int().min(0).max(24 * 60).optional(),
    advanceRequest: z.string().trim().max(advanceRequestMaxLength).nullable().optional()
  }),
  z.object({
    status: z.literal("no"),
    delayMinutes: z.undefined().optional(),
    advanceRequest: z.undefined().optional()
  })
]).refine(value => !value.advanceRequest || (value.status === "yes" && (value.delayMinutes ?? 0) > 0), {
  message: "Une demande à l’avance nécessite un retard supérieur à zéro.", path: ["advanceRequest"]
});
export type RespondToInvitationRequest = z.infer<typeof respondToInvitationRequestSchema>;

export const invitationAuditActionSchema = z.enum(["uber_requested", "reservation_requested"]);
export type InvitationAuditAction = z.infer<typeof invitationAuditActionSchema>;

export const trackInvitationAuditEventRequestSchema = z.object({
  action: invitationAuditActionSchema
});
export type TrackInvitationAuditEventRequest = z.infer<typeof trackInvitationAuditEventRequestSchema>;

export const invitationRecipientSchema = z.object({
  id: z.string().uuid(),
  user: publicUserSchema,
  responseStatus: responseStatusSchema,
  delayMinutes: z.number().int().min(0).nullable(),
  advanceRequest: z.string().nullable().optional(),
  respondedAt: isoDateTimeSchema.nullable()
});
export type InvitationRecipientDto = z.infer<typeof invitationRecipientSchema>;

export const invitationDetailsSchema = z.object({
  id: z.string().uuid(),
  creator: publicUserSchema,
  friendGroup: invitationFriendGroupSchema.nullable(),
  placeName: z.string(),
  placeAddress: z.string().nullable(),
  latitude: z.number().nullable(),
  longitude: z.number().nullable(),
  scheduledAt: isoDateTimeSchema,
  createdAt: isoDateTimeSchema,
  canceledAt: isoDateTimeSchema.nullable(),
  isPublic: z.boolean().default(false),
  recipients: z.array(invitationRecipientSchema),
  guestResponses: z.array(guestResponseSchema).optional()
});
export type InvitationDetailsDto = z.infer<typeof invitationDetailsSchema>;

export const receivedInvitationSchema = invitationDetailsSchema.extend({
  myResponse: invitationRecipientSchema
});
export type ReceivedInvitationDto = z.infer<typeof receivedInvitationSchema>;

export const invitationListSchema = z.array(invitationDetailsSchema);
export const receivedInvitationListSchema = z.array(receivedInvitationSchema);

export const nearbyRadiusKm = 25;

export const nearbyInvitationsQuerySchema = z.object({
  latitude: z.coerce.number().finite().min(-90).max(90),
  longitude: z.coerce.number().finite().min(-180).max(180)
});

export const nearbyInvitationSchema = z.object({
  id: z.string().uuid(),
  organizerPseudo: pseudoSchema,
  placeName: z.string(),
  placeAddress: z.string().nullable(),
  scheduledAt: isoDateTimeSchema,
  distanceKm: z.number().min(0),
  goingCount: z.number().int().min(0)
});
export type NearbyInvitationDto = z.infer<typeof nearbyInvitationSchema>;
export const nearbyInvitationListSchema = z.array(nearbyInvitationSchema);

export const nearbyEventsRadiusKm = 50;

export const nearbyEventsQuerySchema = z.object({
  latitude: z.coerce.number().finite().min(-90).max(90).optional(),
  longitude: z.coerce.number().finite().min(-180).max(180).optional()
}).refine((value) => (value.latitude === undefined) === (value.longitude === undefined), {
  message: "latitude et longitude vont ensemble.", path: ["longitude"]
});

export const eventReservationSchema = z.object({
  code: z.string().min(16),
  checkedInAt: isoDateTimeSchema.nullable()
});
export type EventReservationDto = z.infer<typeof eventReservationSchema>;

export const establishmentEventSchema = z.object({
  id: z.string().uuid(),
  title: z.string(),
  description: z.string(),
  startsAt: isoDateTimeSchema,
  endsAt: isoDateTimeSchema,
  distanceKm: z.number().min(0).nullable(),
  photoUrl: z.string().min(1).nullable(),
  capacity: z.number().int().positive().nullable(),
  reservedCount: z.number().int().min(0),
  myReservation: eventReservationSchema.nullable(),
  establishment: z.object({
    id: z.string().uuid(),
    name: z.string(),
    address: z.string().nullable(),
    latitude: z.number().min(-90).max(90),
    longitude: z.number().min(-180).max(180),
    photoUrl: z.string().min(1).nullable()
  })
});
export type EstablishmentEventDto = z.infer<typeof establishmentEventSchema>;
export const establishmentEventListSchema = z.array(establishmentEventSchema);

export const staffProfileSchema = z.object({
  staff: z.object({ establishmentName: z.string() }).nullable()
});
export type StaffProfileDto = z.infer<typeof staffProfileSchema>;

export const staffEventSchema = z.object({
  id: z.string().uuid(),
  title: z.string(),
  startsAt: isoDateTimeSchema,
  endsAt: isoDateTimeSchema,
  capacity: z.number().int().positive().nullable(),
  reservedCount: z.number().int().min(0),
  checkedInCount: z.number().int().min(0)
});
export type StaffEventDto = z.infer<typeof staffEventSchema>;
export const staffEventListSchema = z.array(staffEventSchema);

export const staffGuestSchema = z.object({
  name: z.string(),
  checkedInAt: isoDateTimeSchema.nullable()
});
export type StaffGuestDto = z.infer<typeof staffGuestSchema>;
export const staffGuestListSchema = z.array(staffGuestSchema);

export const checkInRequestSchema = z.object({ code: z.string().trim().min(8).max(128) });
export type CheckInRequest = z.infer<typeof checkInRequestSchema>;

export const checkInResultSchema = z.discriminatedUnion("outcome", [
  z.object({ outcome: z.literal("valid"), attendee: z.string(), eventTitle: z.string(), checkedInAt: isoDateTimeSchema }),
  z.object({ outcome: z.literal("already_checked_in"), attendee: z.string(), eventTitle: z.string(), checkedInAt: isoDateTimeSchema }),
  z.object({ outcome: z.literal("unknown_code") }),
  z.object({ outcome: z.literal("other_establishment") })
]);
export type CheckInResultDto = z.infer<typeof checkInResultSchema>;

export const userSearchQuerySchema = z.object({
  tag: publicTagSchema
});
export type UserSearchQuery = z.infer<typeof userSearchQuerySchema>;

export const apiErrorSchema = z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),
    details: z.unknown().optional()
  })
});
export type ApiErrorDto = z.infer<typeof apiErrorSchema>;

export const realtimeEventSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("invitation.guests.updated"), invitationId: z.string().uuid() }),
  z.object({
    type: z.literal("friend.request.created"),
    friendshipId: z.string().uuid()
  }),
  z.object({
    type: z.literal("friend.request.accepted"),
    friendshipId: z.string().uuid()
  }),
  z.object({
    type: z.literal("invitation.created"),
    invitationId: z.string().uuid()
  }),
  z.object({
    type: z.literal("invitation.cancelled"),
    invitationId: z.string().uuid()
  }),
  z.object({
    type: z.literal("invitation.response.updated"),
    invitationId: z.string().uuid(),
    userId: z.string().uuid(),
    responseStatus: responseStatusSchema
  })
]);
export type RealtimeEvent = z.infer<typeof realtimeEventSchema>;
