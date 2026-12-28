import type { Metadata } from "next";
import { CheckoutClient } from "@/components/checkout/checkout-client";
import { getPublicPaymentMethods } from "@/lib/payments";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Complete your StickyNepal order. Cash on Delivery and prepaid options for customers in Nepal.",
  robots: { index: false, follow: false }
};

export default function CheckoutPage() {
  // Hide the development test method entirely unless it is actually enabled.
  const methods = getPublicPaymentMethods().filter((m) => m.id !== "TEST" || m.enabled);
  return <CheckoutClient methods={methods} />;
}
