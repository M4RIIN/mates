import { guestResponseSchema, sharedInvitationSchema, invitationShareLinkSchema, type GuestRespondRequest } from "@mates/shared";
import {
  appleChallengeResponseSchema, appleAuthResponseSchema,
  type AppleAuthRequest, type AppleAuthResponse, type CompleteAppleProfileRequest,
  authResponseSchema,
  googleAuthResponseSchema,
  currentUserSchema,
  createFriendGroupRequestSchema,
  friendSchema,
  friendGroupSchema,
  friendRequestSchema,
  invitationDetailsSchema,
  invitationListSchema,
  placeSearchResponseSchema,
  publicUserSchema,
  receivedInvitationListSchema,
  updateFriendGroupMembersRequestSchema,
  type AddFriendRequest,
  type AuthResponse,
  type CompleteGoogleProfileRequest,
  type CreateInvitationRequest,
  type CurrentUserDto,
  type CreateFriendGroupRequest,
  type FriendDto,
  type FriendGroupDto,
  type FriendRequestDto,
  type GoogleAuthRequest,
  type GoogleAuthResponse,
  type InvitationAuditAction,
  type InvitationDetailsDto,
  type PlaceCandidateDto,
  type PublicUserDto,
  type ReceivedInvitationDto,
  type RegisterPushTokenRequest,
  type RespondToInvitationRequest,
  type TrackInvitationAuditEventRequest,
  type UpdateFriendGroupMembersRequest,
  type VenueEventDto,
  type VenueEventListDto,
  venueEventListSchema,
  venueEventSchema
} from "@mates/shared";
import { z } from "zod";

const searchUserResponseSchema = z.object({
  user: publicUserSchema.nullable()
});

const activeInvitationResponseSchema = z.object({
  invitation: invitationDetailsSchema.nullable()
});

const okResponseSchema = z.object({
  ok: z.boolean()
});

export class ApiClientError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code: string,
    readonly details?: unknown
  ) {
    super(message);
    this.name = "ApiClientError";
  }
}

export class ApiClient {
  constructor(
    private readonly baseUrl: string,
    private readonly token: string | null
  ) {}

  getInvitationShareLink(id: string) { return this.request("GET", `/invitations/${id}/share-link`, invitationShareLinkSchema.nullable()); }
  enableInvitationShareLink(id: string) { return this.request("POST", `/invitations/${id}/share-link`, invitationShareLinkSchema, {}); }
  revokeInvitationShareLink(id: string) { return this.request("POST", `/invitations/${id}/share-link/revoke`, okResponseSchema); }
  getSharedInvitation(token: string) { return this.request("GET", `/shared-invitations/${token}`, sharedInvitationSchema); }
  getGuestResponse(token: string, guestKey: string) { return this.request("POST", `/shared-invitations/${token}/me`, guestResponseSchema.nullable(), { guestKey }); }
  respondAsGuest(token: string, input: GuestRespondRequest) { return this.request("POST", `/shared-invitations/${token}/respond`, guestResponseSchema, input); }

  register(input: { pseudo: string; password: string }): Promise<AuthResponse> {
    return this.request("POST", "/auth/register", authResponseSchema, input);
  }

  login(input: { identifier: string; password: string }): Promise<AuthResponse> {
    return this.request("POST", "/auth/login", authResponseSchema, input);
  }

  authenticateWithGoogle(input: GoogleAuthRequest): Promise<GoogleAuthResponse> {
    return this.request("POST", "/auth/google", googleAuthResponseSchema, input);
  }

  completeGoogleProfile(input: CompleteGoogleProfileRequest): Promise<AuthResponse> {
    return this.request("POST", "/auth/google/complete-profile", authResponseSchema, input);
  }

  appleChallenge() { return this.request("POST", "/auth/apple/challenge", appleChallengeResponseSchema); }

  authenticateWithApple(input: AppleAuthRequest): Promise<AppleAuthResponse> {
    return this.request("POST", "/auth/apple", appleAuthResponseSchema, input);
  }

  completeAppleProfile(input: CompleteAppleProfileRequest): Promise<AuthResponse> {
    return this.request("POST", "/auth/apple/complete-profile", authResponseSchema, input);
  }

  deleteAccount() { return this.request("POST", "/me/delete", okResponseSchema); }

  me(): Promise<CurrentUserDto> {
    return this.request("GET", "/me", currentUserSchema);
  }

  completeOnboarding(): Promise<CurrentUserDto> {
    return this.request("POST", "/me/onboarding/complete", currentUserSchema);
  }

  registerPushToken(input: RegisterPushTokenRequest): Promise<{ ok: boolean }> {
    return this.request("POST", "/me/push-token", okResponseSchema, input);
  }

  searchUser(publicTag: string): Promise<PublicUserDto | null> {
    return this.request("GET", `/users/search?tag=${encodeURIComponent(publicTag)}`, searchUserResponseSchema).then(
      (response) => response.user
    );
  }

  getFeaturedPlaces(position: { latitude: number; longitude: number }): Promise<PlaceCandidateDto[]> {
    const params = new URLSearchParams({ latitude: String(position.latitude), longitude: String(position.longitude) });
    return this.request("GET", `/places/featured?${params}`, placeSearchResponseSchema).then(response => response.places);
  }

  searchCatalogPlaces(query: string, limit = 8): Promise<PlaceCandidateDto[]> {
    return this.request("GET", `/places/catalog?q=${encodeURIComponent(query)}&limit=${limit}`, placeSearchResponseSchema).then(response => response.places);
  }

