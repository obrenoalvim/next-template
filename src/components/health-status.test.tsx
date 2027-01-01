import { act, render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, expect, it, vi } from "vitest";
import { api } from "@/lib/api-client";
import en from "../../messages/en.json";
import { HealthStatus } from "./health-status";

vi.mock("@/lib/api-client", () => ({
  api: { get: vi.fn() },
}));

describe("HealthStatus", () => {
  it("shows database down once a later request fails", async () => {
    vi.mocked(api.get).mockResolvedValueOnce({ status: "ok", database: "up" });
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    render(
      <NextIntlClientProvider locale="en" messages={en}>
        <QueryClientProvider client={queryClient}>
          <HealthStatus />
        </QueryClientProvider>
      </NextIntlClientProvider>
    );

    expect(await screen.findByText("Database up")).toBeInTheDocument();

    vi.mocked(api.get).mockRejectedValueOnce(new Error("503"));
    await act(() => queryClient.refetchQueries({ queryKey: ["health"] }));

    expect(await screen.findByText("Database down")).toBeInTheDocument();
    expect(screen.queryByText("Database up")).not.toBeInTheDocument();
  });
});
