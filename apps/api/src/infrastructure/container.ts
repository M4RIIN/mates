import { AppleAuthUseCase } from "../application/use-cases/apple-auth.use-case.js";
import { DeleteAccountUseCase } from "../application/use-cases/delete-account.use-case.js";
import type { AppleIdentityService } from "../application/ports/apple-identity-service.js";
import { NativeAppleIdentityService } from "./security/apple-identity-service.js";
import { InvitationSharingUseCase } from "../application/use-cases/invitation-sharing.use-case.js";
import { PostgresInvitationSharingRepository } from "./repositories/postgres-invitation-sharing.repository.js";
import type { AddFriendUseCase } from "../application/use-cases/add-friend.use-case.js";
import { AddFriendUseCase as AddFriend } from "../application/use-cases/add-friend.use-case.js";
import type { AcceptFriendRequestUseCase } from "../application/use-cases/accept-friend-request.use-case.js";
import { AcceptFriendRequestUseCase as AcceptFriendRequest } from "../application/use-cases/accept-friend-request.use-case.js";
import type { CreateFriendGroupUseCase } from "../application/use-cases/create-friend-group.use-case.js";
import { CreateFriendGroupUseCase as CreateFriendGroup } from "../application/use-cases/create-friend-group.use-case.js";
import type { AuthenticateGoogleUseCase } from "../application/use-cases/authenticate-google.use-case.js";
import { AuthenticateGoogleUseCase as AuthenticateGoogle } from "../application/use-cases/authenticate-google.use-case.js";
import type { CompleteGoogleProfileUseCase } from "../application/use-cases/complete-google-profile.use-case.js";
import { CompleteGoogleProfileUseCase as CompleteGoogleProfile } from "../application/use-cases/complete-google-profile.use-case.js";
import type { CreateInvitationUseCase } from "../application/use-cases/create-invitation.use-case.js";
import { CreateInvitationUseCase as CreateInvitation } from "../application/use-cases/create-invitation.use-case.js";
import type { CancelInvitationUseCase } from "../application/use-cases/cancel-invitation.use-case.js";
import { CancelInvitationUseCase as CancelInvitation } from "../application/use-cases/cancel-invitation.use-case.js";
import type { GetActiveCreatedInvitationUseCase } from "../application/use-cases/get-active-created-invitation.use-case.js";
import { GetActiveCreatedInvitationUseCase as GetActiveCreatedInvitation } from "../application/use-cases/get-active-created-invitation.use-case.js";
import type { GetCurrentUserUseCase } from "../application/use-cases/get-current-user.use-case.js";
import { CompleteOnboardingUseCase } from "../application/use-cases/complete-onboarding.use-case.js";
import { GetCurrentUserUseCase as GetCurrentUser } from "../application/use-cases/get-current-user.use-case.js";
import type { GetInvitationDetailsUseCase } from "../application/use-cases/get-invitation-details.use-case.js";
import { GetInvitationDetailsUseCase as GetInvitationDetails } from "../application/use-cases/get-invitation-details.use-case.js";
import type { ListCreatedInvitationsUseCase } from "../application/use-cases/list-created-invitations.use-case.js";
import { ListCreatedInvitationsUseCase as ListCreatedInvitations } from "../application/use-cases/list-created-invitations.use-case.js";
import type { ListFriendsUseCase } from "../application/use-cases/list-friends.use-case.js";
import { ListFriendsUseCase as ListFriends } from "../application/use-cases/list-friends.use-case.js";
import type { ListFriendGroupsUseCase } from "../application/use-cases/list-friend-groups.use-case.js";
import { ListFriendGroupsUseCase as ListFriendGroups } from "../application/use-cases/list-friend-groups.use-case.js";
import type { UpdateFriendGroupMembersUseCase } from "../application/use-cases/update-friend-group-members.use-case.js";
import { UpdateFriendGroupMembersUseCase as UpdateFriendGroupMembers } from "../application/use-cases/update-friend-group-members.use-case.js";
import type { ListReceivedFriendRequestsUseCase } from "../application/use-cases/list-received-friend-requests.use-case.js";
import { ListReceivedFriendRequestsUseCase as ListReceivedFriendRequests } from "../application/use-cases/list-received-friend-requests.use-case.js";
import type { ListSentFriendRequestsUseCase } from "../application/use-cases/list-sent-friend-requests.use-case.js";
import { ListSentFriendRequestsUseCase as ListSentFriendRequests } from "../application/use-cases/list-sent-friend-requests.use-case.js";
import type { ListReceivedInvitationsUseCase } from "../application/use-cases/list-received-invitations.use-case.js";
import { ListReceivedInvitationsUseCase as ListReceivedInvitations } from "../application/use-cases/list-received-invitations.use-case.js";
import type { LoginUserUseCase } from "../application/use-cases/login-user.use-case.js";
import { LoginUserUseCase as LoginUser } from "../application/use-cases/login-user.use-case.js";
import type { RegisterPushTokenUseCase } from "../application/use-cases/register-push-token.use-case.js";
import { RegisterPushTokenUseCase as RegisterPushToken } from "../application/use-cases/register-push-token.use-case.js";
import type { RegisterUserUseCase } from "../application/use-cases/register-user.use-case.js";
import { RegisterUserUseCase as RegisterUser } from "../application/use-cases/register-user.use-case.js";
import type { RespondToInvitationUseCase } from "../application/use-cases/respond-to-invitation.use-case.js";
import { RespondToInvitationUseCase as RespondToInvitation } from "../application/use-cases/respond-to-invitation.use-case.js";
import type { SearchUserByPublicTagUseCase } from "../application/use-cases/search-user-by-public-tag.use-case.js";
import { SearchUserByPublicTagUseCase as SearchUserByPublicTag } from "../application/use-cases/search-user-by-public-tag.use-case.js";
import type { SearchPlacesUseCase } from "../application/use-cases/search-places.use-case.js";
import { SearchPlacesUseCase as SearchPlaces } from "../application/use-cases/search-places.use-case.js";
import type { SendInvitationToFriendsUseCase } from "../application/use-cases/send-invitation-to-friends.use-case.js";
import { SendInvitationToFriendsUseCase as SendInvitationToFriends } from "../application/use-cases/send-invitation-to-friends.use-case.js";
import type { TrackInvitationAuditEventUseCase } from "../application/use-cases/track-invitation-audit-event.use-case.js";
import { TrackInvitationAuditEventUseCase as TrackInvitationAuditEvent } from "../application/use-cases/track-invitation-audit-event.use-case.js";
import { ManageVenueEventsUseCase } from "../application/use-cases/manage-venue-events.use-case.js";
import { RecordSubscriptionUseCase } from "../application/use-cases/record-subscription.use-case.js";
import { UpdateVenueReservationUseCase } from "../application/use-cases/update-venue-reservation.use-case.js";
import { VenueEventCatalogUseCase } from "../application/use-cases/venue-event-catalog.use-case.js";
import { VenueSessionUseCase } from "../application/use-cases/venue-session.use-case.js";
import { PostgresVenueAccountRepository } from "./repositories/postgres-venue-account.repository.js";
import { PostgresVenueEventCatalogRepository, PostgresVenueEventManagementRepository } from "./repositories/postgres-venue-event.repository.js";
import type { PlaceSearchPort } from "../application/ports/place-search-port.js";
import type { TokenService } from "../application/ports/token-service.js";
import type { GoogleIdentityVerifier } from "../application/ports/google-identity-verifier.js";
import { AppErrors } from "../domain/shared/app-error.js";
import { createDb } from "./db/client.js";
import { ConsoleNotificationGateway } from "./notifications/console-notification.gateway.js";
import { ExpoPushNotificationGateway } from "./notifications/expo-push-notification.gateway.js";
import { FirebaseCloudMessagingGateway } from "./notifications/firebase-cloud-messaging.gateway.js";
import { MapboxPlaceSearchAdapter } from "./places/mapbox-place-search.adapter.js";
import { MockPlaceSearchAdapter } from "./places/mock-place-search.adapter.js";
import { PhotonPlaceSearchAdapter } from "./places/photon-place-search.adapter.js";
import { InMemoryRealtimeGateway } from "./realtime/in-memory-realtime.gateway.js";
import { PostgresFriendGroupRepository } from "./repositories/postgres-friend-group.repository.js";
import { PostgresFriendshipRepository } from "./repositories/postgres-friendship.repository.js";
import { PostgresEstablishmentRepository } from "./repositories/postgres-establishment.repository.js";
import { PostgresInvitationRepository } from "./repositories/postgres-invitation.repository.js";
import { PostgresPushTokenRepository } from "./repositories/postgres-push-token.repository.js";
import { PostgresUserRepository } from "./repositories/postgres-user.repository.js";
import { BcryptPasswordHasher } from "./security/bcrypt-password-hasher.js";
import { GoogleIdentityTokenVerifier } from "./security/google-identity-token-verifier.js";
import { JoseTokenService } from "./security/jose-token-service.js";

