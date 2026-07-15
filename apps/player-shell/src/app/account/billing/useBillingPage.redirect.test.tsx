import { describe, expect, it, vi } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { TenantProvider } from "@/tenant/TenantContext";
import { SessionProvider } from "@/session/SessionContext";
import { useBillingPage } from "./useBillingPage";

const push = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push }),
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

describe("useBillingPage", () => {
  it("redirects to home when there is no active session", async () => {
    renderHook(() => useBillingPage(), { wrapper: Wrapper });

    await waitFor(() => expect(push).toHaveBeenCalledWith("/"));
  });
});
