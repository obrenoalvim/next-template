export type AuthErrorKey =
  | "invalidCredentials"
  | "userExists"
  | "wrongPassword"
  | "invalidToken"
  | "rateLimited";

export function authErrorKey(error: {
  code?: string;
  status?: number;
}): AuthErrorKey | null {
  if (error.status === 429) return "rateLimited";
  switch (error.code) {
    case "INVALID_EMAIL_OR_PASSWORD":
      return "invalidCredentials";
    case "USER_ALREADY_EXISTS":
    case "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL":
      return "userExists";
    case "INVALID_PASSWORD":
      return "wrongPassword";
    case "INVALID_TOKEN":
      return "invalidToken";
    default:
      return null;
  }
}