export type AppUseCases = {
  appleAuth: AppleAuthUseCase;
  deleteAccount: DeleteAccountUseCase;
  invitationSharing: InvitationSharingUseCase;
  registerUser: RegisterUserUseCase;
  loginUser: LoginUserUseCase;
  authenticateGoogle: AuthenticateGoogleUseCase;
  completeGoogleProfile: CompleteGoogleProfileUseCase;
  getCurrentUser: GetCurrentUserUseCase;
  completeOnboarding: CompleteOnboardingUseCase;
  addFriend: AddFriendUseCase;
  acceptFriendRequest: AcceptFriendRequestUseCase;
  listFriends: ListFriendsUseCase;
  createFriendGroup: CreateFriendGroupUseCase;
  listFriendGroups: ListFriendGroupsUseCase;
  updateFriendGroupMembers: UpdateFriendGroupMembersUseCase;
  listReceivedFriendRequests: ListReceivedFriendRequestsUseCase;
  listSentFriendRequests: ListSentFriendRequestsUseCase;
  searchUserByPublicTag: SearchUserByPublicTagUseCase;
  createInvitation: CreateInvitationUseCase;
  sendInvitationToFriends: SendInvitationToFriendsUseCase;
  cancelInvitation: CancelInvitationUseCase;
  respondToInvitation: RespondToInvitationUseCase;
  trackInvitationAuditEvent: TrackInvitationAuditEventUseCase;
  getInvitationDetails: GetInvitationDetailsUseCase;
  getActiveCreatedInvitation: GetActiveCreatedInvitationUseCase;
  listReceivedInvitations: ListReceivedInvitationsUseCase;
  listCreatedInvitations: ListCreatedInvitationsUseCase;
  registerPushToken: RegisterPushTokenUseCase;
  searchPlaces: SearchPlacesUseCase;
  venueEventCatalog: VenueEventCatalogUseCase;
  updateVenueReservation: UpdateVenueReservationUseCase;
  venueSession: VenueSessionUseCase;
  manageVenueEvents: ManageVenueEventsUseCase;
  recordSubscription: RecordSubscriptionUseCase;
};

