export class ApiError extends Error {
  code: string;

  constructor(message: string, code = "unknown_error") {
    super(message);
    this.name = "ApiError";
    this.code = code;
  }
}

export interface LoginInput {
  email: string;
  password: string;
  brandId: string;
}

export interface Session {
  userId: string;
  email: string;
  token: string;
}

export interface IdentityApi {
  login(input: LoginInput): Promise<Session>;
}

export interface Invoice {
  id: string;
  description: string;
  amount: number;
  date: string;
  status: "paid" | "due";
}

export interface BillingSummary {
  balance: number;
  currency: string;
  invoices: Invoice[];
  currentPlanAmount: number | null;
}

export interface GetBillingSummaryInput {
  userId: string;
  brandId: string;
}

export interface SubmitPaymentInput {
  userId: string;
  brandId: string;
  amount: number;
  currency: string;
}

export interface PaymentResult {
  paymentId: string;
  status: "succeeded";
  amount: number;
  currency: string;
}

export interface BillingApi {
  getBillingSummary(input: GetBillingSummaryInput): Promise<BillingSummary>;
  submitPayment(input: SubmitPaymentInput): Promise<PaymentResult>;
}
