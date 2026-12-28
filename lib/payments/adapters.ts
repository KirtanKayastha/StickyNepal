import type { PaymentMethodPublic } from "../types";
import {
  GatewayNotImplementedError,
  PaymentError,
  type PaymentAdapter,
  type PaymentInitInput,
  type PaymentInitResult
} from "./types";

const env = (key: string) => (process.env[key] || "").trim();

class CodAdapter implements PaymentAdapter {
  readonly id = "COD";
  readonly label = "Cash on Delivery";
  readonly shortLabel = "COD";
  readonly description = "Pay in cash when your order reaches your door. Our courier will call to confirm first.";
  readonly kind = "offline" as const;
  readonly badge = "NEPAL-WIDE";
  isEnabled() {
    return env("PAYMENT_COD_ENABLED") === "true";
  }
  disabledReason() {
    return this.isEnabled() ? undefined : "Cash on Delivery is currently switched off.";
  }
  publicConfig(): PaymentMethodPublic {
    return {
      id: this.id,
      label: this.label,
      shortLabel: this.shortLabel,
      description: this.description,
      enabled: this.isEnabled(),
      reason: this.disabledReason(),
      badge: this.badge,
      kind: this.kind,
      instructions: "Pay in cash when your order arrives. Please keep the exact amount ready — couriers may not carry change."
    };
  }
  async initiate(_input: PaymentInitInput): Promise<PaymentInitResult> {
    if (!this.isEnabled()) throw new PaymentError("DISABLED", "Cash on Delivery is not enabled.", 400);
    return {
      paymentStatus: "PENDING",
      orderStatus: "PENDING",
      metadata: { mode: "cod", note: "Payment collected on delivery" }
    };
  }
}

class TestAdapter implements PaymentAdapter {
  readonly id = "TEST";
  readonly label = "Test Checkout";
  readonly shortLabel = "TEST";
  readonly description = "Development-only flow. Simulates a successful payment without moving any money.";
  readonly kind = "test" as const;
  readonly badge = "DEV ONLY";
  isEnabled() {
    if (env("PAYMENT_TEST_MODE") !== "true") return false;
    // Double opt-in in production builds/runs: never accidentally expose fake payments.
    if (process.env.NODE_ENV !== "production") return true;
    return env("PAYMENT_TEST_ALLOW_IN_PRODUCTION") === "true";
  }
  disabledReason() {
    return this.isEnabled()
      ? undefined
      : "Test checkout is disabled. For local production runs, set PAYMENT_TEST_MODE=true and PAYMENT_TEST_ALLOW_IN_PRODUCTION=true (never on a public store).";
  }
  publicConfig(): PaymentMethodPublic {
    return {
      id: this.id,
      label: this.label,
      shortLabel: this.shortLabel,
      description: this.description,
      enabled: this.isEnabled(),
      reason: this.disabledReason(),
      badge: this.badge,
      kind: this.kind,
      instructions:
        "TEST PAYMENT — this order was confirmed with simulated payment for development. No real money moved and no gateway was contacted."
    };
  }
  async initiate(input: PaymentInitInput): Promise<PaymentInitResult> {
    if (!this.isEnabled()) throw new PaymentError("DISABLED", "Test checkout is not enabled.", 400);
    return {
      paymentStatus: "PAID",
      orderStatus: "CONFIRMED",
      reference: `TEST-${input.orderNumber}`,
      metadata: { mode: "test", simulated: true, note: "Development test payment — no real funds moved" }
    };
  }
}

