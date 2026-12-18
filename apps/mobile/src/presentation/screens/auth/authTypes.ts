export type AuthFailure = {
  title: string;
  message: string;
};

export type PendingProfile =
  | { provider: "google"; idToken: string }
  | { provider: "apple"; profileToken: string };

export type AuthCallbacks = {
  onAuthenticated: () => void;
  onProfileRequired: (profile: PendingProfile) => void;
  onFailure: (failure: AuthFailure) => void;
};
