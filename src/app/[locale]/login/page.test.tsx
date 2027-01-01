import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { NextIntlClientProvider } from "next-intl";
import { toast } from "sonner";
import { afterEach, describe, expect, it, vi } from "vitest";
import pt from "../../../../messages/pt.json";
import LoginPage from "./page";

const fetchMock = vi.hoisted(() => {
  const fn = vi.fn();
  globalThis.fetch = fn;
  return fn;
});

vi.mock("sonner", () => ({ toast: { error: vi.fn(), success: vi.fn() } }));

vi.mock("@/i18n/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
  Link: ({ children, href }: { children: React.ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  ),
}));

async function submitLogin() {
  render(
    <NextIntlClientProvider locale="pt" messages={pt}>
      <LoginPage />
    </NextIntlClientProvider>
  );
  const user = userEvent.setup();
  await user.type(screen.getByLabelText("Email"), "ana@example.com");
  await user.type(screen.getByLabelText("Senha"), "secret123");
  await user.click(screen.getByRole("button", { name: "Entrar" }));
}

describe("LoginPage", () => {
  afterEach(() => {
    fetchMock.mockReset();
    vi.mocked(toast.error).mockReset();
  });

  it("shows the Portuguese generic error and re-enables the button when the request fails", async () => {
    fetchMock.mockRejectedValue(new TypeError("Failed to fetch"));
    await submitLogin();

    await vi.waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith("Não foi possível entrar.")
    );
    expect(screen.getByRole("button", { name: "Entrar" })).toBeEnabled();
  });

  it("shows the translated message for a known auth error code", async () => {
    fetchMock.mockImplementation(
      async () =>
        new Response(
          JSON.stringify({
            code: "INVALID_EMAIL_OR_PASSWORD",
            message: "Invalid email or password",
          }),
          { status: 401, headers: { "content-type": "application/json" } }
        )
    );
    await submitLogin();

    await vi.waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith("Email ou senha inválidos.")
    );
  });
});
