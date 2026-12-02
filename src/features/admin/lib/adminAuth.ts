const ADMIN_SESSION_KEY = "borsada-admin-session";

export const DEMO_ADMIN = {
  email: "admin@platform.ly",
  password: "123456",
} as const;

export function isAdminLoggedIn(): boolean {
  if (typeof window === "undefined") return false;
  return sessionStorage.getItem(ADMIN_SESSION_KEY) === "1";
}

export function loginAdmin(email: string, password: string): boolean {
  const ok =
    email.trim().toLowerCase() === DEMO_ADMIN.email &&
    password === DEMO_ADMIN.password;
  if (ok) {
    sessionStorage.setItem(ADMIN_SESSION_KEY, "1");
  }
  return ok;
}

export function logoutAdmin() {
  sessionStorage.removeItem(ADMIN_SESSION_KEY);
}
