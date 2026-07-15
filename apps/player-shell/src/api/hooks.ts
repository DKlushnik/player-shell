import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { billingApi } from "./billingApi";
import { identityApi } from "./identityApi";
import type {
  BillingSummary,
  GetBillingSummaryInput,
  Invoice,
  LoginInput,
  PaymentResult,
  Session,
  SubmitPaymentInput,
} from "./types";

export const billingKeys = {
  all: ["billing"] as const,
  summary: (userId: string, brandId: string) => [...billingKeys.all, "summary", userId, brandId] as const,
};

export function useBillingSummary(input: GetBillingSummaryInput | null) {
  return useQuery<BillingSummary>({
    queryKey: input ? billingKeys.summary(input.userId, input.brandId) : billingKeys.all,
    queryFn: () => billingApi.getBillingSummary(input as GetBillingSummaryInput),
    enabled: input !== null,
  });
}

export function useSubmitPayment() {
  const queryClient = useQueryClient();

  return useMutation<PaymentResult, Error, SubmitPaymentInput>({
    mutationFn: (input) => billingApi.submitPayment(input),
    onSuccess: (result, variables) => {
      const invoice: Invoice = {
        id: result.paymentId,
        description: "Payment",
        amount: result.amount,
        date: new Date().toISOString().slice(0, 10),
        status: "paid",
      };
      queryClient.setQueryData<BillingSummary>(
        billingKeys.summary(variables.userId, variables.brandId),
        (old) =>
          old
            ? {
                ...old,
                balance: old.balance + result.amount,
                invoices: [...old.invoices, invoice],
                currentPlanAmount: result.amount,
              }
            : old,
      );
    },
  });
}

export function useLogin() {
  return useMutation<Session, Error, LoginInput>({
    mutationFn: (input) => identityApi.login(input),
  });
}
