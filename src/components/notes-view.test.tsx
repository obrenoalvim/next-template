import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { NextIntlClientProvider } from "next-intl";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { api } from "@/lib/api-client";
import en from "../../messages/en.json";
import { NotesView } from "./notes-view";

vi.mock("@/lib/api-client", () => ({
  api: { get: vi.fn(), post: vi.fn(), delete: vi.fn() },
}));

function renderView() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <NextIntlClientProvider locale="en" messages={en}>
      <QueryClientProvider client={queryClient}>
        <NotesView />
      </QueryClientProvider>
    </NextIntlClientProvider>
  );
}

describe("NotesView", () => {
  beforeEach(() => {
    vi.mocked(api.get).mockReset();
  });

  it("shows an alert and a retry button when loading fails, then loads the notes on retry", async () => {
    vi.mocked(api.get).mockRejectedValueOnce(new Error("offline"));
    renderView();

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Could not load your notes."
    );
    expect(screen.queryByText("No notes yet.")).not.toBeInTheDocument();

    vi.mocked(api.get).mockResolvedValueOnce([
      {
        id: "1",
        userId: "u1",
        title: "First note",
        content: "Body",
        createdAt: "2026-01-01T00:00:00.000Z",
      },
    ]);
    await userEvent.click(screen.getByRole("button", { name: "Try again" }));

    expect(await screen.findByText("First note")).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});
