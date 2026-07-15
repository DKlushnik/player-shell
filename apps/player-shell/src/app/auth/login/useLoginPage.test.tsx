import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { TenantProvider } from "@/tenant/TenantContext";
import { SessionProvider } from "@/session/SessionContext";
import { useLoginPage } from "./useLoginPage";

const push = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push }),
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
  return { preventDefault: () => {} } as unknown as React.FormEvent;
}

function renderLoginPage() {
  return renderHook(() => useLoginPage(), { wrapper: Wrapper });
}

describe("useLoginPage", () => {
  beforeEach(() => {
    push.mockClear();
  });

  it("flags both fields as required on an empty submit", () => {
    const { result } = renderLoginPage();

    act(() => result.current.handleSubmit(submitEvent()));

    expect(result.current.emailField.issue).toBeDefined();
    expect(result.current.passwordField.issue).toBeDefined();
    expect(push).not.toHaveBeenCalled();
  });

  it("flags a malformed email without calling the API", () => {
    const { result } = renderLoginPage();

    act(() => result.current.emailField.setValue("not-an-email"));
    act(() => result.current.passwordField.setValue("password123"));
    act(() => result.current.handleSubmit(submitEvent()));

    expect(result.current.emailField.issue?.code).toBe("email");
    expect(push).not.toHaveBeenCalled();
  });

  it("logs in with a valid demo account and redirects to billing", async () => {
    const { result } = renderLoginPage();

    act(() => result.current.emailField.setValue("demo@tenant-alpha.example"));
    act(() => result.current.passwordField.setValue("password123"));
    act(() => result.current.handleSubmit(submitEvent()));

    await waitFor(() => expect(push).toHaveBeenCalledWith("/account/billing"));
  });

  it("surfaces the API error for unknown credentials", async () => {
    const { result } = renderLoginPage();

    act(() => result.current.emailField.setValue("nobody@tenant-alpha.example"));
    act(() => result.current.passwordField.setValue("password123"));
    act(() => result.current.handleSubmit(submitEvent()));

    await waitFor(() => expect(result.current.submitError).toBe("Invalid email or password."));
    expect(push).not.toHaveBeenCalled();
  });
});
