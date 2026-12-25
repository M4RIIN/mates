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
import type { ListNearbyInvitationsUseCase } from "../application/use-cases/list-nearby-invitations.use-case.js";
import { ListNearbyInvitationsUseCase as ListNearbyInvitations } from "../application/use-cases/list-nearby-invitations.use-case.js";
import type { JoinPublicInvitationUseCase } from "../application/use-cases/join-public-invitation.use-case.js";
import { JoinPublicInvitationUseCase as JoinPublicInvitation } from "../application/use-cases/join-public-invitation.use-case.js";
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
import { GetEstablishmentEventUseCase } from "../application/use-cases/get-establishment-event.use-case.js";
import { ListNearbyEventsUseCase } from "../application/use-cases/list-nearby-events.use-case.js";
import { AuthenticateBackofficeUseCase } from "../application/use-cases/authenticate-backoffice.use-case.js";
import { CreateEstablishmentEventUseCase } from "../application/use-cases/create-establishment-event.use-case.js";
import { DeleteEstablishmentEventUseCase } from "../application/use-cases/delete-establishment-event.use-case.js";
import { EnsureBackofficeAdminUseCase } from "../application/use-cases/ensure-backoffice-admin.use-case.js";
import { GetBackofficeAccountUseCase } from "../application/use-cases/get-backoffice-account.use-case.js";
import { ListEstablishmentAccountsUseCase } from "../application/use-cases/list-establishment-accounts.use-case.js";
import { ListOwnEstablishmentEventsUseCase } from "../application/use-cases/list-own-establishment-events.use-case.js";
import { RequestEstablishmentAccountUseCase } from "../application/use-cases/request-establishment-account.use-case.js";
import { ReviewEstablishmentAccountUseCase } from "../application/use-cases/review-establishment-account.use-case.js";
import { CancelEventSeatUseCase } from "../application/use-cases/cancel-event-seat.use-case.js";
import { CheckInReservationUseCase } from "../application/use-cases/check-in-reservation.use-case.js";
import { CreateStaffAccountUseCase } from "../application/use-cases/create-staff-account.use-case.js";
import { ListMyReservedEventsUseCase } from "../application/use-cases/list-my-reserved-events.use-case.js";
import { ListEventGuestsUseCase } from "../application/use-cases/list-event-guests.use-case.js";
import { ListStaffEventsUseCase } from "../application/use-cases/list-staff-events.use-case.js";
import { GetStaffProfileUseCase } from "../application/use-cases/get-staff-profile.use-case.js";
import { GetStoredPhotoUseCase } from "../application/use-cases/get-stored-photo.use-case.js";
import { ListStaffAccountsUseCase } from "../application/use-cases/list-staff-accounts.use-case.js";
import { RemoveStaffAccountUseCase } from "../application/use-cases/remove-staff-account.use-case.js";
import { ReserveEventSeatUseCase } from "../application/use-cases/reserve-event-seat.use-case.js";
import { SetEstablishmentPhotoUseCase } from "../application/use-cases/set-establishment-photo.use-case.js";
import { StorePhotoUseCase } from "../application/use-cases/store-photo.use-case.js";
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
import { PostgresBackofficeAccountRepository } from "./repositories/postgres-backoffice-account.repository.js";
import { PostgresEstablishmentEventRepository } from "./repositories/postgres-establishment-event.repository.js";
import { PostgresEstablishmentStaffRepository } from "./repositories/postgres-establishment-staff.repository.js";
import { PostgresEventReservationRepository } from "./repositories/postgres-event-reservation.repository.js";
import { PostgresPhotoRepository } from "./repositories/postgres-photo.repository.js";
import { PostgresInvitationRepository } from "./repositories/postgres-invitation.repository.js";
import { PostgresPushTokenRepository } from "./repositories/postgres-push-token.repository.js";
import { PostgresUserRepository } from "./repositories/postgres-user.repository.js";
import { BcryptPasswordHasher } from "./security/bcrypt-password-hasher.js";
import { GoogleIdentityTokenVerifier } from "./security/google-identity-token-verifier.js";
import { BackofficeSessionService } from "./security/backoffice-session-service.js";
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
  listNearbyInvitations: ListNearbyInvitationsUseCase;
  joinPublicInvitation: JoinPublicInvitationUseCase;
  listCreatedInvitations: ListCreatedInvitationsUseCase;
  registerPushToken: RegisterPushTokenUseCase;
  searchPlaces: SearchPlacesUseCase;
  listNearbyEvents: ListNearbyEventsUseCase;
  getEstablishmentEvent: GetEstablishmentEventUseCase;
  ensureBackofficeAdmin: EnsureBackofficeAdminUseCase;
  authenticateBackoffice: AuthenticateBackofficeUseCase;
  getBackofficeAccount: GetBackofficeAccountUseCase;
  requestEstablishmentAccount: RequestEstablishmentAccountUseCase;
  listEstablishmentAccounts: ListEstablishmentAccountsUseCase;
  reviewEstablishmentAccount: ReviewEstablishmentAccountUseCase;
  createEstablishmentEvent: CreateEstablishmentEventUseCase;
  listOwnEstablishmentEvents: ListOwnEstablishmentEventsUseCase;
  deleteEstablishmentEvent: DeleteEstablishmentEventUseCase;
  storePhoto: StorePhotoUseCase;
  getStoredPhoto: GetStoredPhotoUseCase;
  setEstablishmentPhoto: SetEstablishmentPhotoUseCase;
  reserveEventSeat: ReserveEventSeatUseCase;
  cancelEventSeat: CancelEventSeatUseCase;
  checkInReservation: CheckInReservationUseCase;
  getStaffProfile: GetStaffProfileUseCase;
  listStaffEvents: ListStaffEventsUseCase;
  listMyReservedEvents: ListMyReservedEventsUseCase;
  listEventGuests: ListEventGuestsUseCase;
  createStaffAccount: CreateStaffAccountUseCase;
  listStaffAccounts: ListStaffAccountsUseCase;
  removeStaffAccount: RemoveStaffAccountUseCase;
};