  searchPlaces(query: string, options: { countryCode?: string; limit?: number } = {}): Promise<PlaceCandidateDto[]> {
    const params = new URLSearchParams({ q: query });
    if (options.countryCode !== undefined) {
      params.set("countryCode", options.countryCode);
    }
    if (options.limit !== undefined) {
      params.set("limit", String(options.limit));
    }

    return this.request("GET", `/places/search?${params.toString()}`, placeSearchResponseSchema).then(
      (response) => response.places
    );
  }

  addFriend(input: AddFriendRequest): Promise<FriendRequestDto> {
    return this.request("POST", "/friends", friendRequestSchema, input);
  }

  listFriends(): Promise<FriendDto[]> {
    return this.request("GET", "/friends", z.array(friendSchema));
  }

  listFriendGroups(): Promise<FriendGroupDto[]> {
    return this.request("GET", "/friend-groups", z.array(friendGroupSchema));
  }

  createFriendGroup(input: CreateFriendGroupRequest): Promise<FriendGroupDto> {
    return this.request("POST", "/friend-groups", friendGroupSchema, createFriendGroupRequestSchema.parse(input));
  }

  updateFriendGroupMembers(id: string, input: UpdateFriendGroupMembersRequest): Promise<FriendGroupDto> {
    return this.request(
      "POST",
      `/friend-groups/${id}/members`,
      friendGroupSchema,
      updateFriendGroupMembersRequestSchema.parse(input)
    );
  }

  listReceivedFriendRequests(): Promise<FriendRequestDto[]> {
    return this.request("GET", "/friends/requests/received", z.array(friendRequestSchema));
  }

  listSentFriendRequests(): Promise<FriendRequestDto[]> {
    return this.request("GET", "/friends/requests/sent", z.array(friendRequestSchema));
  }

  acceptFriendRequest(id: string): Promise<FriendDto> {
    return this.request("POST", `/friends/requests/${id}/accept`, friendSchema);
  }

  createInvitation(input: CreateInvitationRequest): Promise<InvitationDetailsDto> {
    return this.request("POST", "/invitations", invitationDetailsSchema, input);
  }

  listReceivedInvitations(): Promise<ReceivedInvitationDto[]> {
    return this.request("GET", "/invitations/received", receivedInvitationListSchema);
  }

  listCreatedInvitations(): Promise<InvitationDetailsDto[]> {
    return this.request("GET", "/invitations/created", invitationListSchema);
  }

  getActiveCreatedInvitation(): Promise<InvitationDetailsDto | null> {
    return this.request("GET", "/invitations/created/active", activeInvitationResponseSchema).then((response) => response.invitation);
  }

  getInvitation(id: string): Promise<InvitationDetailsDto> {
    return this.request("GET", `/invitations/${id}`, invitationDetailsSchema);
  }

  respondToInvitation(id: string, input: RespondToInvitationRequest): Promise<void> {
    return this.request("POST", `/invitations/${id}/respond`, z.unknown(), input).then(() => undefined);
  }

  cancelInvitation(id: string): Promise<InvitationDetailsDto> {
    return this.request("POST", `/invitations/${id}/cancel`, invitationDetailsSchema);
  }

  listVenueEvents(position: { latitude: number; longitude: number } | null, offset: number): Promise<VenueEventListDto> {
    const params = new URLSearchParams({ offset: String(offset) });
    if (position !== null) {
      params.set("latitude", String(position.latitude));
      params.set("longitude", String(position.longitude));
    }
    return this.request("GET", `/venue-events?${params}`, venueEventListSchema);
  }

  getVenueEvent(id: string): Promise<VenueEventDto> {
    return this.request("GET", `/venue-events/${id}`, venueEventSchema);
  }

  trackVenueEventImpressions(eventIds: string[]): Promise<void> {
    return this.request("POST", "/venue-events/impressions", z.unknown(), { eventIds }).then(() => undefined);
  }

  trackVenueEventOpen(id: string): Promise<void> {
    return this.request("POST", `/venue-events/${id}/open`, z.unknown()).then(() => undefined);
  }

  updateVenuePlaces(invitationId: string, places: number): Promise<void> {
    return this.request("POST", `/invitations/${invitationId}/venue-places`, z.unknown(), { places }).then(() => undefined);
  }

  trackInvitationAuditEvent(id: string, action: InvitationAuditAction): Promise<void> {
    const body: TrackInvitationAuditEventRequest = { action };
    return this.request("POST", `/invitations/${id}/audit-events`, z.unknown(), body).then(() => undefined);
  }

  private async request<TOutput>(
    method: "GET" | "POST",
    path: string,
    schema: z.ZodType<TOutput>,
    body?: unknown
  ): Promise<TOutput> {
    const headers: Record<string, string> = {
      Accept: "application/json"
    };

    if (body !== undefined) {
      headers["Content-Type"] = "application/json";
    }

    if (this.token !== null) {
      headers.Authorization = `Bearer ${this.token}`;
    }

    const requestInit: RequestInit = {
      method,
      headers
    };

    if (body !== undefined) {
      requestInit.body = JSON.stringify(body);
    }

    const response = await fetch(`${this.baseUrl}${path}`, requestInit);
    const payload = await readJson(response);

    if (!response.ok) {
      throw toApiClientError(response.status, payload);
    }

    return schema.parse(payload);
  }
}

async function readJson(response: Response): Promise<unknown> {
  const text = await response.text();
  if (text.length === 0) {
    return null;
  }

  return JSON.parse(text) as unknown;
}

function toApiClientError(status: number, payload: unknown): ApiClientError {
  const parsed = z
    .object({
      error: z.object({
        code: z.string(),
        message: z.string(),
        details: z.unknown().optional()
      })
    })
    .safeParse(payload);

  if (parsed.success) {
    return new ApiClientError(parsed.data.error.message, status, parsed.data.error.code, parsed.data.error.details);
  }

  return new ApiClientError("Erreur réseau", status, "NETWORK_ERROR");
}