class BankTransferAdapter implements PaymentAdapter {
  readonly id = "BANK_TRANSFER";
  readonly label = "Bank Transfer";
  readonly shortLabel = "BANK";
  readonly description = "Transfer directly to our bank account and upload/share the reference with us. Order is confirmed after verification.";
  readonly kind = "offline" as const;
  readonly badge = "MANUAL VERIFY";
  private details() {
    return env("BANK_TRANSFER_DETAILS");
  }
  isEnabled() {
    return env("PAYMENT_BANK_TRANSFER_ENABLED") === "true" && this.details().length > 0;
  }
  disabledReason() {
    return this.isEnabled()
      ? undefined
      : "Bank transfer details haven't been configured yet.";
  }
  publicConfig(): PaymentMethodPublic {
    return {
      id: this.id,
      label: this.label,
      shortLabel: this.shortLabel,
      description: this.description,
      enabled: this.isEnabled(),
      reason: this.disabledReason(),
      badge: this.badge,
      kind: this.kind,
      bankDetails: this.details() || undefined,
      instructions: `Transfer the order total to the account below, then email the reference to hello@stickynepal.com. Your order stays marked Awaiting Payment Verification until we confirm it.\n\n${this.details()}`
    };
  }
  async initiate(input: PaymentInitInput): Promise<PaymentInitResult> {
    if (!this.isEnabled()) throw new PaymentError("DISABLED", "Bank transfer is not enabled.", 400);
    return {
      paymentStatus: "AWAITING_VERIFICATION",
      orderStatus: "CONFIRMED",
      metadata: { mode: "bank_transfer", note: "Awaiting manual bank transfer verification", amountPaisa: input.amountPaisa }
    };
  }
}

/**
 * Gateway stubs. They are intentionally NOT connected: the UI shows them as
 * unavailable and the server rejects them. Add the real redirect + callback
 * flow and credentials before enabling.
 */
abstract class GatewayStubAdapter implements PaymentAdapter {
  abstract readonly id: string;
  abstract readonly label: string;
  abstract readonly shortLabel: string;
  abstract readonly description: string;
  readonly kind = "gateway" as const;
  readonly badge = "NOT CONNECTED";
  abstract credentialKeys: string[];
  isEnabled() {
    return false;
  }
  disabledReason() {
    const hasKeys = this.credentialKeys.every((k) => env(k).length > 0);
    return hasKeys
      ? `${this.label} credentials are present, but the redirect + verification callback is not implemented yet.`
      : `${this.label} is not connected yet — integration slot reserved.`;
  }
  publicConfig(): PaymentMethodPublic {
    return {
      id: this.id,
      label: this.label,
      shortLabel: this.shortLabel,
      description: this.description,
      enabled: false,
      reason: this.disabledReason(),
      badge: this.badge,
      kind: this.kind
    };
  }
  async initiate(_input: PaymentInitInput): Promise<PaymentInitResult> {
    throw new GatewayNotImplementedError(this.label);
  }
}

class EsewaAdapter extends GatewayStubAdapter {
  readonly id = "ESEWA";
  readonly label = "eSewa";
  readonly shortLabel = "ESEWA";
  readonly description = "Nepal's digital wallet. Redirects to eSewa ePay v2 and confirms via signed callback.";
  readonly credentialKeys = ["ESEWA_PRODUCT_CODE", "ESEWA_SECRET_KEY"];
}

class KhaltiAdapter extends GatewayStubAdapter {
  readonly id = "KHALTI";
  readonly label = "Khalti";
  readonly shortLabel = "KHALTI";
  readonly description = "Khalti digital wallet and mobile banking. Redirects to Khalti ePayment and verifies via lookup API.";
  readonly credentialKeys = ["KHALTI_SECRET_KEY"];
}

export const paymentAdapters: Record<string, PaymentAdapter> = {
  COD: new CodAdapter(),
  ESEWA: new EsewaAdapter(),
  KHALTI: new KhaltiAdapter(),
  BANK_TRANSFER: new BankTransferAdapter(),
  TEST: new TestAdapter()
};

/** Display order for checkout. Disabled methods remain visible so the roadmap is honest. */
export const PAYMENT_DISPLAY_ORDER = ["COD", "ESEWA", "KHALTI", "BANK_TRANSFER", "TEST"];

export function getPaymentAdapter(id: string): PaymentAdapter | null {
  return paymentAdapters[id] ?? null;
}

export function getPublicPaymentMethods(): PaymentMethodPublic[] {
  return PAYMENT_DISPLAY_ORDER.map((id) => paymentAdapters[id].publicConfig());
}

export function getEnabledPaymentMethods(): PaymentMethodPublic[] {
  return getPublicPaymentMethods().filter((m) => m.enabled);
}
