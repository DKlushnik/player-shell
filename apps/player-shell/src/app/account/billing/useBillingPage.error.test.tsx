import { beforeAll, describe, expect, it, vi } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { TenantProvider } from "@/tenant/TenantContext";
import { SessionProvider } from "@/session/SessionContext";
import { ApiError } from "@/api/types";
import { useBillingPage } from "./useBillingPage";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));

function Wrapper({ children }: { children: ReactNode }) {
  const [queryClient] = useState(() => new QueryClient({ defaultOptions: { queries: { retry: false } } }));
  return (
    <QueryClientProvider client={queryClient}>
      <TenantProvider>
        <SessionProvider>{children}</SessionProvider>
      </TenantProvider>
    </QueryClientProvider>
  );
}

beforeAll(() => {
  window.sessionStorage.setItem(
    "player-shell.session",
    JSON.stringify({ userId: "user-error", email: "error@tenant-alpha.example", token: "mock-token-user-error" }),
  );
});

describe("useBillingPage (billing service unavailable)", () => {
  it("surfaces the API error instead of a summary", async () => {
    const { result } = renderHook(() => useBillingPage(), { wrapper: Wrapper });

    await waitFor(() => expect(result.current.summaryQuery.isError).toBe(true));

    expect(result.current.summaryQuery.error).toBeInstanceOf(ApiError);
    expect((result.current.summaryQuery.error as ApiError).message).toBe(
      "Billing service is temporarily unavailable.",
    );
    expect(result.current.summary).toBeUndefined();
  });
});