export type AuthConfig = {
  passwordAuthEnabled: boolean;
  googleAuthEnabled: boolean;
  appleAuthEnabled: boolean;
};

export type AppContainer = {
  auth: AuthConfig;
  tokenService: TokenService;
  venueTokenService: TokenService;
  billingWebhookSecret: string | undefined;
  realtime: InMemoryRealtimeGateway;
  useCases: AppUseCases;
};

function requireEnv(env: NodeJS.ProcessEnv, key: string): string {
  const value = env[key];
  if (value === undefined || value.trim().length === 0) {
    throw new Error(`Missing required environment variable ${key}`);
  }

  return value;
}

function optionalEnv(env: NodeJS.ProcessEnv, key: string): string | undefined {
  const value = env[key]?.trim();
  return value !== undefined && value.length > 0 ? value : undefined;
}

function booleanEnv(env: NodeJS.ProcessEnv, key: string, defaultValue: boolean): boolean {
  const value = optionalEnv(env, key);
  if (value === undefined) {
    return defaultValue;
  }

  const normalizedValue = value.toLowerCase();
  if (normalizedValue === "true" || normalizedValue === "1" || normalizedValue === "yes" || normalizedValue === "on") {
    return true;
  }

  if (normalizedValue === "false" || normalizedValue === "0" || normalizedValue === "no" || normalizedValue === "off") {
    return false;
  }

  throw new Error(`Invalid boolean environment variable ${key}: ${value}`);
}

