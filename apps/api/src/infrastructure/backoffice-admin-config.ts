export type BackofficeAdminCredentials = { login: string; password: string };

const demoAdmin: BackofficeAdminCredentials = { login: "admin", password: "admin" };

export function resolveBackofficeAdmin(env: NodeJS.ProcessEnv): BackofficeAdminCredentials | null {
  const login = env.BACKOFFICE_ADMIN_LOGIN?.trim();
  const password = env.BACKOFFICE_ADMIN_PASSWORD;
  if (login !== undefined && login.length > 0 && password !== undefined && password.length > 0) return { login, password };
  return env.NODE_ENV === "production" ? null : demoAdmin;
}
