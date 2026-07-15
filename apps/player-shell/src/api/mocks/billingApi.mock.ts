import {
  ApiError,
  type BillingApi,
  type BillingSummary,
  type GetBillingSummaryInput,
  type PaymentResult,
  type SubmitPaymentInput,
} from "../types";
import { delay } from "./delay";

const SUMMARIES: Record<string, BillingSummary> = {
  "user-demo": {
    balance: 128.5,
    currency: "USD",
    invoices: [
      { id: "inv-1001", description: "Monthly subscription", amount: 49.0, date: "2026-06-01", status: "paid" },
      { id: "inv-1002", description: "Add-on: extra seats", amount: 19.5, date: "2026-06-15", status: "paid" },
      { id: "inv-1003", description: "Monthly subscription", amount: 60.0, date: "2026-07-01", status: "due" },
    ],
    currentPlanAmount: 19.99,
  },
  "user-empty": {
    balance: 0,
    currency: "USD",
    invoices: [],
    currentPlanAmount: null,
  },
};

export class MockBillingApi implements BillingApi {
  async getBillingSummary({ userId }: GetBillingSummaryInput): Promise<BillingSummary> {
    await delay(700);

    if (userId === "user-error") {
      throw new ApiError("Billing service is temporarily unavailable.", "billing_unavailable");
    }

    return SUMMARIES[userId] ?? SUMMARIES["user-empty"];
  }

  async submitPayment({ amount, currency }: SubmitPaymentInput): Promise<PaymentResult> {
    await delay(600);

    if (amount <= 0) {
      throw new ApiError("Payment amount must be greater than zero.", "invalid_amount");
    }

    return {
      paymentId: `pay-${Date.now()}`,
      status: "succeeded",
      amount,
      currency,
    };
  }
}