function requireGoogleClientIds(env: NodeJS.ProcessEnv): string[] {
  const clientIds = [
    optionalEnv(env, "GOOGLE_WEB_CLIENT_ID") ?? optionalEnv(env, "EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID"),
    optionalEnv(env, "GOOGLE_IOS_CLIENT_ID") ?? optionalEnv(env, "EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID"),
    optionalEnv(env, "GOOGLE_ANDROID_CLIENT_ID") ?? optionalEnv(env, "EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID"),
    ...(optionalEnv(env, "GOOGLE_CLIENT_IDS")?.split(",") ?? [])
  ]
    .map((clientId) => clientId?.trim())
    .filter((clientId): clientId is string => clientId !== undefined && clientId.length > 0);

  const uniqueClientIds = [...new Set(clientIds)];
  if (uniqueClientIds.length === 0) {
    throw new Error(
      "Missing required environment variable GOOGLE_CLIENT_IDS or GOOGLE_WEB_CLIENT_ID/GOOGLE_IOS_CLIENT_ID/GOOGLE_ANDROID_CLIENT_ID"
    );
  }

  return uniqueClientIds;
}

function createPlaceSearchAdapter(env: NodeJS.ProcessEnv): PlaceSearchPort {
  const provider = optionalEnv(env, "PLACES_PROVIDER") ?? "photon";
  if (provider === "mock") {
    return new MockPlaceSearchAdapter();
  }

  const mapboxAccessToken = optionalEnv(env, "MAPBOX_ACCESS_TOKEN");
  if (provider === "mapbox" && mapboxAccessToken !== undefined) {
    return new MapboxPlaceSearchAdapter(mapboxAccessToken);
  }

  return new PhotonPlaceSearchAdapter(optionalEnv(env, "PHOTON_BASE_URL"), optionalEnv(env, "PHOTON_LANGUAGE") ?? "fr");
}

