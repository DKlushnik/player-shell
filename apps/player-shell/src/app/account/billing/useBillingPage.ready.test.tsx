import { beforeAll, describe, expect, it, vi } from "vitest";
import { act, renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState, type FormEvent, type ReactNode } from "react";
import { TenantProvider } from "@/tenant/TenantContext";
import { SessionProvider } from "@/session/SessionContext";
import { useBillingPage } from "./useBillingPage";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));

function Wrapper({ children }: { children: ReactNode }) {
  const [queryClient] = useState(
    () => new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } }),
  );
  return (
    <QueryClientProvider client={queryClient}>
      <TenantProvider>
        <SessionProvider>{children}</SessionProvider>
      </TenantProvider>
    </QueryClientProvider>
  );
}

function submitEvent() {
  return { preventDefault: () => {} } as unknown as FormEvent;
}

beforeAll(() => {
  window.sessionStorage.setItem(
    "player-shell.session",
    JSON.stringify({ userId: "user-demo", email: "demo@tenant-alpha.example", token: "mock-token-user-demo" }),
  );
});

describe("useBillingPage (logged in, populated billing, active Pro plan)", () => {
  it("loads the billing summary", async () => {
    const { result } = renderHook(() => useBillingPage(), { wrapper: Wrapper });

    expect(result.current.summaryQuery.isPending).toBe(true);

    await waitFor(() => expect(result.current.summaryQuery.isSuccess).toBe(true));

    expect(result.current.summary?.balance).toBe(128.5);
    expect(result.current.summary?.invoices).toHaveLength(3);
  });

  it("disables Basic and the current Pro plan, keeping only an upgrade selectable", async () => {
    const { result } = renderHook(() => useBillingPage(), { wrapper: Wrapper });

    await waitFor(() => expect(result.current.summaryQuery.isSuccess).toBe(true));

    const basic = result.current.plans.find((plan) => plan.id === "basic")!;
    const pro = result.current.plans.find((plan) => plan.id === "pro")!;
    const premium = result.current.plans.find((plan) => plan.id === "premium")!;

    expect(basic.disabled).toBe(true);
    expect(pro.disabled).toBe(true);
    expect(pro.isCurrent).toBe(true);
    expect(premium.disabled).toBe(false);

    await waitFor(() => expect(result.current.subscription.value).toBe("49.99"));
    expect(result.current.isPayDisabled).toBe(false);
  });

  it("disables Pay once the value is cleared or invalid", async () => {
    const { result } = renderHook(() => useBillingPage(), { wrapper: Wrapper });

    await waitFor(() => expect(result.current.subscription.value).toBe("49.99"));

    act(() => result.current.subscription.setValue(""));
    expect(result.current.isPayDisabled).toBe(true);

    act(() => result.current.subscription.setValue("not-a-number"));
    expect(result.current.isPayDisabled).toBe(true);
  });

  it("blocks paying for the already-active plan even if selected directly", async () => {
    const { result } = renderHook(() => useBillingPage(), { wrapper: Wrapper });

    await waitFor(() => expect(result.current.summaryQuery.isSuccess).toBe(true));

    act(() => result.current.subscription.setValue("19.99"));
    expect(result.current.isPayDisabled).toBe(true);

    act(() => result.current.handlePay(submitEvent()));
    expect(result.current.payment.isSuccess).toBe(false);
  });

  it("appends the new payment to the invoice list and updates the balance", async () => {
    const { result } = renderHook(() => useBillingPage(), { wrapper: Wrapper });

    await waitFor(() => expect(result.current.summaryQuery.isSuccess).toBe(true));

    const initialBalance = result.current.summary!.balance;
    const initialCount = result.current.summary!.invoices.length;

    act(() => result.current.subscription.setValue("49.99"));
    act(() => result.current.handlePay(submitEvent()));

    await waitFor(() => expect(result.current.payment.isSuccess).toBe(true));

    expect(result.current.summary?.invoices).toHaveLength(initialCount + 1);
    expect(result.current.summary?.balance).toBeCloseTo(initialBalance + 49.99);
  });

  it("marks the purchased plan as current and blocks buying it again", async () => {
    const { result } = renderHook(() => useBillingPage(), { wrapper: Wrapper });

    await waitFor(() => expect(result.current.subscription.value).toBe("49.99"));

    act(() => result.current.handlePay(submitEvent()));
    await waitFor(() => expect(result.current.payment.isSuccess).toBe(true));

    const premium = result.current.plans.find((plan) => plan.id === "premium")!;
    expect(premium.isCurrent).toBe(true);
    expect(premium.disabled).toBe(true);
    expect(result.current.isPayDisabled).toBe(true);
  });
});
