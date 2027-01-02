import { render, screen, within } from "@testing-library/react";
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

const notes = [
  {
    id: "1",
    userId: "u1",
    title: "Beta note",
    content: "Two",
    createdAt: "2026-01-02T00:00:00.000Z",
  },
  {
    id: "2",
    userId: "u1",
    title: "Alpha note",
    content: "One",
    createdAt: "2026-01-01T00:00:00.000Z",
  },
];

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

  it("marks the date column as the active sort by default", async () => {
    vi.mocked(api.get).mockResolvedValueOnce(notes);
    renderView();

    await screen.findByText("Beta note");
    expect(
      screen.getByRole("columnheader", { name: en.notes.columnCreated })
    ).toHaveAttribute("aria-sort", "descending");
    expect(
      screen.getByRole("columnheader", { name: en.notes.columnTitle })
    ).not.toHaveAttribute("aria-sort");
  });

  it("sorts by title from the keyboard and moves aria-sort to the title column", async () => {
    vi.mocked(api.get).mockResolvedValueOnce(notes);
    renderView();
    await screen.findByText("Beta note");

    const titleButton = screen.getByRole("button", {
      name: en.notes.columnTitle,
    });
    titleButton.focus();
    await userEvent.keyboard("{Enter}");

    expect(
      screen.getByRole("columnheader", { name: en.notes.columnTitle })
    ).toHaveAttribute("aria-sort", "ascending");
    expect(
      screen.getByRole("columnheader", { name: en.notes.columnCreated })
    ).not.toHaveAttribute("aria-sort");
    const rows = screen.getAllByRole("row").slice(1);
    expect(rows[0]).toHaveTextContent("Alpha note");
    expect(rows[1]).toHaveTextContent("Beta note");
  });

  it("renders the actions column header without a button", async () => {
    vi.mocked(api.get).mockResolvedValueOnce(notes);
    renderView();
    await screen.findByText("Beta note");

    const actionsHeader = screen.getByRole("columnheader", {
      name: en.notes.columnActions,
    });
    expect(within(actionsHeader).queryByRole("button")).not.toBeInTheDocument();
  });
});