export function createContainerFromEnv(env: NodeJS.ProcessEnv): AppContainer {
  const db = createDb(requireEnv(env, "DATABASE_URL"));
  const auth = {
    passwordAuthEnabled: booleanEnv(env, "AUTH_PASSWORD_ENABLED", true),
    appleAuthEnabled: booleanEnv(env, "AUTH_APPLE_ENABLED", false),
    googleAuthEnabled: booleanEnv(env, "AUTH_GOOGLE_ENABLED", true)
  } satisfies AuthConfig;

  const users = new PostgresUserRepository(db);
  const friendships = new PostgresFriendshipRepository(db);
  const friendGroups = new PostgresFriendGroupRepository(db);
  const invitations = new PostgresInvitationRepository(db);
  const pushTokens = new PostgresPushTokenRepository(db);
  const placeSearch = createPlaceSearchAdapter(env);
  const passwordHasher = new BcryptPasswordHasher();
  const tokenService = new JoseTokenService(
    requireEnv(env, "JWT_SECRET"),
    Number.parseInt(env.JWT_EXPIRES_IN_DAYS ?? "30", 10)
  );
  const venueTokenService = new JoseTokenService(
    `${requireEnv(env, "JWT_SECRET")}:venue-console`,
    Number.parseInt(env.JWT_EXPIRES_IN_DAYS ?? "30", 10)
  );
  const venueAccounts = new PostgresVenueAccountRepository(db);
  const googleIdentity: GoogleIdentityVerifier = auth.googleAuthEnabled
    ? new GoogleIdentityTokenVerifier(requireGoogleClientIds(env))
    : {
        verifyIdToken: async () => {
          throw AppErrors.forbidden("Google authentication is disabled");
        }
      };
  const disabledApple = async (): Promise<never> => { throw AppErrors.forbidden("Apple authentication is disabled"); };
  const appleIdentity: AppleIdentityService = auth.appleAuthEnabled
    ? new NativeAppleIdentityService({
        clientId: requireEnv(env, "APPLE_CLIENT_ID"), teamId: requireEnv(env, "APPLE_TEAM_ID"),
        keyId: requireEnv(env, "APPLE_KEY_ID"), privateKey: requireEnv(env, "APPLE_PRIVATE_KEY"),
        encryptionSecret: requireEnv(env, "APPLE_TOKEN_ENCRYPTION_SECRET")
      })
    : { createChallenge: disabledApple, authenticate: disabledApple, createProfileToken: disabledApple,
        verifyProfileToken: disabledApple, revoke: disabledApple };
  const notifications =
    env.NOTIFICATION_PROVIDER === "expo"
      ? new ExpoPushNotificationGateway()
      : env.NOTIFICATION_PROVIDER === "firebase"
        ? new FirebaseCloudMessagingGateway(env.FIREBASE_SERVICE_ACCOUNT_JSON)
        : new ConsoleNotificationGateway();
  const realtime = new InMemoryRealtimeGateway();
  const cancelInvitation = new CancelInvitation(invitations, pushTokens, notifications, realtime);
  const venueEvents = new PostgresVenueEventManagementRepository(db);

  return {
    auth,
    tokenService: {
      sign: (payload) => tokenService.sign(payload),
      verify: async (token) => {
        const payload = await tokenService.verify(token);
        if (await users.findById(payload.userId) === null) throw AppErrors.unauthorized();
        return payload;
      }
    },
    venueTokenService,
    billingWebhookSecret: optionalEnv(env, "BILLING_WEBHOOK_SECRET"),
    realtime,
    useCases: {
      invitationSharing: new InvitationSharingUseCase(invitations, new PostgresInvitationSharingRepository(db), realtime),
      appleAuth: new AppleAuthUseCase(users, appleIdentity, tokenService),
      deleteAccount: new DeleteAccountUseCase(users, appleIdentity),
      registerUser: new RegisterUser(users, passwordHasher, tokenService),
      loginUser: new LoginUser(users, passwordHasher, tokenService),
      authenticateGoogle: new AuthenticateGoogle(users, googleIdentity, tokenService),
      completeGoogleProfile: new CompleteGoogleProfile(users, googleIdentity, tokenService),
      getCurrentUser: new GetCurrentUser(users),
      completeOnboarding: new CompleteOnboardingUseCase(users),
      addFriend: new AddFriend(users, friendships, pushTokens, notifications, realtime),
      acceptFriendRequest: new AcceptFriendRequest(friendships, users, realtime),
      listFriends: new ListFriends(friendships),
      createFriendGroup: new CreateFriendGroup(friendGroups, friendships),
      listFriendGroups: new ListFriendGroups(friendGroups),
      updateFriendGroupMembers: new UpdateFriendGroupMembers(friendGroups, friendships),
      listReceivedFriendRequests: new ListReceivedFriendRequests(friendships),
      listSentFriendRequests: new ListSentFriendRequests(friendships),
      searchUserByPublicTag: new SearchUserByPublicTag(users),
      createInvitation: new CreateInvitation(invitations),
      sendInvitationToFriends: new SendInvitationToFriends(
        invitations,
        friendGroups,
        friendships,
        users,
        pushTokens,
        notifications,
        realtime
      ),
      cancelInvitation,
      respondToInvitation: new RespondToInvitation(invitations, realtime, { pushTokens, notifications }),
      trackInvitationAuditEvent: new TrackInvitationAuditEvent(invitations),
      getInvitationDetails: new GetInvitationDetails(invitations),
      getActiveCreatedInvitation: new GetActiveCreatedInvitation(invitations),
      listReceivedInvitations: new ListReceivedInvitations(invitations),
      listCreatedInvitations: new ListCreatedInvitations(invitations),
      registerPushToken: new RegisterPushToken(pushTokens),
      searchPlaces: new SearchPlaces(placeSearch, new PostgresEstablishmentRepository(db)),
      venueEventCatalog: new VenueEventCatalogUseCase(new PostgresVenueEventCatalogRepository(db)),
      updateVenueReservation: new UpdateVenueReservationUseCase(invitations),
      venueSession: new VenueSessionUseCase(venueAccounts, passwordHasher, venueTokenService),
      manageVenueEvents: new ManageVenueEventsUseCase(venueAccounts, venueEvents, cancelInvitation),
      recordSubscription: new RecordSubscriptionUseCase(venueAccounts)
    }
  };
}
