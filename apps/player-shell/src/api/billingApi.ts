import { MockBillingApi } from "./mocks/billingApi.mock";
import type { BillingApi } from "./types";

export const billingApi: BillingApi = new MockBillingApi();

export type {
  BillingApi,
  BillingSummary,
  GetBillingSummaryInput,
  Invoice,
  PaymentResult,
  SubmitPaymentInput,
} from "./types";
export { ApiError } from "./types";
