import type { OrderStatus } from "../constants";
import type { PaymentMethodPublic } from "../types";

export type PaymentInitInput = {
  orderNumber: string;
  amountPaisa: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
};

export type PaymentInitResult = {
  paymentStatus: "PENDING" | "AWAITING_VERIFICATION" | "PAID" | "FAILED" | "REFUNDED" | "CANCELLED";
  orderStatus: OrderStatus;
  reference?: string;
  metadata?: Record<string, unknown>;
};

/**
 * Payment adapters are the single seam between checkout and a payment provider.
 * A real gateway integration (eSewa v2, Khalti ePayment) should:
 *   1. implement `isEnabled()` to verify its env credentials,
 *   2. return `redirectUrl` / `formFields` from `initiate()`,
 *   3. add a verified callback route that updates Payment + Order atomically.
 * Until then, gateway adapters stay disabled and checkout rejects them server-side.
 */
export interface PaymentAdapter {
  readonly id: string;
  readonly label: string;
  readonly shortLabel: string;
  readonly description: string;
  readonly kind: "offline" | "test" | "gateway";
  readonly badge?: string;
  isEnabled(): boolean;
  disabledReason(): string | undefined;
  publicConfig(): PaymentMethodPublic;
  initiate(input: PaymentInitInput): Promise<PaymentInitResult>;
}

export class PaymentError extends Error {
  code: "NOT_CONFIGURED" | "DISABLED" | "NOT_IMPLEMENTED";
  status: number;
  constructor(code: PaymentError["code"], message: string, status = 400) {
    super(message);
    this.name = "PaymentError";
    this.code = code;
    this.status = status;
  }
}

export class GatewayNotImplementedError extends PaymentError {
  constructor(provider: string) {
    super(
      "NOT_IMPLEMENTED",
      `${provider} is not connected yet. Complete the gateway integration and add its callback route before enabling it.`,
      503
    );
  }
}
