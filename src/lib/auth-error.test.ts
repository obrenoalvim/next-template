import { describe, expect, it } from "vitest";
import { authErrorKey } from "./auth-error";

describe("authErrorKey", () => {
  it.each([
    ["INVALID_EMAIL_OR_PASSWORD", "invalidCredentials"],
    ["USER_ALREADY_EXISTS", "userExists"],
    ["USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL", "userExists"],
    ["INVALID_PASSWORD", "wrongPassword"],
    ["INVALID_TOKEN", "invalidToken"],
  ])("maps %s to %s", (code, key) => {
    expect(authErrorKey({ code, status: 400 })).toBe(key);
  });

  it("maps status 429 to rateLimited whatever the code", () => {
    expect(authErrorKey({ code: "INVALID_TOKEN", status: 429 })).toBe(
      "rateLimited"
    );
    expect(authErrorKey({ status: 429 })).toBe("rateLimited");
  });

  it("returns null for an unknown code", () => {
    expect(authErrorKey({ code: "SOMETHING_ELSE", status: 400 })).toBeNull();
  });
});