export type AuthConfig = {
  passwordAuthEnabled: boolean;
  googleAuthEnabled: boolean;
  appleAuthEnabled: boolean;
};

export type AppContainer = {
  auth: AuthConfig;
  tokenService: TokenService;
  realtime: InMemoryRealtimeGateway;
  backofficeSessions: BackofficeSessionService;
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
  const establishmentEvents = new PostgresEstablishmentEventRepository(db);
  const backofficeAccounts = new PostgresBackofficeAccountRepository(db);
  const eventReservations = new PostgresEventReservationRepository(db);
  const staff = new PostgresEstablishmentStaffRepository(db);
  const photos = new PostgresPhotoRepository(db);
  const storePhoto = new StorePhotoUseCase(photos);
  const placeSearch = createPlaceSearchAdapter(env);
  const passwordHasher = new BcryptPasswordHasher();
  const tokenService = new JoseTokenService(
    requireEnv(env, "JWT_SECRET"),
    Number.parseInt(env.JWT_EXPIRES_IN_DAYS ?? "30", 10)
  );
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
  const respondToInvitation = new RespondToInvitation(invitations, realtime, { pushTokens, notifications });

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
    realtime,
    backofficeSessions: new BackofficeSessionService(requireEnv(env, "JWT_SECRET"), 7),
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
      cancelInvitation: new CancelInvitation(invitations, pushTokens, notifications, realtime),
      respondToInvitation,
      joinPublicInvitation: new JoinPublicInvitation(invitations, respondToInvitation),
      listNearbyInvitations: new ListNearbyInvitations(invitations),
      trackInvitationAuditEvent: new TrackInvitationAuditEvent(invitations),
      getInvitationDetails: new GetInvitationDetails(invitations),
      getActiveCreatedInvitation: new GetActiveCreatedInvitation(invitations),
      listReceivedInvitations: new ListReceivedInvitations(invitations),
      listCreatedInvitations: new ListCreatedInvitations(invitations),
      registerPushToken: new RegisterPushToken(pushTokens),
      searchPlaces: new SearchPlaces(placeSearch, new PostgresEstablishmentRepository(db)),
      listNearbyEvents: new ListNearbyEventsUseCase(establishmentEvents),
      getEstablishmentEvent: new GetEstablishmentEventUseCase(establishmentEvents),
      ensureBackofficeAdmin: new EnsureBackofficeAdminUseCase(backofficeAccounts, passwordHasher),
      authenticateBackoffice: new AuthenticateBackofficeUseCase(backofficeAccounts, passwordHasher),
      getBackofficeAccount: new GetBackofficeAccountUseCase(backofficeAccounts),
      requestEstablishmentAccount: new RequestEstablishmentAccountUseCase(backofficeAccounts, placeSearch, passwordHasher),
      listEstablishmentAccounts: new ListEstablishmentAccountsUseCase(backofficeAccounts),
      reviewEstablishmentAccount: new ReviewEstablishmentAccountUseCase(backofficeAccounts),
      createEstablishmentEvent: new CreateEstablishmentEventUseCase(establishmentEvents, storePhoto),
      listOwnEstablishmentEvents: new ListOwnEstablishmentEventsUseCase(establishmentEvents),
      deleteEstablishmentEvent: new DeleteEstablishmentEventUseCase(establishmentEvents),
      storePhoto,
      getStoredPhoto: new GetStoredPhotoUseCase(photos),
      setEstablishmentPhoto: new SetEstablishmentPhotoUseCase(backofficeAccounts, storePhoto),
      reserveEventSeat: new ReserveEventSeatUseCase(eventReservations),
      cancelEventSeat: new CancelEventSeatUseCase(eventReservations),
      checkInReservation: new CheckInReservationUseCase(eventReservations, staff),
      getStaffProfile: new GetStaffProfileUseCase(staff),
      listMyReservedEvents: new ListMyReservedEventsUseCase(establishmentEvents),
      listStaffEvents: new ListStaffEventsUseCase(establishmentEvents, staff),
      listEventGuests: new ListEventGuestsUseCase(establishmentEvents, eventReservations, staff),
      createStaffAccount: new CreateStaffAccountUseCase(users, staff, passwordHasher),
      listStaffAccounts: new ListStaffAccountsUseCase(staff),
      removeStaffAccount: new RemoveStaffAccountUseCase(staff, users)
    }
  };
}
