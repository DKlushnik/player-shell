import { beforeAll, describe, expect, it, vi } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { TenantProvider } from "@/tenant/TenantContext";
import { SessionProvider } from "@/session/SessionContext";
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
    JSON.stringify({ userId: "user-empty", email: "empty@tenant-alpha.example", token: "mock-token-user-empty" }),
  );
});

describe("useBillingPage (logged in, no invoices)", () => {
  it("resolves an empty invoice list", async () => {
    const { result } = renderHook(() => useBillingPage(), { wrapper: Wrapper });

    await waitFor(() => expect(result.current.summaryQuery.isSuccess).toBe(true));

    expect(result.current.summary?.balance).toBe(0);
    expect(result.current.summary?.invoices).toHaveLength(0);
  });

  it("leaves every plan selectable and keeps Basic as the default", async () => {
    const { result } = renderHook(() => useBillingPage(), { wrapper: Wrapper });

    await waitFor(() => expect(result.current.summaryQuery.isSuccess).toBe(true));

    expect(result.current.plans.every((plan) => !plan.disabled)).toBe(true);
    expect(result.current.subscription.value).toBe("9.99");
  });
});
