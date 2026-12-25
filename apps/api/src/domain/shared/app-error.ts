export type AppErrorCode =
  | "VALIDATION_ERROR"
  | "UNAUTHORIZED"
  | "INVALID_CREDENTIALS"
  | "INVALID_GOOGLE_TOKEN"
  | "INVALID_APPLE_TOKEN"
  | "NOT_FOUND"
  | "CONFLICT"
  | "FORBIDDEN"
  | "STAFF_ACCOUNT_RESTRICTED"
  | "TOO_MANY_ATTEMPTS"
  | "INVITATION_DATE_OUT_OF_RANGE"
  | "INVITATION_ALREADY_ACTIVE"
  | "INVITATION_CANCELLED"
  | "INVALID_INVITATION_RESPONSE"
  | "PUBLIC_TAG_GENERATION_FAILED";

export class AppError extends Error {
  readonly code: AppErrorCode;
  readonly httpStatus: number;
  readonly details: unknown | undefined;

  constructor(code: AppErrorCode, message: string, httpStatus: number, details?: unknown) {
    super(message);
    this.name = "AppError";
    this.code = code;
    this.httpStatus = httpStatus;
    this.details = details;
  }
}

export const AppErrors = {
  validation: (message: string, details?: unknown) => new AppError("VALIDATION_ERROR", message, 400, details),
  unauthorized: () => new AppError("UNAUTHORIZED", "Authentication required", 401),
  invalidCredentials: () => new AppError("INVALID_CREDENTIALS", "Invalid credentials", 401),
  invalidAppleToken: () => new AppError("INVALID_APPLE_TOKEN", "Connexion Apple expirée ou invalide. Recommence la connexion.", 401),
  invalidGoogleToken: () => new AppError("INVALID_GOOGLE_TOKEN", "Invalid Google authentication token", 401),
  notFound: (message = "Resource not found") => new AppError("NOT_FOUND", message, 404),
  conflict: (message: string) => new AppError("CONFLICT", message, 409),
  staffAccountRestricted: () => new AppError("STAFF_ACCOUNT_RESTRICTED", "Ce compte d’accueil sert uniquement à valider les places.", 403),
  forbidden: (message = "Forbidden") => new AppError("FORBIDDEN", message, 403),
  tooManyAttempts: (retryAfterSeconds: number) =>
    new AppError("TOO_MANY_ATTEMPTS", `Trop de tentatives. Réessaie dans ${Math.ceil(retryAfterSeconds / 60)} min.`, 429, { retryAfterSeconds }),
  invitationDateOutOfRange: () =>
    new AppError("INVITATION_DATE_OUT_OF_RANGE", "Invitation time must be between today and 60 days from now", 400),
  invitationAlreadyActive: (invitationId: string) =>
    new AppError("INVITATION_ALREADY_ACTIVE", "You already have an active invitation", 409, { invitationId }),
  invitationCancelled: () => new AppError("INVITATION_CANCELLED", "Invitation has been cancelled", 409),
  invalidInvitationResponse: (message: string) => new AppError("INVALID_INVITATION_RESPONSE", message, 400),
  publicTagGenerationFailed: () =>
    new AppError("PUBLIC_TAG_GENERATION_FAILED", "Could not generate a unique public tag", 500)
} as const;
